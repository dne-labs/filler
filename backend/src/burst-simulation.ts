import { randomUUID } from 'node:crypto';
import { VoiceScheduler, type Job, type Priority } from '@filler/scheduler';
import { CpuVoiceWorker } from '@filler/worker';

const REQUEST_COUNT = 1000;
const SIMULATION_RETENTION_MS = 10 * 60_000;

export type BurstSimulation = {
  id: string;
  status: 'running' | 'completed';
  requests: number;
  workers: number;
  queued: number;
  running: number;
  completed: number;
  failed: number;
  workerLoad: number;
  busyWorkers: number;
  attempts: number;
  retried: number;
  elapsedMs?: number;
  throughputPerSecond?: number;
  latencyMs?: { p50: number; p95: number; max: number };
};

const simulations = new Map<string, BurstSimulation>();

function updateProgress(
  simulation: BurstSimulation,
  scheduler: VoiceScheduler,
  workerCount: number,
  startedAt: number,
  submitted: boolean,
  finish: () => void,
) {
  const jobs = [...scheduler.jobs.values()];
  const state = scheduler.snapshot();
  simulation.queued = state.queued;
  simulation.running = state.running;
  simulation.completed = jobs.filter((job) => job.status === 'completed').length;
  simulation.failed = jobs.filter((job) => job.status === 'failed').length;
  simulation.workerLoad = Math.round(
    (state.workers.filter((worker) => worker.busy).length / workerCount) * 100,
  );
  simulation.busyWorkers = state.workers.filter((worker) => worker.busy).length;
  simulation.attempts = jobs.reduce((total, job) => total + job.attempts, 0);
  simulation.retried = jobs.filter((job) => job.attempts > 1).length;

  const terminalJobs = simulation.completed + simulation.failed;
  if (!submitted || terminalJobs < REQUEST_COUNT) return;

  const successes = jobs.filter((job) => job.status === 'completed');
  const latencies = successes
    .map((job) => (job.finishedAt ?? startedAt) - job.createdAt)
    .sort((a, b) => a - b);
  const percentile = (ratio: number) =>
    latencies[Math.min(latencies.length - 1, Math.ceil(latencies.length * ratio) - 1)] ?? 0;

  simulation.status = 'completed';
  simulation.queued = 0;
  simulation.running = 0;
  simulation.workerLoad = 0;
  simulation.busyWorkers = 0;
  simulation.elapsedMs = Date.now() - startedAt;
  simulation.throughputPerSecond = Number(
    (REQUEST_COUNT / (simulation.elapsedMs / 1000 || 1)).toFixed(2),
  );
  simulation.latencyMs = {
    p50: percentile(0.5),
    p95: percentile(0.95),
    max: latencies.at(-1) ?? 0,
  };
  finish();
}

export function startBurstSimulation(workerCount: number): BurstSimulation {
  const simulation: BurstSimulation = {
    id: randomUUID(),
    status: 'running',
    requests: REQUEST_COUNT,
    workers: workerCount,
    queued: 0,
    running: 0,
    completed: 0,
    failed: 0,
    workerLoad: 0,
    busyWorkers: 0,
    attempts: 0,
    retried: 0,
  };
  simulations.set(simulation.id, simulation);

  const scheduler = new VoiceScheduler({
    maxQueue: REQUEST_COUNT,
    maxRetries: 2,
    breakerThreshold: 20,
    breakerCooldownMs: 500,
  });
  for (let index = 0; index < workerCount; index += 1) {
    scheduler.registerWorker(
      new CpuVoiceWorker({
        id: `sim-${simulation.id.slice(0, 8)}-cpu-${index + 1}`,
        speedMsPerAudioSecond: 8,
        failRate: 0.03,
      }),
    );
  }

  const startedAt = Date.now();
  let submitted = false;
  let unsubscribe = () => {};
  const removeAfterRetention = setTimeout(
    () => simulations.delete(simulation.id),
    SIMULATION_RETENTION_MS,
  );
  removeAfterRetention.unref?.();

  const update = () =>
    updateProgress(simulation, scheduler, workerCount, startedAt, submitted, () => {
      unsubscribe();
    });
  unsubscribe = scheduler.onEvent(update);

  for (let index = 0; index < REQUEST_COUNT; index += 1) {
    const priority: Priority = index % 20 === 0 ? 'urgent' : index % 5 === 0 ? 'low' : 'normal';
    scheduler.submit({
      clientId: `client-${index + 1}`,
      audioMs: 500 + ((index * 791) % 4500),
      priority,
    });
  }

  submitted = true;
  update();
  return simulation;
}

export function getBurstSimulation(id: string) {
  return simulations.get(id);
}
