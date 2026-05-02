const COLOR_CLASSES = ['feat-1', 'feat-2', 'feat-3', 'feat-4'];

export default function Process({ processSteps }) {
  const data = processSteps || [];

  return (
    <section className="section process" id="process">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-tag">Work Process</span>
            <h2 className="display">
              A <span className="hl">Simple</span>, Honest<br />
              Way To <span className="hl lime">Build</span>.
            </h2>
          </div>
          <p className="lede">
            No bloated agency theatre. Four clear stages, weekly check‑ins, and a working product you can use along the way — not just at the end.
          </p>
        </div>

        <div className="process-grid">
          {data.map((step, i) => {
            const colorClass = step.colorClass || COLOR_CLASSES[i % COLOR_CLASSES.length];
            return (
              <article key={step.id || i} className={`process-card ${colorClass}`}>
                <div className="process-head">
                  <span className="process-pill">{step.pill}</span>
                  <span className="process-step">{step.step || `Step 0${i + 1}`}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
