'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth } from '../../lib/firebase';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!auth) { setChecking(false); return; }
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace('/admin/dashboard');
      } else {
        setChecking(false);
      }
    });
    return unsub;
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!auth) throw new Error('Firebase not configured. Add .env.local with Firebase credentials.');
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div style={styles.page}>
        <div style={styles.loader}>Checking authentication…</div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.heading}>Admin Panel</h1>
        <p style={styles.sub}>Sign in to manage your portfolio content.</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label} htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@buildlab.dev"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label} htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={styles.input}
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        <p style={styles.back}>
          <a href="/" style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
            ← Back to portfolio
          </a>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--ink)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  loader: {
    color: 'rgba(255,255,255,0.5)',
    fontFamily: "'Geist Mono', monospace",
    fontSize: '0.85rem',
  },
  card: {
    background: 'var(--paper)',
    borderRadius: '28px',
    padding: '48px 40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 30px 80px rgba(0,0,0,0.4)',
  },
  heading: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontWeight: 700,
    fontSize: '2rem',
    letterSpacing: '-0.025em',
    color: 'var(--ink)',
    marginBottom: '8px',
  },
  sub: {
    color: 'var(--muted)',
    fontSize: '0.95rem',
    marginBottom: '32px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontFamily: "'Geist Mono', monospace",
    fontSize: '0.7rem',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'var(--muted)',
  },
  input: {
    padding: '14px 0',
    background: 'transparent',
    border: 0,
    borderBottom: '1px solid var(--line)',
    fontSize: '1rem',
    color: 'var(--ink)',
    outline: 'none',
    transition: 'border-color 0.2s ease',
    fontFamily: "'Geist', sans-serif",
  },
  error: {
    background: '#fff0f0',
    border: '1px solid #ffcccc',
    borderRadius: '8px',
    padding: '12px 16px',
    fontSize: '0.88rem',
    color: '#cc3333',
  },
  btn: {
    padding: '16px 24px',
    background: 'var(--ink)',
    color: '#fff',
    border: 'none',
    borderRadius: '999px',
    fontWeight: 600,
    fontSize: '0.95rem',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
    marginTop: '8px',
    fontFamily: "'Geist', sans-serif",
  },
  back: {
    textAlign: 'center',
    marginTop: '24px',
  },
};
