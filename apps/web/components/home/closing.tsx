import { ArrowDown, ArrowUpRight } from 'lucide-react';
import Reveal from './reveal';
import { Waveform } from './hero';

export default function Closing() {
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
