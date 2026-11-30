'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Check,
  ChevronDown,
  CircleAlert,
  Clock3,
  Gauge,
  Headphones,
  Layers3,
  Menu,
  Mic2,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Shield,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { TranscribePanel } from './transcribe-panel';

gsap.registerPlugin(ScrollTrigger);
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
const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } },
};
function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={rise}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.18 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}
function Logo() {
  return (
    <a className="brand" href="#top" aria-label="Filler home">
      <span className="brand-mark">
        <AudioLines size={18} />
      </span>
      <span>
        filler<span className="brand-dot">.</span>
      </span>
    </a>
  );
}
function Header() {
  const [scrolled, setScrolled] = useState(false),
    [open, setOpen] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">
        <Logo />
        <nav className={open ? 'nav-links open' : 'nav-links'}>
          <a href="#system" onClick={() => setOpen(false)}>
            The system
          </a>
          <a href="#controls" onClick={() => setOpen(false)}>
            Controls
          </a>
          <a href="#transcribe" onClick={() => setOpen(false)}>
            Transcribe
          </a>
          <a href="#simulation" onClick={() => setOpen(false)}>
            Simulation
          </a>
        </nav>
        <div className="nav-actions">
          <a
            className="nav-github"
            href="https://github.com/dne-labs/filler"
            target="_blank"
            rel="noreferrer"
          >
            View on GitHub <ArrowUpRight size={14} />
          </a>
          <a className="nav-cta" href="#simulation">
            Explore the demo <ArrowRight size={15} />
          </a>
        </div>
        <button
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
function Waveform() {
  return (
    <div className="waveform" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <i
          key={i}
          style={
            {
              '--h': `${12 + Math.abs(Math.sin(i * 0.74) * 48 + Math.cos(i * 0.23) * 19)}px`,
              '--d': `${i * 18}ms`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
function HeroDashboard() {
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
function Hero() {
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
function Ticker() {
  return (
    <div className="ticker">
      <div className="ticker-track">
        {Array.from({ length: 2 }, (_, n) => (
          <div className="ticker-group" key={n}>
            <span>BUILT FOR VOICE AI</span>
            <b>·</b>
            <span>PRIORITY FIRST</span>
            <b>·</b>
            <span>WORKER AWARE</span>
            <b>·</b>
            <span>MEASURE WHAT YOU RUN</span>
            <b>·</b>
            <span>NO GPU REQUIRED TO START</span>
            <b>·</b>
          </div>
        ))}
      </div>
    </div>
  );
}
function Intro() {
  return (
    <section className="intro section-pad" id="system">
      <div className="section-intro">
        <Reveal>
          <p className="section-label">
            <span>01</span> / WHY A SCHEDULER
          </p>
          <h2>
            Inference gets busy.
            <br />
            <em>Your system stays clear.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="section-body">
            A hundred requests can arrive together. The scheduler turns that burst into an orderly
            flow: assign urgency, protect worker capacity, and return each result to the person
            waiting for it.
          </p>
        </Reveal>
      </div>
      <div className="stats-grid">
        <Reveal>
          <div className="stat-number">
            100<span>+</span>
          </div>
          <div className="stat-title">requests in a burst</div>
          <p>Simulate a busy moment without pretending you have production scale.</p>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="stat-number">01</div>
          <div className="stat-title">CPU worker to begin</div>
          <p>Understand queue behavior before you rent a GPU or add infrastructure.</p>
        </Reveal>
        <Reveal delay={0.16}>
          <div className="stat-number">
            0<span> lost</span>
          </div>
          <div className="stat-title">client-to-result links</div>
          <p>Every job keeps its client identity through retries and completion.</p>
        </Reveal>
      </div>
    </section>
  );
}
function FlowDiagram() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.flow-packet',
        { x: 0, opacity: 0 },
        {
          x: 690,
          opacity: 1,
          stagger: 0.24,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top 72%', end: 'bottom 42%', scrub: 1 },
        },
      );
      gsap.fromTo(
        '.packet-b',
        { x: 0, opacity: 0 },
        {
          x: 480,
          opacity: 1,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top 72%', end: 'bottom 42%', scrub: 1 },
        },
      );
      gsap.fromTo(
        '.flow-line path',
        { strokeDashoffset: 360 },
        {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'bottom 45%', scrub: 1 },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={ref} className="flow-visual">
      <div className="flow-grid-bg" />
      <svg className="flow-line" viewBox="0 0 900 250" fill="none" preserveAspectRatio="none">
        <path
          d="M90 126H290C340 126 330 48 390 48H560C620 48 604 126 662 126H810"
          stroke="#7CE4A7"
          strokeWidth="2"
          strokeDasharray="360"
        />
        <path
          d="M90 126H290C340 126 330 126 390 126H560C620 126 604 202 662 202H810"
          stroke="#cbd1c8"
          strokeWidth="1.5"
          strokeDasharray="5 7"
        />
        <path
          d="M90 126H290C340 126 330 202 390 202H560C620 202 604 126 662 126H810"
          stroke="#cbd1c8"
          strokeWidth="1.5"
          strokeDasharray="5 7"
        />
      </svg>
      <span
        className="flow-packet packet-a"
        style={{ '--travel': '690px' } as React.CSSProperties}
      />
      <span
        className="flow-packet packet-b"
        style={{ '--travel': '480px' } as React.CSSProperties}
      />
      <div className="flow-node node-in">
        <div className="node-icon">
          <Mic2 size={18} />
        </div>
        <b>Request</b>
        <small>audio + client</small>
      </div>
      <div className="flow-node node-scheduler">
        <div className="scheduler-core">
          <AudioLines size={21} />
        </div>
        <b>Scheduler</b>
        <small>priority · policy · route</small>
        <span className="core-pulse" />
      </div>
      <div className="flow-node node-queue">
        <div className="queue-stack">
          <i />
          <i />
          <i />
        </div>
        <b>Queue</b>
        <small>urgent first</small>
      </div>
      <div className="flow-node node-worker">
        <div className="worker-lights">
          <i />
          <i />
          <i />
        </div>
        <b>Healthy worker</b>
        <small>result → client</small>
      </div>
      <div className="flow-caption">
        <span />
        <b>01 request</b>
        <i />
        <b>02 queue</b>
        <i />
        <b>03 execute</b>
        <i />
        <b>04 return</b>
      </div>
    </div>
  );
}
function SystemSection() {
  return (
    <section className="system-section section-pad">
      <Reveal>
        <div className="system-heading">
          <div>
            <p className="section-label">
              <span>02</span> / THE REQUEST PATH
            </p>
            <h2>
              One clean path
              <br />
              <em>from audio to answer.</em>
            </h2>
          </div>
          <p className="section-body">
            No job disappears into a black box. The path is explicit, observable, and designed to
            recover when a worker fails.
          </p>
        </div>
      </Reveal>
      <FlowDiagram />
      <div className="path-notes">
        <Reveal>
          <span className="path-num">A.</span>
          <b>Receive & prioritize</b>
          <p>Validate the request, set its priority, and preserve the client ID.</p>
        </Reveal>
        <Reveal delay={0.08}>
          <span className="path-num">B.</span>
          <b>Queue & dispatch</b>
          <p>Put work in order, then hand it to an available, healthy worker.</p>
        </Reveal>
        <Reveal delay={0.16}>
          <span className="path-num">C.</span>
          <b>Retry & return</b>
          <p>Retry transient failures and deliver the final state to the right client.</p>
        </Reveal>
      </div>
    </section>
  );
}
function ControlsSection() {
  const controls = [
    {
      n: '01',
      icon: <RotateCcw size={18} />,
      name: 'Retry with intent',
      desc: 'Transient failures return to the queue with a bounded attempt count. No infinite loops, no lost context.',
      tag: 'RETRY POLICY',
      value: '2 attempts',
    },
    {
      n: '02',
      icon: <Shield size={18} />,
      name: 'Protect the worker pool',
      desc: 'A circuit breaker pauses work after repeated errors, then allows a controlled recovery probe.',
      tag: 'CIRCUIT BREAKER',
      value: 'half-open probe',
    },
    {
      n: '03',
      icon: <Gauge size={18} />,
      name: 'Keep bursts in bounds',
      desc: 'Limit noisy clients and shed new work before a backed-up queue becomes a system-wide failure.',
      tag: 'RATE LIMIT + SHED',
      value: '30 / min',
    },
    {
      n: '04',
      icon: <Activity size={18} />,
      name: 'Scale against demand',
      desc: 'The simulator adds workers as backlog grows and scales down idle capacity when the queue clears.',
      tag: 'AUTOSCALING SIM',
      value: '1 → 6 workers',
    },
  ];
  return (
    <section className="controls-section section-pad" id="controls">
      <div className="controls-layout">
        <div className="controls-sticky">
          <Reveal>
            <p className="section-label">
              <span>03</span> / RESILIENCE CONTROLS
            </p>
            <h2>
              Traffic changes.
              <br />
              <em>Stay in control.</em>
            </h2>
            <p className="section-body">
              The queue is one part of the system. Guardrails make the rest predictable when load,
              workers, or dependencies misbehave.
            </p>
            <a className="text-link" href="#simulation">
              Try the workload sim <ArrowRight size={15} />
            </a>
          </Reveal>
          <div className="guardrail-graphic">
            <div className="guardrail-ring ring-one" />
            <div className="guardrail-ring ring-two" />
            <div className="guardrail-hub">
              <Shield size={24} />
            </div>
            <span className="guardrail-dot gd1" />
            <span className="guardrail-dot gd2" />
            <span className="guardrail-dot gd3" />
            <span className="guardrail-dot gd4" />
            <small>SAFE CAPACITY</small>
          </div>
        </div>
        <div className="control-list">
          {controls.map((c, i) => (
            <Reveal key={c.n} delay={i * 0.04}>
              <article className="control-card">
                <div className="control-card-top">
                  <span className="control-index">{c.n}</span>
                  <span className="control-icon">{c.icon}</span>
                  <span className="control-state">
                    <i /> ACTIVE IN DEMO
                  </span>
                </div>
                <h3>{c.name}</h3>
                <p>{c.desc}</p>
                <div className="control-card-foot">
                  <span>{c.tag}</span>
                  <b>{c.value}</b>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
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

function Simulator() {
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
                style={{ '--range': `${((workerCount - 1) / 5) * 100}%` } as React.CSSProperties}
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
function Closing() {
  return (
    <section className="closing-section">
      <div className="closing-orb orb-left" />
      <div className="closing-orb orb-right" />
      <Reveal>
        <p className="section-label">
          <span>06</span> / START SMALL, LEARN FAST
        </p>
        <h2>
          Make the queue
          <br />
          <em>the easiest part.</em>
        </h2>
        <p>
          Run it on your laptop. Measure the behavior. Add infrastructure when the evidence says you
          need it.
        </p>
        <div className="closing-actions">
          <a
            href="https://github.com/dne-labs/filler"
            target="_blank"
            rel="noreferrer"
            className="button-light"
          >
            Explore the project <ArrowUpRight size={15} />
          </a>
          <a href="#top" className="closing-up">
            Back to top <ArrowDown size={14} />
          </a>
        </div>
      </Reveal>
      <div className="closing-wave">
        <Waveform />
      </div>
    </section>
  );
}
function Footer() {
  return (
    <footer className="site-footer">
      <Logo />
      <span>Voice inference, in flow.</span>
      <div>
        <a href="#system">System</a>
        <a href="#controls">Controls</a>
        <a href="#simulation">Simulator</a>
        <a href="https://github.com/dne-labs/filler" target="_blank" rel="noreferrer">
          GitHub <ArrowUpRight size={12} />
        </a>
      </div>
      <small>© 2026 DNE Labs · Scheduler simulation, not ASR inference.</small>
    </footer>
  );
}
function App() {
  const shell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const lenis = new Lenis({
      duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.01 : 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.85,
    });
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      ScrollTrigger.update();
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    gsap.to('.scroll-progress', {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
    const onClick = (event: Event) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (link) {
        const id = link.getAttribute('href');
        if (id && id.length > 1) {
          const section = document.querySelector(id);
          if (section) {
            event.preventDefault();
            lenis.scrollTo(section, { offset: -86, duration: 1.25 });
          }
        }
      }
    };
    document.addEventListener('click', onClick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('click', onClick);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);
  return (
    <div ref={shell} className="site-shell">
      <Header />
      <main>
        <Hero />
        <Ticker />
        <Intro />
        <SystemSection />
        <ControlsSection />
        <TranscribePanel />
        <Simulator />
        <Closing />
      </main>
      <Footer />
      <div className="scroll-progress" />
    </div>
  );
}

export default App;
