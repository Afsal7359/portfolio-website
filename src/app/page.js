'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';

import Nav from '../components/Nav';
import Hero from '../components/Hero';
import About from '../components/About';
import Marquee from '../components/Marquee';
import Services from '../components/Services';
import Stack from '../components/Stack';
import Process from '../components/Process';
import Work from '../components/Work';
import Stats from '../components/Stats';
import Testimonials from '../components/Testimonials';
import Pricing from '../components/Pricing';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

async function fetchCollection(name) {
  if (!db) return [];
  try {
    const snap = await getDocs(query(collection(db, name), orderBy('order')));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    const snap = await getDocs(collection(db, name));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
}

async function fetchSettings() {
  if (!db) return {};
  try {
    const snap = await getDocs(collection(db, 'siteSettings'));
    if (snap.empty) return {};
    return { id: snap.docs[0].id, ...snap.docs[0].data() };
  } catch {
    return {};
  }
}

function Loader() {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'var(--bg)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      zIndex: 9999,
      gap: 24,
    }}>
      {/* Animated logo mark */}
      <div style={{
        width: 56, height: 56,
        background: 'var(--ink)',
        borderRadius: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'loaderPulse 1.4s ease-in-out infinite',
      }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
        </svg>
      </div>

      {/* Progress dots */}
      <div style={{ display: 'flex', gap: 8 }}>
        {[0, 1, 2].map((i) => (
          <span key={i} style={{
            width: 8, height: 8,
            borderRadius: '50%',
            background: 'var(--ink)',
            display: 'block',
            animation: `loaderDot 1.2s ease-in-out ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>

      <style>{`
        @keyframes loaderPulse {
          0%, 100% { transform: rotate(-6deg) scale(1);   opacity: 1; }
          50%       { transform: rotate( 6deg) scale(1.08); opacity: 0.85; }
        }
        @keyframes loaderDot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
          40%            { transform: scale(1);   opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default function HomePage() {
  const [data, setData]       = useState(null); // null = loading
  const [ready, setReady]     = useState(false); // false = fade not yet applied

  useEffect(() => {
    async function load() {
      const [services, stackItems, processSteps, projects, stats, testimonials, pricingTiers, settings] =
        await Promise.all([
          fetchCollection('services'),
          fetchCollection('stackItems'),
          fetchCollection('processSteps'),
          fetchCollection('projects'),
          fetchCollection('stats'),
          fetchCollection('testimonials'),
          fetchCollection('pricingTiers'),
          fetchSettings(),
        ]);
      setData({ services, stackItems, processSteps, projects, stats, testimonials, pricingTiers, settings });
      // Short delay so the fade-in feels intentional
      setTimeout(() => setReady(true), 80);
    }
    load();
  }, []);

  // Reveal-on-scroll observer — runs after data is loaded and DOM is painted
  useEffect(() => {
    if (!ready) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            entry.target.style.animationDelay = `${i * 80}ms`;
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ready]);

  if (!data) return <Loader />;

  const phone = data.settings?.phone || '';
  const waDigits = phone.replace(/\D/g, '');
  const waLink = waDigits.length > 5 ? `https://wa.me/${waDigits}` : null;

  return (
    <div style={{ opacity: ready ? 1 : 0, transition: 'opacity 0.4s ease' }}>
      <Nav />
      <Hero settings={data.settings} />
      <Marquee />
      <Services services={data.services} />
      <Stack stackItems={data.stackItems} />
      <Process processSteps={data.processSteps} />
      <Work projects={data.projects} />
      <Stats stats={data.stats} />
      <Testimonials testimonials={data.testimonials} />
      <Pricing pricingTiers={data.pricingTiers} />
      <About settings={data.settings} />
      <Contact settings={data.settings} />
      <Footer settings={data.settings} />

      {waLink && (
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="wa-float"
          aria-label="Chat on WhatsApp"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
          </svg>
        </a>
      )}
    </div>
  );
}
