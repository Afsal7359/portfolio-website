'use client';

import { useState, useEffect, useCallback, useRef } from 'react';


function MockVisual({ mockType }) {
  if (mockType === 'mock-2') return (
    <div className="mock mock-2">
      <div className="mock-2-phone"></div>
      <div className="mock-2-cards">
        <div className="c"></div><div className="c"></div>
        <div className="c"></div><div className="c"></div>
      </div>
    </div>
  );
  if (mockType === 'mock-3') return (
    <div className="mock mock-3">
      <div className="mock-3-window">
        <div className="mock-3-bar">
          <span className="dot"></span><span className="dot"></span><span className="dot"></span>
        </div>
        <div className="mock-3-content">
          <div className="side"></div>
          <div className="main"><div></div><div></div><div></div><div></div></div>
        </div>
      </div>
    </div>
  );
  if (mockType === 'mock-4') return (
    <div className="mock mock-4">
      <div className="mock-4-cart">
        {[0,1,2].map(i => (
          <div key={i} className="mock-4-item">
            <div className="img"></div>
            <div className="lines"><div className="l"></div><div className="l short"></div></div>
          </div>
        ))}
        <div className="mock-4-total"><span>TOTAL</span><span>$248.00</span></div>
      </div>
    </div>
  );
  return <div className="mock mock-1"></div>;
}

// ── iframe status detection ───────────────────────────────────────────────────
// 'loading' | 'live' | 'blocked'
function useIframeStatus(url, enabled) {
  const [status, setStatus] = useState('loading');
  const iframeRef = useRef(null);

  useEffect(() => {
    if (!enabled || !url) { setStatus('loading'); return; }

    setStatus('loading');
    let cancelled = false;
    let timer;
    let removeLoad;

    // rAF ensures the iframe is committed to DOM before we access the ref
    const raf = requestAnimationFrame(() => {
      if (cancelled) return;

      const iframe = iframeRef.current;
      if (!iframe) { setStatus('blocked'); return; }

      timer = setTimeout(() => {
        if (!cancelled) setStatus('blocked');
      }, 6000);

      const onLoad = () => {
        if (cancelled) return;
        clearTimeout(timer);
        try {
          const href = iframe.contentWindow.location.href;
          setStatus(!href || href === 'about:blank' || href.startsWith('chrome-error') ? 'blocked' : 'live');
        } catch (e) {
          setStatus(e instanceof DOMException && e.name === 'SecurityError' ? 'live' : 'blocked');
        }
      };

      iframe.addEventListener('load', onLoad);
      removeLoad = () => iframe.removeEventListener('load', onLoad);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      removeLoad?.();
    };
  }, [url, enabled]);

  return { status, iframeRef };
}

// ── Preview Modal ─────────────────────────────────────────────────────────────
function PreviewModal({ project, onClose }) {
  const [tab, setTab] = useState('preview'); // 'preview' | 'live'
  const { status, iframeRef } = useIframeStatus(project.websiteUrl, tab === 'live');

  const handleKey = useCallback((e) => { if (e.key === 'Escape') onClose(); }, [onClose]);
  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', handleKey); document.body.style.overflow = ''; };
  }, [handleKey]);

  const hasImage = Boolean(project.imageUrl);
  const hasUrl   = Boolean(project.websiteUrl);

  return (
    <div className="preview-overlay" onClick={onClose}>
      <div className="preview-window" onClick={(e) => e.stopPropagation()}>

        {/* Browser chrome bar */}
        <div className="preview-bar">
          <div className="preview-dots">
            <button className="preview-dot dot-red" onClick={onClose} title="Close" />
            <span className="preview-dot dot-yellow" />
            <span className="preview-dot dot-green" />
          </div>

          {/* Tab switcher */}
          {hasImage && hasUrl && (
            <div className="preview-tabs">
              <button
                className={`preview-tab${tab === 'preview' ? ' active' : ''}`}
                onClick={() => setTab('preview')}
              >
                Screenshot
              </button>
              <button
                className={`preview-tab${tab === 'live' ? ' active' : ''}`}
                onClick={() => setTab('live')}
              >
                Live Preview
              </button>
            </div>
          )}

          <div className="preview-title">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.45 }}>
              <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <span>{project.title}</span>
          </div>

          <button className="preview-close-btn" onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Content area */}
        <div className="preview-content">

          {/* Screenshot tab */}
          {tab === 'preview' && (
            hasImage ? (
              <div className="preview-screenshot-wrap">
                <img src={project.imageUrl} alt={project.title} className="preview-screenshot" />
                {hasUrl && (
                  <div className="preview-screenshot-footer">
                    <button className="preview-tab-switch-btn" onClick={() => setTab('live')}>
                      Try Live Preview
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                    </button>
                    <a href={project.websiteUrl} target="_blank" rel="noopener noreferrer" className="preview-open-btn">
                      Open Full Site →
                    </a>
                  </div>
                )}
              </div>
            ) : (
              /* No image — go straight to live attempt */
              hasUrl ? (
                <div className="preview-no-image">
                  <p style={{ marginBottom: 16, color: 'var(--muted)' }}>No screenshot uploaded.</p>
                  <button className="preview-tab-switch-btn" onClick={() => setTab('live')}>Try Live Preview</button>
                </div>
              ) : (
                <div className="preview-no-image">
                  <p style={{ color: 'var(--muted)' }}>No preview available for this project.</p>
                </div>
              )
            )
          )}

          {/* Live iframe tab */}
          {tab === 'live' && (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>

              {/* Loading spinner */}
              {status === 'loading' && (
                <div className="preview-state-overlay">
                  <div className="preview-spinner" />
                  <p style={{ marginTop: 16, color: 'var(--muted)', fontSize: '0.88rem' }}>Loading live preview…</p>
                </div>
              )}

              {/* Blocked fallback */}
              {status === 'blocked' && (
                <div className="preview-state-overlay">
                  {hasImage && (
                    <img src={project.imageUrl} alt={project.title} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.18, filter: 'blur(4px)' }} />
                  )}
                  <div style={{ position: 'relative', textAlign: 'center', padding: '0 24px' }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(10,10,10,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5 }}>
                        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    </div>
                    <p style={{ fontWeight: 600, marginBottom: 8, fontSize: '1rem' }}>Live preview blocked</p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 20, maxWidth: 320, margin: '0 auto 20px' }}>
                      This website doesn&apos;t allow embedding. You can view the screenshot or open it in a new tab.
                    </p>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                      {hasImage && (
                        <button className="preview-tab-switch-btn" onClick={() => setTab('preview')}>
                          View Screenshot
                        </button>
                      )}
                      <a href={project.websiteUrl} target="_blank" rel="noopener noreferrer" className="preview-open-btn">
                        Open in New Tab →
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* The actual iframe — always rendered when tab=live so detection works */}
              <iframe
                ref={iframeRef}
                src={project.websiteUrl}
                title={project.title}
                className="preview-iframe"
                style={{ opacity: status === 'live' ? 1 : 0, transition: 'opacity 0.3s' }}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              />
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

// ── Main Work component ───────────────────────────────────────────────────────
export default function Work({ projects }) {
  const data = projects || [];
  const [activePreview, setActivePreview] = useState(null);

  return (
    <section className="section" id="work" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-tag">Selected Work</span>
            <h2 className="display">
              Recent <span className="hl lime">Projects</span><br />
              We&apos;ve Shipped.
            </h2>
          </div>
          <p className="lede">
            A glimpse of what we&apos;ve built lately — from fast‑moving startups to established brands. Every project gets the same craft, regardless of size.
          </p>
        </div>

        <div className="work-grid">
          {data.map((project, i) => {
            const clickable = project.imageUrl || project.websiteUrl;
            return (
              <article
                key={project.id || i}
                className="work-card"
                onClick={() => clickable && setActivePreview(project)}
                style={{ cursor: clickable ? 'pointer' : 'default' }}
              >
                <div className="work-visual">
                  {project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  ) : (
                    <MockVisual mockType={project.mockType || 'mock-1'} />
                  )}
                  {clickable && (
                    <div className="work-preview-overlay">
                      <span className="work-preview-badge">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                        </svg>
                        View Project
                      </span>
                    </div>
                  )}
                </div>
                <div className="work-info">
                  <div>
                    <div className="title">{project.title}</div>
                    <div className="meta">{project.meta}</div>
                  </div>
                  <div className="arrow">
                    {clickable ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    ) : '→'}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {activePreview && (
        <PreviewModal project={activePreview} onClose={() => setActivePreview(null)} />
      )}
    </section>
  );
}
