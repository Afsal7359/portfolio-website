'use client';

export const dynamic = 'force-dynamic';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  setDoc,
  getDocs,
} from 'firebase/firestore';
import { auth, db } from '../../../lib/firebase';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function useCollection(name, order = 'order') {
  const [docs, setDocs] = useState([]);
  useEffect(() => {
    if (!db) return;
    let q;
    try {
      q = query(collection(db, name), orderBy(order));
    } catch {
      q = collection(db, name);
    }
    const unsub = onSnapshot(q, (snap) => {
      setDocs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }, () => {
      const unsub2 = onSnapshot(collection(db, name), (snap) => {
        setDocs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
      return unsub2;
    });
    return unsub;
  }, [name, order]);
  return docs;
}

// ─────────────────────────────────────────────
// Shared UI
// ─────────────────────────────────────────────
function Card({ children, style }) {
  return (
    <div style={{ background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: '18px', padding: '24px', marginBottom: '16px', ...style }}>
      {children}
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h2 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.02em', marginBottom: '20px', color: 'var(--ink)' }}>
      {children}
    </h2>
  );
}

function Tag({ children }) {
  return (
    <span style={{ fontFamily: "'Geist Mono', monospace", fontSize: '0.68rem', padding: '3px 8px', border: '1px solid var(--line)', borderRadius: '999px', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--muted)' }}>
      {children}
    </span>
  );
}

function Btn({ children, onClick, variant = 'default', small, disabled, type = 'button' }) {
  const base = {
    padding: small ? '6px 14px' : '10px 18px',
    borderRadius: '999px',
    fontWeight: 600,
    fontSize: small ? '0.8rem' : '0.88rem',
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: '1px solid',
    transition: 'all 0.2s ease',
    fontFamily: "'Geist', sans-serif",
    opacity: disabled ? 0.5 : 1,
  };
  const variants = {
    default: { background: 'var(--paper)', color: 'var(--ink)', borderColor: 'var(--line)' },
    primary: { background: 'var(--ink)', color: '#fff', borderColor: 'var(--ink)' },
    accent: { background: 'var(--accent)', color: 'var(--ink)', borderColor: 'var(--accent)' },
    danger: { background: '#fff0f0', color: '#cc3333', borderColor: '#ffcccc' },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant] }}>
      {children}
    </button>
  );
}

function InputField({ label, name, value, onChange, type = 'text', placeholder, multiline, rows = 3 }) {
  const fieldStyle = {
    width: '100%',
    padding: '10px 12px',
    background: 'var(--bg)',
    border: '1px solid var(--line)',
    borderRadius: '10px',
    fontSize: '0.92rem',
    color: 'var(--ink)',
    outline: 'none',
    fontFamily: "'Geist', sans-serif",
    resize: multiline ? 'vertical' : undefined,
  };
  return (
    <div style={{ marginBottom: '14px' }}>
      <label style={{ display: 'block', fontFamily: "'Geist Mono', monospace", fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' }}>
        {label}
      </label>
      {multiline ? (
        <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} rows={rows} style={fieldStyle} />
      ) : (
        <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} style={fieldStyle} />
      )}
    </div>
  );
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={onClose}>
      <div style={{ background: 'var(--paper)', borderRadius: '24px', padding: '32px', width: '100%', maxWidth: '520px', maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '1.3rem' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--muted)' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Overview
// ─────────────────────────────────────────────
function Overview({ counts, contacts }) {
  return (
    <div>
      <SectionTitle>Overview</SectionTitle>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '14px', marginBottom: '32px' }}>
        {Object.entries(counts).map(([key, val]) => (
          <Card key={key} style={{ textAlign: 'center', padding: '20px 16px' }}>
            <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '2.2rem', letterSpacing: '-0.03em', marginBottom: '4px' }}>{val}</div>
            <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{key}</div>
          </Card>
        ))}
      </div>

      <SectionTitle>Recent Contact Submissions</SectionTitle>
      {contacts.length === 0 ? (
        <Card><p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>No contact submissions yet.</p></Card>
      ) : (
        contacts.slice(0, 5).map((c) => (
          <Card key={c.id} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: '2px' }}>{c.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{c.email}</div>
                {c.message && <div style={{ fontSize: '0.88rem', marginTop: '8px', color: 'var(--ink-soft)', lineHeight: 1.5 }}>{c.message.slice(0, 120)}{c.message.length > 120 ? '…' : ''}</div>}
              </div>
              <Tag>{c.createdAt?.toDate?.()?.toLocaleDateString?.() || 'New'}</Tag>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Services
// ─────────────────────────────────────────────
const EMPTY_SERVICE = { title: '', desc: '', tags: '', variant: 'default', num: '', order: 0 };
const SERVICE_VARIANTS = ['default', 'lime', 'mint', 'dark'];

function ServicesSection() {
  const items = useCollection('services');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_SERVICE);

  const openAdd = () => { setEditing(null); setForm({ ...EMPTY_SERVICE, order: items.length }); setModal(true); };
  const openEdit = (item) => { setEditing(item.id); setForm({ title: item.title || '', desc: item.desc || '', tags: Array.isArray(item.tags) ? item.tags.join(', ') : item.tags || '', variant: item.variant || 'default', num: item.num || '', order: item.order || 0 }); setModal(true); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    const data = { ...form, tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean), order: Number(form.order) || 0 };
    if (editing) {
      await updateDoc(doc(db, 'services', editing), data);
    } else {
      await addDoc(collection(db, 'services'), data);
    }
    setModal(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this service?')) await deleteDoc(doc(db, 'services', id));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <SectionTitle>Services</SectionTitle>
        <Btn variant="accent" onClick={openAdd}>+ Add Service</Btn>
      </div>
      {items.map((item) => (
        <Card key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <Tag>{item.variant || 'default'}</Tag>
              <span style={{ fontFamily: "'Geist Mono', monospace", fontSize: '0.75rem', color: 'var(--muted)' }}>{item.num}</span>
            </div>
            <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '4px' }}>{item.title}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '8px' }}>{item.desc?.slice(0, 100)}{item.desc?.length > 100 ? '…' : ''}</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {(Array.isArray(item.tags) ? item.tags : []).map((t) => <Tag key={t}>{t}</Tag>)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <Btn small onClick={() => openEdit(item)}>Edit</Btn>
            <Btn small variant="danger" onClick={() => handleDelete(item.id)}>Delete</Btn>
          </div>
        </Card>
      ))}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Service' : 'Add Service'}>
        <InputField label="Title" name="title" value={form.title} onChange={handleChange} placeholder="Websites & Web Apps" />
        <InputField label="Description" name="desc" value={form.desc} onChange={handleChange} multiline placeholder="Short description…" />
        <InputField label="Tags (comma-separated)" name="tags" value={form.tags} onChange={handleChange} placeholder="React, Next.js, Node.js" />
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontFamily: "'Geist Mono', monospace", fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' }}>Variant</label>
          <select name="variant" value={form.variant} onChange={handleChange} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: '10px', fontSize: '0.92rem', color: 'var(--ink)', fontFamily: "'Geist', sans-serif" }}>
            {SERVICE_VARIANTS.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
        <InputField label="Number (e.g. / 01)" name="num" value={form.num} onChange={handleChange} placeholder="/ 01" />
        <InputField label="Order" name="order" value={form.order} onChange={handleChange} type="number" />
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <Btn onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>Save</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─────────────────────────────────────────────
// Stack
// ─────────────────────────────────────────────
function StackSection() {
  const items = useCollection('stackItems');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', order: 0 });

  const openAdd = () => { setEditing(null); setForm({ name: '', order: items.length }); setModal(true); };
  const openEdit = (item) => { setEditing(item.id); setForm({ name: item.name || '', order: item.order || 0 }); setModal(true); };

  const handleSave = async () => {
    const data = { name: form.name, order: Number(form.order) || 0 };
    if (editing) await updateDoc(doc(db, 'stackItems', editing), data);
    else await addDoc(collection(db, 'stackItems'), data);
    setModal(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this stack item?')) await deleteDoc(doc(db, 'stackItems', id));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <SectionTitle>Tech Stack</SectionTitle>
        <Btn variant="accent" onClick={openAdd}>+ Add Item</Btn>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
        {items.map((item) => (
          <Card key={item.id} style={{ textAlign: 'center', padding: '16px 12px' }}>
            <div style={{ fontWeight: 600, marginBottom: '10px' }}>{item.name}</div>
            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
              <Btn small onClick={() => openEdit(item)}>Edit</Btn>
              <Btn small variant="danger" onClick={() => handleDelete(item.id)}>×</Btn>
            </div>
          </Card>
        ))}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Stack Item' : 'Add Stack Item'}>
        <InputField label="Name" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="React.js" />
        <InputField label="Order" name="order" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} type="number" />
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <Btn onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>Save</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─────────────────────────────────────────────
// Process
// ─────────────────────────────────────────────
const COLOR_CLASSES = ['feat-1', 'feat-2', 'feat-3', 'feat-4'];
const COLOR_LABELS = { 'feat-1': 'Mint', 'feat-2': 'Lime', 'feat-3': 'Peach', 'feat-4': 'Sky' };

function ProcessSection() {
  const items = useCollection('processSteps');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ pill: '', step: '', title: '', desc: '', colorClass: 'feat-1', order: 0 });

  const openEdit = (item) => {
    setEditing(item.id);
    setForm({ pill: item.pill || '', step: item.step || '', title: item.title || '', desc: item.desc || '', colorClass: item.colorClass || 'feat-1', order: item.order || 0 });
    setModal(true);
  };
  const openAdd = () => {
    setEditing(null);
    setForm({ pill: '', step: `Step 0${items.length + 1}`, title: '', desc: '', colorClass: COLOR_CLASSES[items.length % 4], order: items.length });
    setModal(true);
  };

  const handleSave = async () => {
    const data = { ...form, order: Number(form.order) || 0 };
    if (editing) await updateDoc(doc(db, 'processSteps', editing), data);
    else await addDoc(collection(db, 'processSteps'), data);
    setModal(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this step?')) await deleteDoc(doc(db, 'processSteps', id));
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <SectionTitle>Process Steps</SectionTitle>
        <Btn variant="accent" onClick={openAdd}>+ Add Step</Btn>
      </div>
      {items.map((item) => (
        <Card key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ background: 'var(--ink)', color: '#fff', padding: '4px 10px', borderRadius: '999px', fontFamily: "'Geist Mono', monospace", fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.pill}</span>
              <Tag>{item.step}</Tag>
              <Tag>{COLOR_LABELS[item.colorClass] || item.colorClass}</Tag>
            </div>
            <div style={{ fontWeight: 600, marginBottom: '4px' }}>{item.title}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{item.desc?.slice(0, 100)}{item.desc?.length > 100 ? '…' : ''}</div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <Btn small onClick={() => openEdit(item)}>Edit</Btn>
            <Btn small variant="danger" onClick={() => handleDelete(item.id)}>Delete</Btn>
          </div>
        </Card>
      ))}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Step' : 'Add Step'}>
        <InputField label="Pill Label (e.g. Discovery)" name="pill" value={form.pill} onChange={handleChange} />
        <InputField label="Step Label (e.g. Step 01)" name="step" value={form.step} onChange={handleChange} />
        <InputField label="Title" name="title" value={form.title} onChange={handleChange} />
        <InputField label="Description" name="desc" value={form.desc} onChange={handleChange} multiline />
        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontFamily: "'Geist Mono', monospace", fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' }}>Color</label>
          <select name="colorClass" value={form.colorClass} onChange={handleChange} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: '10px', fontSize: '0.92rem', fontFamily: "'Geist', sans-serif" }}>
            {COLOR_CLASSES.map((c) => <option key={c} value={c}>{COLOR_LABELS[c]}</option>)}
          </select>
        </div>
        <InputField label="Order" name="order" value={form.order} onChange={handleChange} type="number" />
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <Btn onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>Save</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─────────────────────────────────────────────
// Work / Projects
// ─────────────────────────────────────────────
const MOCK_TYPES = ['mock-1', 'mock-2', 'mock-3', 'mock-4'];
const EMPTY_FORM  = { title: '', meta: '', mockType: 'mock-1', imageUrl: '', websiteUrl: '', order: 0 };

function WorkSection() {
  const items = useCollection('projects');
  const [modal, setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm]     = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const openAdd  = () => { setEditing(null);  setForm({ ...EMPTY_FORM, order: items.length }); setModal(true); };
  const openEdit = (item) => {
    setEditing(item.id);
    setForm({
      title: item.title || '', meta: item.meta || '',
      mockType: item.mockType || 'mock-1',
      imageUrl: item.imageUrl || '', websiteUrl: item.websiteUrl || '',
      order: item.order || 0,
    });
    setModal(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      // Step 1 — get a server-signed signature (keeps API secret off the browser)
      const signRes = await fetch('/api/cloudinary-sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: 'portfolio/projects' }),
      });
      if (!signRes.ok) throw new Error('Could not get upload signature. Check CLOUDINARY_* vars in .env.local');
      const { signature, timestamp, apiKey, cloudName } = await signRes.json();

      // Step 2 — upload directly to Cloudinary using the signature
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', apiKey);
      formData.append('timestamp', String(timestamp));
      formData.append('signature', signature);
      formData.append('folder', 'portfolio/projects');

      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener('progress', (ev) => {
        if (ev.lengthComputable) setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      });

      const result = await new Promise((resolve, reject) => {
        xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
        xhr.onload  = () => xhr.status === 200 ? resolve(JSON.parse(xhr.responseText)) : reject(new Error(xhr.responseText));
        xhr.onerror = () => reject(new Error('Network error during upload'));
        xhr.send(formData);
      });

      setForm((f) => ({ ...f, imageUrl: result.secure_url }));
    } catch (err) {
      alert('Image upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    const data = { ...form, order: Number(form.order) || 0 };
    if (editing) await updateDoc(doc(db, 'projects', editing), data);
    else await addDoc(collection(db, 'projects'), data);
    setModal(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this project?')) await deleteDoc(doc(db, 'projects', id));
  };

  const monoLabel = { display: 'block', fontFamily: "'Geist Mono', monospace", fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <SectionTitle>Projects</SectionTitle>
        <Btn variant="accent" onClick={openAdd}>+ Add Project</Btn>
      </div>

      {items.map((item) => (
        <Card key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* thumbnail */}
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.title} style={{ width: 72, height: 48, objectFit: 'cover', borderRadius: 8, flexShrink: 0, border: '1px solid var(--line)' }} />
          ) : (
            <div style={{ width: 72, height: 48, borderRadius: 8, background: 'var(--bg)', border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'monospace' }}>
              {item.mockType || 'mock'}
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Tag>{item.meta}</Tag>
              {item.websiteUrl && <Tag style={{ color: 'var(--accent-deep)' }}>🔗 preview</Tag>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <Btn small onClick={() => openEdit(item)}>Edit</Btn>
            <Btn small variant="danger" onClick={() => handleDelete(item.id)}>Delete</Btn>
          </div>
        </Card>
      ))}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Project' : 'Add Project'}>
        <InputField label="Title" name="title" value={form.title} onChange={handleChange} placeholder="Prod.io — SaaS Dashboard" />
        <InputField label="Meta (tech stack)" name="meta" value={form.meta} onChange={handleChange} placeholder="Web App · React + Node" />
        <InputField label="Website URL (for in-site preview)" name="websiteUrl" value={form.websiteUrl} onChange={handleChange} placeholder="https://example.com" />

        {/* Image upload */}
        <div style={{ marginBottom: '14px' }}>
          <label style={monoLabel}>Project Image</label>
          {form.imageUrl && (
            <div style={{ marginBottom: '10px', position: 'relative', display: 'inline-block' }}>
              <img src={form.imageUrl} alt="preview" style={{ width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--line)' }} />
              <button onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))} style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(10,10,10,0.7)', color: '#fff', border: 'none', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', border: '1px dashed var(--line)', borderRadius: 10, cursor: 'pointer', fontSize: '0.88rem', color: 'var(--muted)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            {uploading ? `Uploading… ${uploadProgress}%` : 'Upload image'}
            <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
          {uploading && (
            <div style={{ marginTop: 8, height: 4, background: 'var(--line)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${uploadProgress}%`, background: 'var(--accent)', transition: 'width 0.2s' }} />
            </div>
          )}
        </div>

        {/* Fallback mock type (used if no image) */}
        <div style={{ marginBottom: '14px' }}>
          <label style={monoLabel}>Fallback Visual (if no image)</label>
          <select name="mockType" value={form.mockType} onChange={handleChange} style={{ width: '100%', padding: '10px 12px', background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: '10px', fontSize: '0.92rem', fontFamily: "'Geist', sans-serif" }}>
            {MOCK_TYPES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <InputField label="Order" name="order" value={form.order} onChange={handleChange} type="number" />
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <Btn onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave} disabled={uploading}>Save</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─────────────────────────────────────────────
// Stats
// ─────────────────────────────────────────────
function StatsSection() {
  const items = useCollection('stats');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ num: '', plus: true, label: '' });

  const startEdit = (item) => { setEditing(item.id); setForm({ num: item.num || '', plus: item.plus !== false, label: item.label || '' }); };
  const cancelEdit = () => setEditing(null);

  const handleSave = async () => {
    await updateDoc(doc(db, 'stats', editing), { num: form.num, plus: form.plus, label: form.label });
    setEditing(null);
  };

  const handleAdd = async () => {
    await addDoc(collection(db, 'stats'), { num: '0', plus: true, label: 'New Stat', order: items.length });
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this stat?')) await deleteDoc(doc(db, 'stats', id));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <SectionTitle>Stats</SectionTitle>
        <Btn variant="accent" onClick={handleAdd}>+ Add Stat</Btn>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' }}>
        {items.map((item) => (
          <Card key={item.id} style={{ textAlign: 'center' }}>
            {editing === item.id ? (
              <div>
                <InputField label="Number" name="num" value={form.num} onChange={(e) => setForm({ ...form, num: e.target.value })} />
                <InputField label="Label" name="label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <input type="checkbox" id={`plus-${item.id}`} checked={form.plus} onChange={(e) => setForm({ ...form, plus: e.target.checked })} />
                  <label htmlFor={`plus-${item.id}`} style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>Show + suffix</label>
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <Btn small onClick={cancelEdit}>Cancel</Btn>
                  <Btn small variant="primary" onClick={handleSave}>Save</Btn>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '2.5rem', letterSpacing: '-0.04em', marginBottom: '4px' }}>
                  {item.num}{item.plus && <span style={{ color: 'var(--accent-deep)' }}>+</span>}
                </div>
                <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>{item.label}</div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  <Btn small onClick={() => startEdit(item)}>Edit</Btn>
                  <Btn small variant="danger" onClick={() => handleDelete(item.id)}>Delete</Btn>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Testimonials
// ─────────────────────────────────────────────
function TestimonialsSection() {
  const items = useCollection('testimonials');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', role: '', quote: '', initials: '', featured: false, order: 0 });

  const openAdd = () => { setEditing(null); setForm({ name: '', role: '', quote: '', initials: '', featured: false, order: items.length }); setModal(true); };
  const openEdit = (item) => {
    setEditing(item.id);
    setForm({ name: item.name || '', role: item.role || '', quote: item.quote || '', initials: item.initials || '', featured: item.featured || false, order: item.order || 0 });
    setModal(true);
  };

  const handleSave = async () => {
    const data = { ...form, featured: form.featured === true || form.featured === 'true', order: Number(form.order) || 0 };
    if (editing) await updateDoc(doc(db, 'testimonials', editing), data);
    else await addDoc(collection(db, 'testimonials'), data);
    setModal(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this testimonial?')) await deleteDoc(doc(db, 'testimonials', id));
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <SectionTitle>Testimonials</SectionTitle>
        <Btn variant="accent" onClick={openAdd}>+ Add Testimonial</Btn>
      </div>
      {items.map((item) => (
        <Card key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--mint), var(--accent))', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '0.75rem', border: '2px solid var(--ink)', flexShrink: 0 }}>{item.initials}</div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{item.role}</div>
              </div>
              {(item.featured === true || item.featured === 'true') && <Tag>Featured</Tag>}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)', fontStyle: 'italic', lineHeight: 1.5 }}>"{item.quote?.slice(0, 120)}{item.quote?.length > 120 ? '…' : ''}"</div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <Btn small onClick={() => openEdit(item)}>Edit</Btn>
            <Btn small variant="danger" onClick={() => handleDelete(item.id)}>Delete</Btn>
          </div>
        </Card>
      ))}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Testimonial' : 'Add Testimonial'}>
        <InputField label="Name" name="name" value={form.name} onChange={handleChange} />
        <InputField label="Role / Company" name="role" value={form.role} onChange={handleChange} />
        <InputField label="Initials (for avatar)" name="initials" value={form.initials} onChange={handleChange} placeholder="SM" />
        <InputField label="Quote" name="quote" value={form.quote} onChange={handleChange} multiline rows={4} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <input type="checkbox" id="featured" checked={form.featured === true || form.featured === 'true'} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
          <label htmlFor="featured" style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>Featured (highlighted card)</label>
        </div>
        <InputField label="Order" name="order" value={form.order} onChange={handleChange} type="number" />
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <Btn onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>Save</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─────────────────────────────────────────────
// Pricing
// ─────────────────────────────────────────────
function PricingSection() {
  const items = useCollection('pricingTiers');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ tier: '', name: '', desc: '', priceText: '', priceFrom: 'from', priceMeta: '', features: '', popular: false, ctaText: 'Start Project →', order: 0 });

  const openAdd = () => { setEditing(null); setForm({ tier: '', name: '', desc: '', priceText: '', priceFrom: 'from', priceMeta: '', features: '', popular: false, ctaText: 'Start Project →', order: items.length }); setModal(true); };
  const openEdit = (item) => {
    setEditing(item.id);
    setForm({
      tier: item.tier || '',
      name: item.name || '',
      desc: item.desc || '',
      priceText: item.priceText || '',
      priceFrom: item.priceFrom || 'from',
      priceMeta: item.priceMeta || '',
      features: Array.isArray(item.features) ? item.features.join('\n') : item.features || '',
      popular: item.popular || false,
      ctaText: item.ctaText || 'Start Project →',
      order: item.order || 0,
    });
    setModal(true);
  };

  const handleSave = async () => {
    const data = { ...form, features: form.features.split('\n').map((f) => f.trim()).filter(Boolean), popular: form.popular === true || form.popular === 'true', order: Number(form.order) || 0 };
    if (editing) await updateDoc(doc(db, 'pricingTiers', editing), data);
    else await addDoc(collection(db, 'pricingTiers'), data);
    setModal(false);
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this pricing tier?')) await deleteDoc(doc(db, 'pricingTiers', id));
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <SectionTitle>Pricing Tiers</SectionTitle>
        <Btn variant="accent" onClick={openAdd}>+ Add Tier</Btn>
      </div>
      {items.map((item) => (
        <Card key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <Tag>{item.tier}</Tag>
              {(item.popular === true || item.popular === 'true') && <Tag>Most Popular</Tag>}
            </div>
            <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '4px' }}>{item.name}</div>
            <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '1.4rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 400, opacity: 0.6, marginRight: '4px' }}>{item.priceFrom}</span>
              {item.priceText}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
            <Btn small onClick={() => openEdit(item)}>Edit</Btn>
            <Btn small variant="danger" onClick={() => handleDelete(item.id)}>Delete</Btn>
          </div>
        </Card>
      ))}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Pricing Tier' : 'Add Pricing Tier'}>
        <InputField label="Tier Label" name="tier" value={form.tier} onChange={handleChange} placeholder="Tier 01 — Launchpad" />
        <InputField label="Name" name="name" value={form.name} onChange={handleChange} placeholder="Starter Web" />
        <InputField label="Description" name="desc" value={form.desc} onChange={handleChange} multiline />
        <InputField label="Price From Label" name="priceFrom" value={form.priceFrom} onChange={handleChange} placeholder="from" />
        <InputField label="Price Text" name="priceText" value={form.priceText} onChange={handleChange} placeholder="$899" />
        <InputField label="Price Meta" name="priceMeta" value={form.priceMeta} onChange={handleChange} placeholder="2–3 week delivery" />
        <InputField label="Features (one per line)" name="features" value={form.features} onChange={handleChange} multiline rows={6} />
        <InputField label="CTA Button Text" name="ctaText" value={form.ctaText} onChange={handleChange} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <input type="checkbox" id="popular" checked={form.popular === true || form.popular === 'true'} onChange={(e) => setForm({ ...form, popular: e.target.checked })} />
          <label htmlFor="popular" style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>Most Popular</label>
        </div>
        <InputField label="Order" name="order" value={form.order} onChange={handleChange} type="number" />
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
          <Btn onClick={() => setModal(false)}>Cancel</Btn>
          <Btn variant="primary" onClick={handleSave}>Save</Btn>
        </div>
      </Modal>
    </div>
  );
}

// ─────────────────────────────────────────────
// Contact Form Submissions
// ─────────────────────────────────────────────
function ContactFormSection() {
  const [contacts, setContacts] = useState([]);
  useEffect(() => {
    if (!db) return;
    const unsub = onSnapshot(
      query(collection(db, 'contacts'), orderBy('createdAt', 'desc')),
      (snap) => setContacts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {
        const unsub2 = onSnapshot(collection(db, 'contacts'), (snap) => {
          setContacts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        });
        return unsub2;
      }
    );
    return unsub;
  }, []);

  const handleDelete = async (id) => {
    if (confirm('Delete this contact submission?')) {
      await deleteDoc(doc(db, 'contacts', id));
    }
  };

  return (
    <div>
      <SectionTitle>Contact Submissions ({contacts.length})</SectionTitle>
      {contacts.length === 0 ? (
        <Card><p style={{ color: 'var(--muted)' }}>No submissions yet.</p></Card>
      ) : (
        contacts.map((c) => (
          <Card key={c.id} style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', marginBottom: '8px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontWeight: 700 }}>{c.name}</span>
                <span style={{ color: 'var(--muted)', marginLeft: '10px', fontSize: '0.88rem' }}>{c.email}</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                <Tag>{c.createdAt?.toDate?.()?.toLocaleDateString?.() || '—'}</Tag>
                <Btn small variant="danger" onClick={() => handleDelete(c.id)}>Delete</Btn>
              </div>
            </div>
            {c.company && <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Company: {c.company}</div>}
            {c.budget && <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Budget: {c.budget}</div>}
            {c.services && c.services.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                {c.services.map((s) => <Tag key={s}>{s}</Tag>)}
              </div>
            )}
            {c.message && (
              <div style={{ fontSize: '0.9rem', lineHeight: 1.55, color: 'var(--ink-soft)', background: 'var(--bg)', padding: '12px 14px', borderRadius: '10px', marginTop: '8px' }}>
                {c.message}
              </div>
            )}
          </Card>
        ))
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Settings
// ─────────────────────────────────────────────
function SettingsSection() {
  const [form, setForm] = useState({ heroLine1: '', heroLine2: '', email: '', phone: '', location: '', handle: '', twitterUrl: '', instagramUrl: '', githubUrl: '', linkedinUrl: '' });
  const [docId, setDocId] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!db) return;
    getDocs(collection(db, 'siteSettings')).then((snap) => {
      if (!snap.empty) {
        const d = snap.docs[0];
        setDocId(d.id);
        const data = d.data();
        setForm({
          heroLine1: data.heroLine1 || '',
          heroLine2: data.heroLine2 || '',
          email: data.email || '',
          phone: data.phone || '',
          location: data.location || '',
          handle: data.handle || '',
          twitterUrl: data.twitterUrl || '',
          instagramUrl: data.instagramUrl || '',
          githubUrl: data.githubUrl || '',
          linkedinUrl: data.linkedinUrl || '',
        });
      }
    });
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (docId) {
      await updateDoc(doc(db, 'siteSettings', docId), form);
    } else {
      const ref = await addDoc(collection(db, 'siteSettings'), form);
      setDocId(ref.id);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <SectionTitle>Site Settings</SectionTitle>
      <Card>
        <InputField label="Hero Line 1 (optional override)" name="heroLine1" value={form.heroLine1} onChange={handleChange} placeholder="We Build Web, Mobile" />
        <InputField label="Hero Line 2 (optional override)" name="heroLine2" value={form.heroLine2} onChange={handleChange} placeholder="& Software That Ships." />
        <InputField label="Email" name="email" value={form.email} onChange={handleChange} placeholder="hello@buildlab.dev" />
        <InputField label="Phone / WhatsApp (with country code)" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
        <InputField label="Location" name="location" value={form.location} onChange={handleChange} placeholder="Kerala, India" />
        <InputField label="Social Handle (shown in hero)" name="handle" value={form.handle} onChange={handleChange} placeholder="@yourhandle" />
        <div style={{ height: 1, background: 'var(--line)', margin: '8px 0 20px' }} />
        <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '14px' }}>Social Links</div>
        <InputField label="Twitter / X URL" name="twitterUrl" value={form.twitterUrl} onChange={handleChange} placeholder="https://twitter.com/yourhandle" />
        <InputField label="Instagram URL" name="instagramUrl" value={form.instagramUrl} onChange={handleChange} placeholder="https://instagram.com/yourhandle" />
        <InputField label="GitHub URL" name="githubUrl" value={form.githubUrl} onChange={handleChange} placeholder="https://github.com/yourhandle" />
        <InputField label="LinkedIn URL" name="linkedinUrl" value={form.linkedinUrl} onChange={handleChange} placeholder="https://linkedin.com/in/yourhandle" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '8px' }}>
          <Btn variant="primary" onClick={handleSave}>Save Settings</Btn>
          {saved && <span style={{ color: '#22aa55', fontSize: '0.88rem', fontFamily: "'Geist Mono', monospace" }}>✓ Saved!</span>}
        </div>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// Developer Profile
// ─────────────────────────────────────────────
function ProfileSection() {
  const [form, setForm] = useState({ developerName: '', developerRole: '', developerBio: '', developerPhoto: '' });
  const [docId, setDocId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!db) return;
    getDocs(collection(db, 'siteSettings')).then((snap) => {
      if (!snap.empty) {
        const d = snap.docs[0];
        setDocId(d.id);
        const data = d.data();
        setForm({
          developerName: data.developerName || '',
          developerRole: data.developerRole || '',
          developerBio: data.developerBio || '',
          developerPhoto: data.developerPhoto || '',
        });
      }
    });
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const signRes = await fetch('/api/cloudinary-sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: 'portfolio/profile' }),
      });
      if (!signRes.ok) throw new Error('Could not get upload signature. Check CLOUDINARY_* vars in .env.local');
      const { signature, timestamp, apiKey, cloudName } = await signRes.json();

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', apiKey);
      formData.append('timestamp', String(timestamp));
      formData.append('signature', signature);
      formData.append('folder', 'portfolio/profile');

      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener('progress', (ev) => {
        if (ev.lengthComputable) setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      });

      const result = await new Promise((resolve, reject) => {
        xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
        xhr.onload  = () => xhr.status === 200 ? resolve(JSON.parse(xhr.responseText)) : reject(new Error(xhr.responseText));
        xhr.onerror = () => reject(new Error('Network error during upload'));
        xhr.send(formData);
      });

      setForm((f) => ({ ...f, developerPhoto: result.secure_url }));
    } catch (err) {
      alert('Photo upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (docId) {
      await updateDoc(doc(db, 'siteSettings', docId), form);
    } else {
      const ref = await addDoc(collection(db, 'siteSettings'), form);
      setDocId(ref.id);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const monoLabel = { display: 'block', fontFamily: "'Geist Mono', monospace", fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '6px' };

  return (
    <div>
      <SectionTitle>Developer Profile</SectionTitle>
      <Card>
        {/* Photo upload */}
        <div style={{ marginBottom: '20px' }}>
          <label style={monoLabel}>Profile Photo</label>
          {form.developerPhoto && (
            <div style={{ marginBottom: '12px', position: 'relative', display: 'inline-block' }}>
              <img src={form.developerPhoto} alt="Profile" style={{ width: 120, height: 160, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--line)', display: 'block' }} />
              <button onClick={() => setForm((f) => ({ ...f, developerPhoto: '' }))} style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(10,10,10,0.7)', color: '#fff', border: 'none', borderRadius: '50%', width: 24, height: 24, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
            </div>
          )}
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', border: '1px dashed var(--line)', borderRadius: 10, cursor: 'pointer', fontSize: '0.88rem', color: 'var(--muted)', width: 'fit-content' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            {uploading ? `Uploading… ${uploadProgress}%` : 'Upload photo'}
            <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} disabled={uploading} />
          </label>
          {uploading && (
            <div style={{ marginTop: 8, height: 4, background: 'var(--line)', borderRadius: 2, overflow: 'hidden', width: 240 }}>
              <div style={{ height: '100%', width: `${uploadProgress}%`, background: 'var(--accent)', transition: 'width 0.2s' }} />
            </div>
          )}
        </div>

        <InputField label="Your Name" name="developerName" value={form.developerName} onChange={handleChange} placeholder="Alex Johnson" />
        <InputField label="Role / Title" name="developerRole" value={form.developerRole} onChange={handleChange} placeholder="Full-Stack Developer & Designer" />
        <InputField label="Bio" name="developerBio" value={form.developerBio} onChange={handleChange} multiline rows={4} placeholder="A short paragraph about yourself…" />

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '8px' }}>
          <Btn variant="primary" onClick={handleSave} disabled={uploading}>Save Profile</Btn>
          {saved && <span style={{ color: '#22aa55', fontSize: '0.88rem', fontFamily: "'Geist Mono', monospace" }}>✓ Saved!</span>}
        </div>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Dashboard
// ─────────────────────────────────────────────
const NAV_ITEMS = [
  { key: 'overview', label: 'Overview' },
  { key: 'profile', label: 'Profile' },
  { key: 'services', label: 'Services' },
  { key: 'stack', label: 'Stack' },
  { key: 'process', label: 'Process' },
  { key: 'work', label: 'Work' },
  { key: 'stats', label: 'Stats' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'pricing', label: 'Pricing' },
  { key: 'contacts', label: 'Contact Form' },
  { key: 'settings', label: 'Settings' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [active, setActive] = useState('overview');
  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Collection counts for overview
  const services = useCollection('services');
  const stack = useCollection('stackItems');
  const process = useCollection('processSteps');
  const projects = useCollection('projects');
  const stats = useCollection('stats');
  const testimonials = useCollection('testimonials');
  const pricing = useCollection('pricingTiers');
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    if (!auth) { setChecking(false); return; }
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace('/admin');
      } else {
        setAuthed(true);
        setChecking(false);
      }
    });
    return unsub;
  }, [router]);

  useEffect(() => {
    if (!db) return;
    const unsub = onSnapshot(
      query(collection(db, 'contacts'), orderBy('createdAt', 'desc')),
      (snap) => setContacts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {
        const unsub2 = onSnapshot(collection(db, 'contacts'), (snap) => {
          setContacts(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        });
        return unsub2;
      }
    );
    return unsub;
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/admin');
  };

  if (checking) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', fontFamily: "'Geist', sans-serif" }}>
        <div style={{ color: 'var(--muted)' }}>Loading…</div>
      </div>
    );
  }

  if (!authed) return null;

  const counts = {
    Services: services.length,
    Stack: stack.length,
    Process: process.length,
    Projects: projects.length,
    Stats: stats.length,
    Testimonials: testimonials.length,
    Pricing: pricing.length,
    Contacts: contacts.length,
  };

  const renderSection = () => {
    switch (active) {
      case 'overview': return <Overview counts={counts} contacts={contacts} />;
      case 'services': return <ServicesSection />;
      case 'stack': return <StackSection />;
      case 'process': return <ProcessSection />;
      case 'work': return <WorkSection />;
      case 'stats': return <StatsSection />;
      case 'testimonials': return <TestimonialsSection />;
      case 'pricing': return <PricingSection />;
      case 'contacts': return <ContactFormSection />;
      case 'settings': return <SettingsSection />;
      case 'profile': return <ProfileSection />;
      default: return null;
    }
  };

  const navItems = (
    <>
      <nav style={{ flex: 1, padding: '12px 12px', overflowY: 'auto' }}>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            onClick={() => { setActive(item.key); setMenuOpen(false); }}
            style={{
              display: 'block', width: '100%',
              padding: '10px 14px', borderRadius: '10px',
              fontWeight: active === item.key ? 600 : 400,
              fontSize: '0.9rem',
              color: active === item.key ? 'var(--ink)' : 'var(--muted)',
              background: active === item.key ? 'var(--accent)' : 'transparent',
              border: 'none', cursor: 'pointer',
              textAlign: 'left', marginBottom: '2px',
              transition: 'all 0.15s ease',
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div style={{ padding: '16px 12px', borderTop: '1px solid var(--line)', flexShrink: 0 }}>
        <a href="/" target="_blank" rel="noopener noreferrer" style={{ display: 'block', padding: '10px 14px', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '6px' }}>
          ← View Portfolio
        </a>
        <button
          onClick={handleLogout}
          style={{ display: 'block', width: '100%', padding: '10px 14px', borderRadius: '10px', background: '#fff0f0', border: '1px solid #ffcccc', color: '#cc3333', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', fontFamily: "'Geist', sans-serif", textAlign: 'left' }}
        >
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Geist', -apple-system, BlinkMacSystemFont, sans-serif", background: 'var(--bg)' }}>

      {/* ── Mobile top bar ── */}
      {isMobile && (
        <header style={{ position: 'sticky', top: 0, zIndex: 200, background: 'var(--paper)', borderBottom: '1px solid var(--line)', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '1.05rem', letterSpacing: '-0.02em', color: 'var(--ink)' }}>Admin Panel</span>
          <button
            onClick={() => setMenuOpen(true)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '6px', display: 'flex', flexDirection: 'column', gap: '5px' }}
            aria-label="Open menu"
          >
            <span style={{ display: 'block', width: '22px', height: '2px', background: 'var(--ink)', borderRadius: '2px' }} />
            <span style={{ display: 'block', width: '22px', height: '2px', background: 'var(--ink)', borderRadius: '2px' }} />
            <span style={{ display: 'block', width: '16px', height: '2px', background: 'var(--ink)', borderRadius: '2px' }} />
          </button>
        </header>
      )}

      {/* ── Mobile drawer overlay ── */}
      {isMobile && menuOpen && (
        <>
          <div
            onClick={() => setMenuOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 300 }}
          />
          <aside style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: '280px', background: 'var(--paper)', zIndex: 400, display: 'flex', flexDirection: 'column', overflowY: 'auto', boxShadow: '6px 0 32px rgba(0,0,0,0.18)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '1.05rem', color: 'var(--ink)' }}>Admin Panel</span>
              <button onClick={() => setMenuOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--muted)', lineHeight: 1, padding: '0 4px' }}>×</button>
            </div>
            {navItems}
          </aside>
        </>
      )}

      {/* ── Desktop layout ── */}
      {!isMobile && (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <aside style={{ width: '240px', minHeight: '100vh', background: 'var(--paper)', borderRight: '1px solid var(--line)', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', overflowY: 'auto', flexShrink: 0 }}>
            <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
              <div style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em', color: 'var(--ink)' }}>Admin Panel</div>
            </div>
            {navItems}
          </aside>
          <main style={{ flex: 1, padding: '40px 40px', overflowY: 'auto', minWidth: 0 }}>
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
              {renderSection()}
            </div>
          </main>
        </div>
      )}

      {/* ── Mobile main content ── */}
      {isMobile && (
        <main style={{ padding: '24px 16px', minHeight: 'calc(100vh - 57px)' }}>
          <div style={{ maxWidth: '100%' }}>
            {renderSection()}
          </div>
        </main>
      )}
    </div>
  );
}
