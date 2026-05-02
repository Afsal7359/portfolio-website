'use client';

import { useState, useEffect } from 'react';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <nav className={`nav${scrolled ? ' scrolled' : ''}`} style={{ position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="container nav-inner">
        <div className={`nav-links${menuOpen ? ' open' : ''}`} id="navLinks">
          <a href="#services" onClick={(e) => handleNavClick(e, '#services')}>Services</a>
          <a href="#process" onClick={(e) => handleNavClick(e, '#process')}>Process</a>
          <a href="#work" onClick={(e) => handleNavClick(e, '#work')}>Work</a>
          <a href="#pricing" onClick={(e) => handleNavClick(e, '#pricing')}>Pricing</a>
          <a href="#contact" onClick={(e) => handleNavClick(e, '#contact')}>Contact</a>
        </div>

        <a href="#contact" className="btn primary" onClick={(e) => handleNavClick(e, '#contact')}>
          <span>Start Project</span>
          <span className="arrow">→</span>
        </a>

        <button
          className={`nav-toggle${menuOpen ? ' open' : ''}`}
          aria-label="Toggle menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
}
