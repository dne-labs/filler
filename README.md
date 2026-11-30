# Filler — Voice Inference Scheduler

Filler is a TypeScript-first Turborepo for coordinating concurrent voice inference requests. It accepts jobs, orders them by priority, assigns work to healthy workers, tracks each request through completion, and returns results to the client that submitted it. The simulator models bursts such as 100 users submitting audio at once, so queueing and scaling behavior can be measured without a GPU.

The project includes an Express API, an in-memory scheduler, a Redis-backed BullMQ queue, optional Kafka lifecycle events, retry and circuit-breaker controls, per-client rate limiting, and load shedding. The default API worker runs real local speech recognition with faster-whisper on CPU. The separate workload simulator still uses fake CPU workers so queue throughput experiments do not require repeated model inference.

**Inference model:** faster-whisper `base` runs locally with CTranslate2 INT8 on CPU by default. It auto-detects speech language. The first startup downloads the model from Hugging Face. Set `ASR_MODEL=tiny.en` for a quicker English-only smoke run or `ASR_MODEL=small` for a larger multilingual model. The endpoint accepts audio uploads up to 25 MB and returns transcript text, detected language, timestamped segments, audio duration, and measured real-time factor.

## Monorepo

- `apps/web` — Next.js App Router site and interactive workload demo.
- `backend` — Express HTTP API for submitting, checking, and cancelling requests.
- `apps/simulator` — repeatable workload runner with worker-count and failure-rate controls.
- `packages/scheduler` — priority queue, worker assignment, job lifecycle, retries, cancellation, health state, and optional circuit breaker.
- `packages/worker` — persistent faster-whisper CPU transcription worker plus a simulated worker for scheduler load experiments.

## Run

Requirements: Node.js 22+, pnpm 10+, and Python 3.10+ for real transcription.

If you already cloned the repository before real transcription support was added, update your checkout first with `git pull origin main`. The API builds its scheduler and worker packages before starting, and begins listening while the model loads. During that time `/health` reports `starting` and uploaded requests wait in the in-memory queue.

```bash
pnpm install
python3 -m venv .venv
.venv/bin/python -m pip install -r packages/worker/requirements-asr.txt
FILLER_PYTHON=.venv/bin/python pnpm backend:dev # first run downloads the base model
pnpm web:dev                                      # http://localhost:3000
pnpm simulate                         # 100 requests, one worker
pnpm simulate -- --workers 4 --requests 100 --fail-rate 0.03
```

Open the frontend and use **Choose an audio file** to submit a clip. You can also use curl (audio duration is in milliseconds):

```bash
curl -X POST http://localhost:3001/v1/voice-requests \
  -F 'clientId=client-1' -F 'audioMs=11000' -F 'priority=urgent' \
  -F 'audio=@speech.wav'
```

Use returned `requestId` with `GET /v1/voice-requests/:id`; cancel with `DELETE /v1/voice-requests/:id`. `GET /health` reports workers and queue depth. Priorities are `urgent`, `normal`, and `low`; ordering applies to queued jobs, while running work is not preempted.

## What the simulator measures

Each simulator run reports elapsed wall time, completed/failed jobs, total attempts, jobs retried, throughput, and p50/p95/max submit-to-completion latency. Its worker time and failures are simulated. For actual inference, the upload endpoint reports model output and real-time factor measured on your CPU. Results vary by machine and model; preserve emitted JSON or API responses when comparing configurations.

The website's **Send 1000 requests** button submits 1,000 generated jobs to the Express simulation endpoint. Those jobs run through a fresh `VoiceScheduler` instance using the selected number of fake CPU workers. The page polls live queue and worker state, then reports measured elapsed time, throughput, retries, failures, and p95 latency. It does not duplicate or transcribe the uploaded audio file. The command-line simulator remains configurable separately.

## Roadmap

1. **Current:** local faster-whisper CPU transcription, in-memory priority scheduling, one inference worker, retries, cancellation, worker health, and a workload simulator.
2. **Available in optional mode:** Redis-backed BullMQ queue, Kafka lifecycle events, worker concurrency controls, per-client rate limiting, circuit breakers, and load shedding.
3. **Available locally:** simulated worker autoscaling and multiple-worker scheduler experiments. They do not provision actual inference workers.

## Limitations

The in-memory scheduler loses jobs on process restart. Redis mode stores uploaded audio in the local temporary directory, so its worker must run on the same host and filesystem; this is not a distributed audio-storage design. Cancelling an active transcription marks it cancelled but cannot interrupt a model call already running. Kafka requires an external broker. Autoscaling experiments are simulated and do not provision inference workers.

## Optional distributed mode

The default is an in-memory queue. To use the Redis-backed BullMQ queue and worker in the API process, set `REDIS_URL`. Kafka lifecycle events are published when `KAFKA_BROKERS` is set (comma-separated host:port list).

```bash
REDIS_URL=redis://localhost:6379 \\
KAFKA_BROKERS=localhost:9092 \\
KAFKA_TOPIC=voice-inference.lifecycle \\
RATE_LIMIT_PER_CLIENT=30 \\
RATE_LIMIT_WINDOW_MS=60000 \\
MAX_QUEUE=1000 \\
WORKER_CONCURRENCY=2 \\
FILLER_PYTHON=.venv/bin/python pnpm backend:dev
```

Redis mode persists and prioritizes queued jobs, retries failures with exponential backoff, and supports cancellation while a job is waiting. Completed results remain queryable for one day. Active jobs cannot be force-stopped by the HTTP cancellation endpoint. Each API process starts a BullMQ worker; increase concurrency or run more API worker replicas to add capacity. Kafka is an optional lifecycle-event sink; events include waiting, active, completed, failed, and stalled transitions. If Kafka is configured, the API requires a successful Kafka connection at startup.

The API also applies a per-client fixed-window rate limit (Redis counters in Redis mode, process-local counters in memory mode) and sheds new work with HTTP 503 when the waiting queue reaches `MAX_QUEUE`. `WORKER_RATE_LIMIT` can cap worker starts per second. Worker circuit breakers trip after consecutive inference errors and allow a probe after `BREAKER_COOLDOWN_MS`.

## Autoscaling simulation

```bash
pnpm simulate:autoscale
# or tune the workload
pnpm --filter @filler/simulator build
node apps/simulator/dist/index.js --requests 100 --workers 1 --autoscale --max-workers 6
```

The simulator starts with one CPU worker, adds simulated workers as backlog grows, and removes idle workers when the queue drains. It reports the observed peak, scale-up/down counts, latency, retries, and throughput. It does not provision cloud compute.

Start local Redis and Kafka dependencies with `pnpm infra:up`, then use the environment variables above. Stop the containers with `pnpm infra:down`. Redis data is kept in a named Docker volume.

## Landing page

The Next.js frontend lives in `apps/web`; the Express backend lives in `backend`. The site presents the scheduler flow, resilience controls, and an interactive 1,000-request workload playground. Framer Motion handles component transitions, GSAP/ScrollTrigger animates the request path, and Lenis provides smooth scrolling. Reduced-motion preferences are respected.

```bash
pnpm web:dev      # http://localhost:3000
pnpm web:build
```
