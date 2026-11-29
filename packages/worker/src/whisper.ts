import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Job, VoiceResult, WorkerAdapter } from '@filler/scheduler';

type WorkerMessage = {
  type?: 'ready' | 'startup_error';
  id?: string;
  error?: string;
  model?: string;
  device?: string;
  computeType?: string;
  transcript?: string;
  audioMs?: number;
  durationSeconds?: number;
  realTimeFactor?: number | null;
  language?: string;
  segments?: VoiceResult['segments'];
};

export interface WhisperVoiceWorkerOptions {
  id: string;
  pythonPath?: string;
  model?: string;
  device?: string;
  computeType?: string;
  cpuThreads?: number;
  beamSize?: number;
}

/** A persistent local faster-whisper process; its model is loaded once and reused for jobs. */
export class WhisperVoiceWorker implements WorkerAdapter {
  healthy = false;
  readonly ready: Promise<void>;
  private child: ChildProcessWithoutNullStreams;
  private pending = new Map<
    string,
    { resolve: (result: VoiceResult) => void; reject: (error: Error) => void }
  >();
  private readyResolve!: () => void;
  private readyReject!: (error: Error) => void;
  private initialized = false;
  private stderr = '';

  constructor(readonly options: WhisperVoiceWorkerOptions) {
    this.ready = new Promise<void>((resolve, reject) => {
      this.readyResolve = resolve;
      this.readyReject = reject;
    });
    const script = fileURLToPath(new URL('../python/asr_worker.py', import.meta.url));
    const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
    const localVenvPython = resolve(repoRoot, '.venv/bin/python');
    const configuredPython = options.pythonPath ?? process.env.FILLER_PYTHON;
    // pnpm runs package scripts from the package directory, so a relative
    // FILLER_PYTHON such as `.venv/bin/python` must be rooted at the monorepo.
    const pythonPath = configuredPython
      ? isAbsolute(configuredPython)
        ? configuredPython
        : resolve(repoRoot, configuredPython)
      : existsSync(localVenvPython)
        ? localVenvPython
        : 'python3';
    this.child = spawn(pythonPath, ['-u', script], {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: {
        ...process.env,
        PYTHONUNBUFFERED: '1',
        HF_HUB_DISABLE_PROGRESS_BARS: '1',
        ...(options.model ? { ASR_MODEL: options.model } : {}),
        ...(options.device ? { ASR_DEVICE: options.device } : {}),
        ...(options.computeType ? { ASR_COMPUTE_TYPE: options.computeType } : {}),
        ...(options.cpuThreads ? { ASR_CPU_THREADS: String(options.cpuThreads) } : {}),
        ...(options.beamSize ? { ASR_BEAM_SIZE: String(options.beamSize) } : {}),
      },
    });
    const lines = createInterface({ input: this.child.stdout });
    lines.on('line', (line) => this.onMessage(line));
    this.child.stderr.on('data', (data) => {
      this.stderr = (this.stderr + String(data)).slice(-8000);
    });
    this.child.on('error', (error) => this.failWorker(error));
    this.child.on('close', (code) => {
      const detail = this.stderr.trim();
      this.failWorker(
        new Error(`ASR worker exited (${code ?? 'signal'})${detail ? `: ${detail}` : ''}`),
      );
    });
  }

  async process(job: Job): Promise<VoiceResult> {
    if (!job.audioPath) throw new Error('audioPath is required for real transcription');
    if (!this.healthy || !this.child.stdin.writable) throw new Error('ASR worker is not healthy');
    return new Promise<VoiceResult>((resolve, reject) => {
      this.pending.set(job.id, { resolve, reject });
      this.child.stdin.write(
        JSON.stringify({
          id: job.id,
          audioPath: job.audioPath,
          language: process.env.ASR_LANGUAGE ?? '',
        }) + '\n',
        (error) => {
          if (!error) return;
          this.pending.delete(job.id);
          reject(error);
        },
      );
    });
  }

  async close() {
    this.healthy = false;
    if (this.child.stdin.writable) this.child.stdin.end();
  }

  private onMessage(line: string) {
    let message: WorkerMessage;
    try {
      message = JSON.parse(line) as WorkerMessage;
    } catch {
      // Native inference libraries can emit diagnostic lines on stdout. Only JSON
      // lines are part of the worker protocol; the child close event reports fatal exits.
      console.error(`ASR worker diagnostic: ${line.slice(0, 300)}`);
      return;
    }
    if (message.type === 'ready') {
      this.initialized = true;
      this.healthy = true;
      console.log(
        `ASR worker ${this.id} ready: ${message.model} (${message.device}, ${message.computeType})`,
      );
      this.readyResolve();
      return;
    }
    if (message.type === 'startup_error') {
      this.failWorker(new Error(`ASR worker failed to start: ${message.error ?? 'unknown error'}`));
      return;
    }
    if (!message.id) return;
    const task = this.pending.get(message.id);
    if (!task) return;
    this.pending.delete(message.id);
    if (message.error) {
      task.reject(new Error(message.error));
      return;
    }
    task.resolve({
      transcript: message.transcript ?? '',
      audioMs: message.audioMs ?? 0,
      workerId: this.id,
      language: message.language,
      durationSeconds: message.durationSeconds,
      realTimeFactor: message.realTimeFactor ?? undefined,
      segments: message.segments,
    });
  }

  private failWorker(error: Error) {
    this.healthy = false;
    if (!this.initialized) this.readyReject(error);
    for (const task of this.pending.values()) task.reject(error);
    this.pending.clear();
  }

  get id() {
    return this.options.id;
  }
}
