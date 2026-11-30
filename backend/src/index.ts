import express, { type RequestHandler } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { VoiceScheduler, type Job, type Priority, type WorkerAdapter } from '@filler/scheduler';
import { CpuVoiceWorker, WhisperVoiceWorker } from '@filler/worker';
import { getBurstSimulation, startBurstSimulation } from './burst-simulation.js';
import { RedisVoiceQueue } from './redis-queue.js';

const app = express();
app.use(express.json({ limit: '1mb' }));
const frontendOrigins = new Set(
  (process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000,http://127.0.0.1:3000')
    .split(',')
    .map((origin) => origin.trim()),
);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && frontendOrigins.has(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => {
      void mkdtemp(join(tmpdir(), 'filler-audio-'))
        .then((path) => {
          callback(null, path);
        })
        .catch((error) => callback(error as Error, ''));
    },
    filename: (_req, file, callback) =>
      callback(null, `request-${randomUUID()}${extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 25 * 1024 * 1024, files: 1 },
});
const uploadAudio: RequestHandler = (req, res, next) =>
  upload.single('audio')(req, res, (error) => {
    if (error)
      return res
        .status(400)
        .json({ error: error instanceof Error ? error.message : 'Audio upload failed' });
    next();
  });
const allowedExtensions = new Set([
  '.wav',
  '.mp3',
  '.m4a',
  '.mp4',
  '.webm',
  '.ogg',
  '.flac',
  '.aac',
  '.opus',
  '.wma',
]);
const priorityValues: Priority[] = ['urgent', 'normal', 'low'];
const redisUrl = process.env.REDIS_URL;
const maxQueue = Number(process.env.MAX_QUEUE ?? 1000);
const rateLimit = Number(process.env.RATE_LIMIT_PER_CLIENT ?? 30);
const rateWindowMs = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
const scheduler = new VoiceScheduler({
  maxQueue,
  maxRetries: 2,
  breakerThreshold: Number(process.env.BREAKER_THRESHOLD ?? 5),
  breakerCooldownMs: Number(process.env.BREAKER_COOLDOWN_MS ?? 5000),
});
const simulatedMode = process.env.VOICE_WORKER === 'simulated';
const voiceWorker: WorkerAdapter & { ready?: Promise<void>; close?: () => Promise<void> } =
  simulatedMode
    ? new CpuVoiceWorker({
        id: 'cpu-sim-1',
        speedMsPerAudioSecond: Number(process.env.SIM_SPEED_MS_PER_AUDIO_SECOND ?? 30),
        failRate: Number(process.env.SIM_FAIL_RATE ?? 0),
      })
    : new WhisperVoiceWorker({ id: 'cpu-asr-1' });
const redisQueue = redisUrl
  ? new RedisVoiceQueue(
      redisUrl,
      voiceWorker,
      (process.env.KAFKA_BROKERS ?? '')
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean),
    )
  : undefined;
if (!redisQueue && simulatedMode) scheduler.registerWorker(voiceWorker);
let redisReady = false;
let startupError: string | undefined;

const localRate = new Map<string, { start: number; count: number }>();
async function allowed(clientId: string) {
  if (redisQueue) return redisQueue.admit(clientId, rateLimit, rateWindowMs);
  const now = Date.now();
  let entry = localRate.get(clientId);
  if (!entry || now - entry.start >= rateWindowMs) {
    entry = { start: now, count: 0 };
    localRate.set(clientId, entry);
  }
  entry.count++;
  return entry.count <= rateLimit;
}

function publicJob(job: Job) {
  const { audioPath: _audioPath, ...safe } = job;
  return safe;
}

async function removeAudioDirectory(path?: string) {
  if (path) await rm(dirname(path), { recursive: true, force: true });
}

app.get('/health', async (_req, res) => {
  if (startupError)
    return res.status(503).json({
      status: 'unhealthy',
      backend: redisQueue ? 'redis' : 'memory',
      inference: simulatedMode ? 'simulated' : 'faster-whisper',
      error: startupError,
    });
  if (!voiceWorker.healthy || (redisQueue && !redisReady))
    return res.status(503).json({
      status: 'starting',
      backend: redisQueue ? 'redis' : 'memory',
      inference: simulatedMode ? 'simulated' : 'faster-whisper',
      model: process.env.ASR_MODEL ?? 'base',
    });
  if (redisQueue) {
    try {
      res.json(await redisQueue.health());
    } catch {
      res.status(503).json({ status: 'unhealthy', backend: 'redis' });
    }
    return;
  }
  res.json({
    status: voiceWorker.healthy ? 'ok' : 'unhealthy',
    backend: 'memory',
    inference: simulatedMode ? 'simulated' : 'faster-whisper',
    model: process.env.ASR_MODEL ?? 'base',
    ...scheduler.snapshot(),
  });
});

app.post('/v1/simulations', (req, res) => {
  const workerCount = Number(req.body.workerCount ?? 1);
  if (!Number.isInteger(workerCount) || workerCount < 1 || workerCount > 6) {
    return res.status(400).json({ error: 'workerCount must be an integer from 1 to 6' });
  }

  const simulation = startBurstSimulation(workerCount);
  return res.status(202).json(simulation);
});

app.get('/v1/simulations/:id', (req, res) => {
  const simulation = getBurstSimulation(req.params.id);
  return simulation
    ? res.json(simulation)
    : res.status(404).json({ error: 'simulation not found' });
});

app.post('/v1/voice-requests', uploadAudio, async (req, res) => {
  let audioPath: string | undefined = req.file?.path;
  let submitted = false;
  try {
    if (startupError)
      return res.status(503).json({ error: `inference worker failed to start: ${startupError}` });
    if (redisQueue && !redisReady)
      return res.status(503).json({ error: 'inference worker is still starting; retry shortly' });
    const clientId = String(req.body.clientId ?? '').trim();
    const audioMs = Number(req.body.audioMs);
    const priority = (req.body.priority ?? 'normal') as Priority;
    const file = req.file;
    const extension = extname(file?.originalname ?? '').toLowerCase();
    if (
      !clientId ||
      !file ||
      file.size === 0 ||
      !Number.isFinite(audioMs) ||
      audioMs <= 0 ||
      !priorityValues.includes(priority)
    ) {
      return res.status(400).json({
        error:
          'Send clientId, positive audioMs, a valid priority, and an audio file in the "audio" field',
      });
    }
    if (!allowedExtensions.has(extension))
      return res.status(415).json({
        error:
          'Unsupported audio format. Use WAV, MP3, M4A, MP4, WebM, OGG, FLAC, AAC, OPUS, or WMA.',
      });
    if (!(await allowed(clientId)))
      return res
        .status(429)
        .json({ error: 'client rate limit exceeded', retryAfterMs: rateWindowMs });

    if (!audioPath) throw new Error('Uploaded audio could not be stored');
    const input = { clientId, audioMs, audioPath, priority };

    if (redisQueue) {
      const job = await redisQueue.submit(input, maxQueue);
      submitted = true;
      return res.status(202).json({ requestId: job.id, status: job.status, clientId });
    }

    const job = scheduler.submit(input);
    submitted = true;
    let unsubscribe = () => {};
    unsubscribe = scheduler.onUpdate(job.id, (current) => {
      if (['completed', 'failed', 'cancelled'].includes(current.status)) {
        if (current.status === 'cancelled' && current.startedAt && !current.finishedAt) return;
        unsubscribe();
        void removeAudioDirectory(audioPath);
      }
    });
    return res.status(202).json({ requestId: job.id, status: job.status, clientId });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'invalid request';
    return res.status(message.includes('queue is full') ? 503 : 400).json({ error: message });
  } finally {
    if (!submitted) await removeAudioDirectory(audioPath);
  }
});

app.get('/v1/voice-requests/:id', async (req, res) => {
  if (redisQueue) {
    const job = await redisQueue.get(req.params.id);
    return job ? res.json(job) : res.status(404).json({ error: 'request not found' });
  }
  const job = scheduler.get(req.params.id);
  return job ? res.json(publicJob(job)) : res.status(404).json({ error: 'request not found' });
});

app.delete('/v1/voice-requests/:id', async (req, res) => {
  const job = scheduler.get(req.params.id);
  const cancelled = redisQueue
    ? await redisQueue.cancel(req.params.id)
    : scheduler.cancel(req.params.id);
  if (cancelled && job?.audioPath && !job.startedAt) await removeAudioDirectory(job.audioPath);
  res.status(cancelled ? 202 : 409).json({ cancelled });
});

const port = Number(process.env.PORT ?? 3001);
async function main() {
  const server = app.listen(port, () =>
    console.log(
      `voice scheduler API listening on :${port} (${redisQueue ? 'redis' : 'memory'}; ${simulatedMode ? 'simulation' : (process.env.ASR_MODEL ?? 'base')})`,
    ),
  );
  void (async () => {
    try {
      if (voiceWorker.ready) await voiceWorker.ready;
      if (redisQueue) {
        await redisQueue.start();
        redisReady = true;
      } else if (!simulatedMode) scheduler.registerWorker(voiceWorker);
      console.log(
        `inference worker ready (${simulatedMode ? 'simulation' : (process.env.ASR_MODEL ?? 'base')})`,
      );
    } catch (error) {
      startupError = error instanceof Error ? error.message : String(error);
      console.error('inference worker startup failed', error);
    }
  })();
  const shutdown = async () => {
    server.close();
    if (redisQueue) await redisQueue.close();
    await voiceWorker.close?.();
  };
  process.on('SIGINT', () => void shutdown());
  process.on('SIGTERM', () => void shutdown());
}
void main().catch((error) => {
  console.error('scheduler startup failed', error);
  process.exitCode = 1;
});
