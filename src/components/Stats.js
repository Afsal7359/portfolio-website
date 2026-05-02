export default function Stats({ stats }) {
  const data = stats || [];

  return (
    <section className="stats-section">
      <div className="container">
        <div className="stats-grid">
          {data.map((stat, i) => (
            <div key={stat.id || i} className="stat">
              <div className="num">
                {stat.num}
                {stat.plus && <span className="plus">+</span>}
              </div>
              <div className="label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
