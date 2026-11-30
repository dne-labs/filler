import Reveal from './reveal';
import FlowDiagram from './flow-diagram';

export default function SystemSection() {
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
