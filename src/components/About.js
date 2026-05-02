export default function About({ settings }) {
  const photo = settings?.developerPhoto;
  const name  = settings?.developerName;
  const role  = settings?.developerRole;
  const bio   = settings?.developerBio;

  if (!photo && !name && !bio) return null;

  return (
    <section className="about-section">
      <div className="container">
        <div className="about-grid">
          <div className="about-photo-col">
            {photo ? (
              <div className="about-photo-wrap">
                <img src={photo} alt={name || 'Developer'} className="about-photo" />
              </div>
            ) : (
              <div className="about-photo-placeholder">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.3 }}>
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
            )}
          </div>

          <div className="about-info">
            <span className="section-tag">About Me</span>
            {name && (
              <h2 className="display about-name">
                {name}
              </h2>
            )}
            {role && <div className="about-role">{role}</div>}
            {bio && <p className="about-bio">{bio}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
