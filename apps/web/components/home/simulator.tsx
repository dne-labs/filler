import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CircleAlert, Play, Radio, RotateCcw } from 'lucide-react';
import type { CSSProperties } from 'react';
import Reveal from './reveal';

type BurstRun = {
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
  elapsedMs?: number;
  throughputPerSecond?: number;
  retried: number;
  latencyMs?: { p50: number; p95: number; max: number };
};

const PLAYGROUND_REQUESTS = 1000;

export default function Simulator() {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001').replace(/\/$/, '');
  const [workerCount, setWorkerCount] = useState(1);
  const [running, setRunning] = useState(false);
  const [queued, setQueued] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [failed, setFailed] = useState(0);
  const [load, setLoad] = useState(0);
  const [busyWorkers, setBusyWorkers] = useState(0);
  const [simulation, setSimulation] = useState<BurstRun | null>(null);
  const [simulationError, setSimulationError] = useState('');
  const pollRef = useRef<number | null>(null);
  const activeIdRef = useRef<string | null>(null);

  const applySnapshot = (snapshot: BurstRun) => {
    setSimulation(snapshot);
    setQueued(snapshot.queued);
    setCompleted(snapshot.completed);
    setFailed(snapshot.failed);
    setLoad(snapshot.workerLoad);
    setBusyWorkers(snapshot.busyWorkers);
    if (snapshot.status === 'completed') {
      setRunning(false);
      if (pollRef.current !== null) window.clearInterval(pollRef.current);
      pollRef.current = null;
      activeIdRef.current = null;
    }
  };

  const run = async () => {
    if (running) return;
    setRunning(true);
    setQueued(PLAYGROUND_REQUESTS);
    setCompleted(0);
    setFailed(0);
    setLoad(0);
    setBusyWorkers(0);
    setSimulation(null);
    setSimulationError('');

    try {
      const response = await fetch(`${apiUrl}/v1/simulations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workerCount }),
      });
      const initial = (await response.json()) as BurstRun & { error?: string };
      if (!response.ok) throw new Error(initial.error ?? 'The simulation could not start.');
      activeIdRef.current = initial.id;
      applySnapshot(initial);

      let polling = false;
      const poll = async () => {
        if (polling || activeIdRef.current !== initial.id) return;
        polling = true;
        try {
          const statusResponse = await fetch(`${apiUrl}/v1/simulations/${initial.id}`, {
            cache: 'no-store',
          });
          const snapshot = (await statusResponse.json()) as BurstRun & { error?: string };
          if (!statusResponse.ok)
            throw new Error(snapshot.error ?? 'Could not read simulation progress.');
          if (activeIdRef.current === initial.id) applySnapshot(snapshot);
        } catch (error) {
          if (activeIdRef.current === initial.id) {
            setSimulationError(
              error instanceof Error ? error.message : 'Could not read simulation progress.',
            );
            setRunning(false);
            activeIdRef.current = null;
            if (pollRef.current !== null) window.clearInterval(pollRef.current);
            pollRef.current = null;
          }
        } finally {
          polling = false;
        }
      };
      if (initial.status === 'running') {
        pollRef.current = window.setInterval(() => void poll(), 160);
        void poll();
      }
    } catch (error) {
      setSimulationError(
        error instanceof TypeError
          ? `Can't connect to the backend at ${apiUrl}. Start it with “pnpm backend:dev”.`
          : error instanceof Error
            ? error.message
            : `Can't connect to the backend at ${apiUrl}. Start it with “pnpm backend:dev”.`,
      );
      setRunning(false);
      setQueued(0);
    }
  };

  const reset = () => {
    if (pollRef.current !== null) window.clearInterval(pollRef.current);
    pollRef.current = null;
    activeIdRef.current = null;
    setRunning(false);
    setQueued(0);
    setCompleted(0);
    setFailed(0);
    setLoad(0);
    setBusyWorkers(0);
    setSimulation(null);
    setSimulationError('');
  };

  useEffect(
    () => () => {
      if (pollRef.current !== null) window.clearInterval(pollRef.current);
    },
    [],
  );
  return (
    <section className="sim-section section-pad" id="simulation">
      <div className="sim-heading">
        <Reveal>
          <p className="section-label">
            <span>05</span> / TRY A BURST
          </p>
          <h2>
            One thousand requests.
            <br />
            <em>Watch the queue respond.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="section-body">
            A local simulation you can explain, tune, and measure. No GPU. No invented production
            claims.
          </p>
        </Reveal>
      </div>
      <div className="sim-card">
        <div className="sim-card-top">
          <div>
            <span className="sim-live">
              <i /> SIMULATOR READY
            </span>
            <h3>Traffic playground</h3>
            <p>Adjust capacity, then send a burst through the scheduler.</p>
          </div>
          <div className="sim-top-badge">
            <Radio size={14} /> IN-MEMORY MODE
          </div>
        </div>
        <div className="sim-main">
          <div className="sim-chart-panel">
            <div className="chart-head">
              <span>
                REQUEST FLOW <small>· {PLAYGROUND_REQUESTS} JOBS</small>
              </span>
              <span className={running ? 'chart-active' : ''}>
                <i /> {running ? 'PROCESSING' : 'IDLE'}
              </span>
            </div>
            <div className="chart-area">
              <div className="chart-lines">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="chart-bars">
                {Array.from({ length: 42 }, (_, i) => (
                  <motion.i
                    key={i}
                    animate={
                      running
                        ? {
                            height: [
                              `${9 + ((i * 17) % 30)}px`,
                              `${14 + ((i * 23) % 58)}px`,
                              `${8 + ((i * 13) % 40)}px`,
                            ],
                          }
                        : { height: `${8 + ((i * 13) % 25)}px` }
                    }
                    transition={
                      running
                        ? { duration: 0.8, repeat: Infinity, delay: i * 0.016, ease: 'easeInOut' }
                        : { duration: 0.5 }
                    }
                  />
                ))}
              </div>
              <div className="chart-footer">
                <span>00:00</span>
                <span>00:15</span>
                <span>00:30</span>
                <span>00:45</span>
                <span>01:00</span>
              </div>
              <div className="chart-overlay-label">
                <span className="live-dot" /> {running ? 'BURST IN PROGRESS' : 'READY TO SIMULATE'}
              </div>
            </div>
            <div className="sim-live-metrics">
              <div>
                <span>QUEUED</span>
                <b>{String(queued).padStart(3, '0')}</b>
              </div>
              <div>
                <span>COMPLETED</span>
                <b className="success-number">{String(completed).padStart(3, '0')}</b>
              </div>
              <div>
                <span>WORKER LOAD</span>
                <b>
                  {load}
                  <small>%</small>
                </b>
              </div>
            </div>
          </div>
          <div className="sim-settings">
            <div className="setting-label">
              <span>WORKER CAPACITY</span>
              <b>
                {workerCount} <small>{workerCount === 1 ? 'worker' : 'workers'}</small>
              </b>
            </div>
            <div className="range-wrap">
              <input
                type="range"
                min="1"
                max="6"
                value={workerCount}
                onChange={(e) => setWorkerCount(Number(e.target.value))}
                disabled={running}
                aria-label="Worker capacity"
                style={{ '--range': `${((workerCount - 1) / 5) * 100}%` } as CSSProperties}
              />
              <div className="range-ticks">
                <span>01</span>
                <span>02</span>
                <span>03</span>
                <span>04</span>
                <span>05</span>
                <span>06</span>
              </div>
            </div>
            <div className="worker-stack">
              {Array.from({ length: workerCount }, (_, i) => (
                <motion.div
                  className="worker-pill"
                  key={i}
                  initial={{ opacity: 0, scale: 0.8, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                >
                  <span className={running && i < busyWorkers ? 'working-dot' : 'idle-dot'} />
                  <span>CPU worker {String(i + 1).padStart(2, '0')}</span>
                  <b>{running && i < busyWorkers ? 'BUSY' : 'READY'}</b>
                </motion.div>
              ))}
            </div>
            <div className="sim-run-actions">
              <button className="button-primary run-button" onClick={run} disabled={running}>
                {running ? (
                  <>
                    <span className="button-spinner" /> Running simulation
                  </>
                ) : (
                  <>
                    <Play size={15} fill="currentColor" /> Send {PLAYGROUND_REQUESTS} requests
                  </>
                )}
              </button>
              <button className="reset-button" onClick={reset}>
                <RotateCcw size={14} /> Reset
              </button>
            </div>
            <p className="simulation-note">
              <CircleAlert size={13} /> Runs 100 generated jobs through the backend scheduler with
              simulated CPU workers. Not real audio transcription or an ASR benchmark.
            </p>
            {simulation?.status === 'completed' && simulation.elapsedMs !== undefined && (
              <p className="simulation-result" role="status">
                Measured: {PLAYGROUND_REQUESTS} requests in{' '}
                {(simulation.elapsedMs / 1000).toFixed(2)}s · {simulation.throughputPerSecond} req/s
                · p95 {simulation.latencyMs?.p95}ms · {simulation.failed} failed ·{' '}
                {simulation.retried} retried.
              </p>
            )}
            {simulationError && (
              <p className="simulation-error" role="alert">
                {simulationError}
              </p>
            )}
          </div>
        </div>
        <div className="sim-bottom">
          <span>
            <i className="mini-dot green" /> REQUESTS CORRELATED TO CLIENTS
          </span>
          <span>
            <i className="mini-dot blue" /> PRIORITY QUEUE ENABLED
          </span>
          <span>
            <i className="mini-dot yellow" /> RETRIES CAPPED
          </span>
        </div>
      </div>
    </section>
  );
}
