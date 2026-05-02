export default function Pricing({ pricingTiers }) {
  const data = pricingTiers || [];

  const handleCTAClick = (e) => {
    e.preventDefault();
    const target = document.querySelector('#contact');
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section className="pricing-band" id="pricing">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-tag dark">Pricing</span>
            <h2 className="display">
              Honest <span className="hl lime">Rates</span>,<br />
              Built Around <span style={{ color: 'var(--accent)' }}>Your Budget</span>.
            </h2>
          </div>
          <p className="lede">
            Transparent starting points — every project is quoted exactly to its scope. No hidden fees, no inflated agency markups. Tell us your budget and we&apos;ll tell you what&apos;s possible.
          </p>
        </div>

        <div className="pricing-grid">
          {data.map((plan, i) => {
            const isPopular = plan.popular === true || plan.popular === 'true';
            const features = Array.isArray(plan.features)
              ? plan.features
              : (plan.features ? plan.features.split('\n').filter(Boolean) : []);

            return (
              <article key={plan.id || i} className={`price-card${isPopular ? ' popular' : ''}`}>
                {isPopular && <span className="price-badge">Most Popular</span>}
                <div className="tier">{plan.tier}</div>
                <h3>{plan.name}</h3>
                <p className="desc">{plan.desc}</p>
                <div className="price">
                  <span className="from">{plan.priceFrom}</span>
                  {plan.priceText}
                </div>
                <div className="price-meta">{plan.priceMeta}</div>
                <ul className="price-features">
                  {features.map((f, fi) => (
                    <li key={fi}>{f}</li>
                  ))}
                </ul>
                <button className="price-cta" onClick={handleCTAClick}>
                  {plan.ctaText || 'Start Project →'}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
