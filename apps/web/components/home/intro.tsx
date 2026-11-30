import Reveal from './reveal';

export default function Intro() {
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
