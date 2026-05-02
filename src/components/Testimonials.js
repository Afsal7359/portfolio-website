export default function Testimonials({ testimonials }) {
  const data = testimonials || [];

  return (
    <section className="section testimonials">
      <div className="mesh-bg m1" style={{ left: 'auto', right: '-10%', opacity: 0.5 }}></div>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-tag">Testimonials</span>
            <h2 className="display">
              What <span className="hl">Clients</span><br />
              Are <span className="hl lime">Saying</span>.
            </h2>
          </div>
          <p className="lede">
            Don&apos;t take our word for it — read from the founders, marketers and product owners we&apos;ve shipped with.
          </p>
        </div>

        <div className="testimonial-grid">
          {data.map((t, i) => {
            const isFeat = t.featured === true || t.featured === 'true';
            return (
              <article key={t.id || i} className={`testimonial${isFeat ? ' feat' : ''}`}>
                <div className="stars">★★★★★</div>
                <blockquote>{t.quote}</blockquote>
                <div className="testimonial-person">
                  <div
                    className="testimonial-avatar"
                    style={t.avatarStyle || {}}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <div className="testimonial-name">{t.name}</div>
                    <div className="testimonial-role">{t.role}</div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
