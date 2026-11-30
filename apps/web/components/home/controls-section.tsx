import { Activity, ArrowRight, Gauge, RotateCcw, Shield } from 'lucide-react';
import Reveal from './reveal';

export default function ControlsSection() {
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
