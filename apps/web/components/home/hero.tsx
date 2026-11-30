import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Check,
  ChevronDown,
  Clock3,
  Gauge,
  Layers3,
  RotateCcw,
  Shield,
  X,
  Zap,
} from 'lucide-react';
import type { CSSProperties } from 'react';

type DemoJob = {
  id: number;
  label: string;
  duration: string;
  priority: 'urgent' | 'normal' | 'low';
  state: 'queued' | 'running' | 'done';
};
const initialJobs: DemoJob[] = [
  {
    id: 1,
    label: 'customer-support-042.wav',
    duration: '00:18',
    priority: 'urgent',
    state: 'running',
  },
  { id: 2, label: 'voice-note-118.wav', duration: '00:42', priority: 'normal', state: 'queued' },
  { id: 3, label: 'podcast-cut-017.wav', duration: '01:26', priority: 'normal', state: 'queued' },
];

export function Waveform() {
  return (
    <div className="waveform" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <i
          key={i}
          style={
            {
              '--h': `${12 + Math.abs(Math.sin(i * 0.74) * 48 + Math.cos(i * 0.23) * 19)}px`,
              '--d': `${i * 18}ms`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function HeroDashboard() {
  const [jobs, setJobs] = useState(initialJobs);
  const [live, setLive] = useState(true);
  const addRequest = () => {
    const id = Date.now();
    const item: DemoJob = {
      id,
      label: `new-request-${String(id).slice(-3)}.wav`,
      duration: '00:24',
      priority: 'urgent',
      state: 'queued',
    };
    setJobs((prev) => [item, ...prev].slice(0, 4));
    window.setTimeout(
      () => setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, state: 'running' } : j))),
      700,
    );
    window.setTimeout(
      () => setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, state: 'done' } : j))),
      3200,
    );
  };
  return (
    <motion.div
      className="dashboard-shell"
      initial={{ opacity: 0, y: 34, rotateX: 5 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.9, delay: 0.25, ease: [0.2, 0.75, 0.25, 1] }}
    >
      <div className="dash-top">
        <div className="dash-brand">
          <span className="dash-icon">
            <AudioLines size={15} />
          </span>
          <span>
            filler<span className="brand-dot">.</span>
          </span>
          <span className="dash-divider" /> <span className="dash-muted">inference console</span>
        </div>
        <div className="dash-top-right">
          <span className="live-dot" /> SYSTEM LIVE <span className="dash-menu-dots">···</span>
        </div>
      </div>
      <div className="dash-main">
        <aside className="dash-sidebar">
          <span className="side-label">WORKSPACE</span>
          <div className="side-item active">
            <Layers3 size={14} /> Request queue <span>03</span>
          </div>
          <div className="side-item">
            <Activity size={14} /> Workers
          </div>
          <div className="side-item">
            <Gauge size={14} /> Observability
          </div>
          <div className="side-sep" />
          <span className="side-label">INFRASTRUCTURE</span>
          <div className="infra-mini">
            <i className="mini-dot green" /> Redis <b>connected</b>
          </div>
          <div className="infra-mini">
            <i className="mini-dot blue" /> Kafka <b>streaming</b>
          </div>
          <div className="side-bottom">
            <span className="avatar">KC</span>
            <span>
              Krishna C.<small>local workspace</small>
            </span>
            <ChevronDown size={13} />
          </div>
        </aside>
        <div className="dash-content">
          <div className="dash-heading">
            <div>
              <span className="eyebrow-small">
                OVERVIEW <span>/</span> QUEUE
              </span>
              <h3>Voice requests</h3>
            </div>
            <button
              className="tiny-icon"
              aria-label="Refresh queue"
              onClick={() => setJobs([...jobs])}
            >
              <RotateCcw size={14} />
            </button>
          </div>
          <div className="metric-row">
            <div className="metric-box">
              <span>QUEUE DEPTH</span>
              <b>{String(jobs.filter((j) => j.state === 'queued').length).padStart(2, '0')}</b>
              <small>
                <span className="green-text">+12%</span> vs last minute
              </small>
            </div>
            <div className="metric-box">
              <span>ACTIVE WORKERS</span>
              <b>
                04<span className="metric-total"> / 06</span>
              </b>
              <small>2 ready to scale</small>
            </div>
            <div className="metric-box">
              <span>AVG. LATENCY</span>
              <b>
                1.24<small className="unit">s</small>
              </b>
              <small>
                <span className="green-text">↓ 18%</span> this session
              </small>
            </div>
          </div>
          <div className="queue-head">
            <span>INCOMING REQUESTS</span>
            <button onClick={addRequest}>
              <span>+</span> Add request
            </button>
          </div>
          <div className="request-list">
            <AnimatePresence initial={false}>
              {jobs.map((job, i) => (
                <motion.div
                  className="request-row"
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.35, delay: i * 0.035 }}
                >
                  <div className={`file-icon ${job.state}`}>
                    <AudioLines size={15} />
                  </div>
                  <div className="request-name">
                    <b>{job.label}</b>
                    <small>
                      {job.duration} audio · client-{String(job.id).slice(-2)}
                    </small>
                  </div>
                  <span className={`priority ${job.priority}`}>{job.priority}</span>
                  <span className={`job-state ${job.state}`}>
                    {job.state === 'done' ? (
                      <Check size={12} />
                    ) : job.state === 'running' ? (
                      <i />
                    ) : (
                      <Clock3 size={12} />
                    )}{' '}
                    {job.state}
                  </span>
                  <button
                    className="cancel-job"
                    aria-label="Cancel request"
                    onClick={() => setJobs((prev) => prev.filter((j) => j.id !== job.id))}
                  >
                    <X size={13} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="dash-foot">
            <div className="worker-live">
              <span className="live-dot" /> PROCESSING <b>W-04</b>
              <span className="dash-sep" /> CPU <b>64%</b>
            </div>
            <div className="concurrency">
              CONCURRENCY <b>4/6</b>
              <div className="concurrency-track">
                <i />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="dash-bottom">
        <div>
          <span className="live-dot" /> Live scheduler view
        </div>
        <div>
          <span className="sync-pulse" /> Events stream <b>·</b> 24ms
        </div>
        <div className="dash-bottom-end">
          All systems operational <Check size={13} />
        </div>
      </div>
      <div className="float-note note-top">
        <span className="note-icon lime">
          <Zap size={14} />
        </span>
        <span>
          <b>Priority assigned</b>
          <small>urgent · client-08</small>
        </span>
      </div>
      <div className="float-note note-bottom">
        <span className="note-icon dark">
          <Shield size={14} />
        </span>
        <span>
          <b>Failure recovered</b>
          <small>retry 1 of 2 · worker-03</small>
        </span>
        <Check className="note-check" size={14} />
      </div>
    </motion.div>
  );
}

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-grid">
        <div className="hero-copy">
          <motion.div
            className="hero-kicker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
          >
            <span className="kicker-orbit">
              <span />
            </span>{' '}
            VOICE INFERENCE, IN FLOW
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.13, ease: [0.2, 0.75, 0.25, 1] }}
          >
            Every voice request.
            <br />
            <span>Right worker. Right now.</span>
          </motion.h1>
          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.25 }}
          >
            A scheduler for the messy middle of voice AI. Prioritize requests, keep workers healthy,
            and make every queue visible.
          </motion.p>
          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.35 }}
          >
            <a href="#simulation" className="button-primary">
              See the system <ArrowRight size={16} />
            </a>
            <a
              href="https://github.com/dne-labs/filler"
              target="_blank"
              rel="noreferrer"
              className="button-secondary"
            >
              Explore the repo <ArrowUpRight size={15} />
            </a>
          </motion.div>
          <motion.div
            className="hero-proof"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
          >
            <div className="proof-avatars">
              <span>01</span>
              <span>02</span>
              <span>03</span>
              <span className="proof-plus">+</span>
            </div>
            <span>
              One CPU worker to start.
              <br />
              <b>Scale the simulation, not the bill.</b>
            </span>
          </motion.div>
        </div>
        <div className="hero-visual">
          <HeroDashboard />
        </div>
      </div>
      <div className="hero-bottom">
        <span>BUILT FOR BURSTY VOICE TRAFFIC</span>
        <div className="hero-pills">
          <span>
            <i className="mini-dot green" /> priority queues
          </span>
          <span>
            <i className="mini-dot yellow" /> retry-safe
          </span>
          <span>
            <i className="mini-dot blue" /> worker-aware
          </span>
        </div>
        <a href="#system">
          SCROLL TO EXPLORE <ArrowDown size={13} />
        </a>
      </div>
    </section>
  );
}
