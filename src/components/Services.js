export default function Services({ services }) {
  const data = services || [];

  const variantIcons = [
    <svg key="1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
    <svg key="2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="2" width="14" height="20" rx="2.5" /><line x1="12" y1="18" x2="12" y2="18" /></svg>,
    <svg key="3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="2" y1="17" x2="22" y2="17" /><line x1="12" y1="21" x2="12" y2="17" /></svg>,
    <svg key="4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" /></svg>,
    <svg key="5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" /></svg>,
    <svg key="6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" /></svg>,
  ];

  return (
    <section className="section services" id="services">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-tag">Services</span>
            <h2 className="display">
              Everything You Need,<br />
              Built <span className="hl lime">End‑to‑End</span>.
            </h2>
          </div>
          <p className="lede">
            From a simple landing page to complex multi‑platform software — one team, one process, one accountable partner. No subcontractors, no surprises.
          </p>
        </div>

        <div className="services-grid">
          {data.map((service, index) => {
            const variant = service.variant || 'default';
            const cardClass = `service-card${variant !== 'default' ? ` ${variant}` : ''}`;
            const tags = Array.isArray(service.tags) ? service.tags : (service.tags ? service.tags.split(',').map(t => t.trim()) : []);
            const icon = service.icon || variantIcons[index % variantIcons.length];

            return (
              <article key={service.id || index} className={cardClass}>
                <div className="service-num">{service.num || `/ 0${index + 1}`}</div>
                <div className="service-icon">{icon}</div>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-desc">{service.desc}</p>
                <div className="service-tags">
                  {tags.map((tag, ti) => (
                    <span key={ti} className="service-tag">{tag}</span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
