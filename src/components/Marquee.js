export default function Marquee() {
  const items = [
    'Web Development',
    'iOS & Android Apps',
    'Desktop Software',
    'E‑commerce',
    'Custom SaaS',
    'Hosting & DevOps',
    'UI / UX Design',
  ];

  return (
    <div className="marquee">
      <div className="marquee-track">
        {[...items, ...items].map((item, i) => (
          <span key={i}>
            {item} <span className="dot"></span>
          </span>
        ))}
      </div>
    </div>
  );
}
