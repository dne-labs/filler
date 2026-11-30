import { useEffect, useRef } from 'react';
import { AudioLines, Mic2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function FlowDiagram() {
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
        style={{ '--travel': '690px' } as CSSProperties}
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
