/**
 * Seed script — uploads all default portfolio data to Firestore
 * Run: node scripts/seed.mjs
 *
 * Requires .env.local to be filled with your Firebase credentials.
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, setDoc, doc, getDocs, deleteDoc } from 'firebase/firestore';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Load .env.local manually ──────────────────────────────────────────────────
const envPath = resolve(__dirname, '../.env.local');
let envContent;
try {
  envContent = readFileSync(envPath, 'utf-8');
} catch {
  console.error('❌  .env.local not found. Copy .env.local.example → .env.local and fill in your Firebase credentials.');
  process.exit(1);
}
const env = {};
envContent.split('\n').forEach(line => {
  const [key, ...rest] = line.split('=');
  if (key && rest.length) env[key.trim()] = rest.join('=').trim();
});

const firebaseConfig = {
  apiKey:            env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain:        env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId:         env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket:     env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId:             env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (!firebaseConfig.projectId || firebaseConfig.projectId.includes('your_')) {
  console.error('❌  Firebase credentials look empty. Fill in .env.local first.');
  process.exit(1);
}

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

// ── Helper — clear then write a collection ────────────────────────────────────
async function seedCollection(name, docs) {
  // delete existing docs
  const snap = await getDocs(collection(db, name));
  await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
  // insert new docs
  for (const item of docs) {
    await addDoc(collection(db, name), item);
  }
  console.log(`✅  ${name} — ${docs.length} docs written`);
}

// ── Seed data ─────────────────────────────────────────────────────────────────

const services = [
  {
    order: 1,
    number: '/ 01',
    variant: 'default',
    title: 'Websites & Web Apps',
    description: 'Marketing sites, dashboards, SaaS products and CMS‑driven platforms — fast, responsive, and SEO‑ready out of the box.',
    tags: ['React', 'Next.js', 'Node.js'],
  },
  {
    order: 2,
    number: '/ 02',
    variant: 'lime',
    title: 'Mobile Apps — iOS & Android',
    description: 'Native and cross‑platform mobile builds with React Native and Expo. Store submission, analytics and updates handled.',
    tags: ['React Native', 'Expo', 'Express'],
  },
  {
    order: 3,
    number: '/ 03',
    variant: 'default',
    title: 'Desktop Software',
    description: 'Windows, macOS and Linux apps built with Electron. Auto‑update, code‑signed installers, ready to ship.',
    tags: ['Electron.js', 'Node.js'],
  },
  {
    order: 4,
    number: '/ 04',
    variant: 'mint',
    title: 'E‑commerce Stores',
    description: 'Shopify, WooCommerce and custom storefronts with payments, inventory, shipping and full analytics integrated.',
    tags: ['Next.js', 'Node.js', 'MongoDB'],
  },
  {
    order: 5,
    number: '/ 05',
    variant: 'default',
    title: 'Custom Software & SaaS',
    description: 'Bespoke internal tools, automation, ERPs and SaaS products built around your exact workflow — not the other way round.',
    tags: ['Node.js', 'Express.js', 'MongoDB'],
  },
  {
    order: 6,
    number: '/ 06',
    variant: 'dark',
    title: 'Hosting, Deploy & DevOps',
    description: 'AWS, Vercel, DigitalOcean — CI/CD pipelines, domain & SSL setup, monitoring and ongoing maintenance handled for you.',
    tags: ['AWS', 'Vercel', 'Docker'],
  },
];

const stackItems = [
  { order: 1,  name: 'React.js' },
  { order: 2,  name: 'Next.js' },
  { order: 3,  name: 'Node.js' },
  { order: 4,  name: 'Express.js' },
  { order: 5,  name: 'MongoDB' },
  { order: 6,  name: 'Electron.js' },
  { order: 7,  name: 'React Native' },
  { order: 8,  name: 'Expo' },
  { order: 9,  name: 'EJS' },
  { order: 10, name: 'HTML/CSS/JS' },
  { order: 11, name: 'JavaScript' },
  { order: 12, name: 'iOS / Android' },
];

const processSteps = [
  {
    order: 1,
    step: 'Step 01',
    pill: 'Discovery',
    variant: 'feat-1',
    title: 'Listen, scope & estimate.',
    description: 'We start with a free discovery call to understand your goals, audience and constraints. You walk away with a fixed scope, timeline and quote — no obligation.',
  },
  {
    order: 2,
    step: 'Step 02',
    pill: 'Design',
    variant: 'feat-2',
    title: 'Design & prototype fast.',
    description: 'Wireframes, brand direction and high‑fidelity prototypes you can click through in Figma. Two rounds of revisions baked in. We sign off only when you do.',
  },
  {
    order: 3,
    step: 'Step 03',
    pill: 'Build',
    variant: 'feat-3',
    title: 'Engineer with care.',
    description: 'Modern, clean code in a private repo with daily commits. Live preview links update automatically — review progress whenever, on any device.',
  },
  {
    order: 4,
    step: 'Step 04',
    pill: 'Ship',
    variant: 'feat-4',
    title: 'Deploy & maintain.',
    description: 'Hosting setup, domain config, SSL, analytics, and a 30‑day post‑launch warranty. Monthly care plans available so you never worry about updates.',
  },
];

const projects = [
  {
    order: 1,
    title: 'Prod.io — SaaS Dashboard',
    meta: 'Web App · React + Node',
    mockType: 'mock-1',
    link: '#',
  },
  {
    order: 2,
    title: 'FinFlow — Mobile Banking',
    meta: 'iOS / Android · React Native',
    mockType: 'mock-2',
    link: '#',
  },
  {
    order: 3,
    title: 'StudioOS — Desktop App',
    meta: 'macOS / Windows · Electron',
    mockType: 'mock-3',
    link: '#',
  },
  {
    order: 4,
    title: 'North & Co. — E‑commerce',
    meta: 'Next.js · Custom Theme',
    mockType: 'mock-4',
    link: '#',
  },
];

const stats = [
  { order: 1, num: '120+', label: 'Projects Shipped' },
  { order: 2, num: '85+',  label: 'Happy Clients' },
  { order: 3, num: '12+',  label: 'Countries Served' },
  { order: 4, num: '10+',  label: 'Years Building' },
];

const testimonials = [
  {
    order: 1,
    variant: 'default',
    stars: 5,
    quote: 'The team turned a vague brief into a polished iOS app in eight weeks. Communication was constant, code quality is excellent, and the price was genuinely fair.',
    name: 'Sara Menon',
    role: 'Founder, Lumen Health',
    initials: 'SM',
  },
  {
    order: 2,
    variant: 'feat',
    stars: 5,
    quote: "Hands down the best dev partner we've worked with in five years of running this company. Shipped a custom inventory platform that runs our entire operation now.",
    name: 'Arjun Reddy',
    role: 'CEO, NorthBay Logistics',
    initials: 'AR',
  },
  {
    order: 3,
    variant: 'default',
    stars: 5,
    quote: 'Our store traffic tripled within three months of the redesign and Shopify rebuild. Honest scoping, no upselling, and real ongoing support after launch.',
    name: 'Jenna Kapoor',
    role: 'Director, Maison & Co.',
    initials: 'JK',
  },
];

const pricingTiers = [
  {
    order: 1,
    isPopular: false,
    tier: 'Tier 01 — Launchpad',
    name: 'Starter Web',
    description: 'For early‑stage founders and small businesses needing a sharp web presence, fast.',
    price: '$899',
    pricePrefix: 'from',
    priceMeta: '2–3 week delivery',
    features: [
      'Up to 5 page responsive site',
      'Custom design + brand polish',
      'CMS so you can edit content',
      'Hosting + domain setup',
      '30 days post‑launch support',
    ],
    ctaText: 'Start Project →',
  },
  {
    order: 2,
    isPopular: true,
    tier: 'Tier 02 — Studio',
    name: 'Web App / Mobile',
    description: 'For startups and growing brands shipping a real product — web, iOS or Android.',
    price: '$3,499',
    pricePrefix: 'from',
    priceMeta: '4–8 week delivery',
    features: [
      'Custom UI / UX + prototype',
      'Full‑stack app development',
      'Auth, payments, dashboards',
      'Store submission (iOS / Android)',
      '3 months priority support',
    ],
    ctaText: 'Start Project →',
  },
  {
    order: 3,
    isPopular: false,
    tier: 'Tier 03 — Bespoke',
    name: 'Custom Software',
    description: 'For complex SaaS, ERPs, e‑commerce platforms and multi‑surface software systems.',
    price: "let's talk",
    pricePrefix: '',
    priceMeta: 'scoped & quoted',
    features: [
      'Full discovery + technical audit',
      'Web + mobile + desktop combo',
      'DevOps, scaling, integrations',
      'Dedicated team + roadmap',
      'Ongoing care plan included',
    ],
    ctaText: 'Schedule a Call →',
  },
];

// siteSettings is a single document — use setDoc with fixed ID
async function seedSettings() {
  await setDoc(doc(db, 'siteSettings', 'main'), {
    heroTitle: 'We Build Web, Mobile & Software That Ships.',
    heroSubtitle: 'Full-stack development studio crafting websites, web apps, mobile apps for iOS & Android, desktop software, and e‑commerce platforms — engineered, designed, and deployed at rates that fit your budget.',
    email: 'hello@buildlab.dev',
    phone: '+91 00000 00000',
    location: 'Kerala, India · Working Worldwide',
    handle: '@buildlab.dev',
    footerDesc: 'A full‑stack development studio building websites, apps and software at rates that make sense.',
    copyright: '© 2026 BUILDLAB. All rights reserved.',
  });
  console.log('✅  siteSettings — 1 doc written');
}

// ── Run ───────────────────────────────────────────────────────────────────────
console.log('\n🚀  Seeding Firestore...\n');

try {
  await seedCollection('services',     services);
  await seedCollection('stackItems',   stackItems);
  await seedCollection('processSteps', processSteps);
  await seedCollection('projects',     projects);
  await seedCollection('stats',        stats);
  await seedCollection('testimonials', testimonials);
  await seedCollection('pricingTiers', pricingTiers);
  await seedSettings();

  console.log('\n🎉  All data seeded successfully!\n');
  console.log('Collections created in Firestore:');
  console.log('  • services       (6 docs)');
  console.log('  • stackItems     (12 docs)');
  console.log('  • processSteps   (4 docs)');
  console.log('  • projects       (4 docs)');
  console.log('  • stats          (4 docs)');
  console.log('  • testimonials   (3 docs)');
  console.log('  • pricingTiers   (3 docs)');
  console.log('  • siteSettings   (1 doc)');
  console.log('  • contacts       (auto-created when first form is submitted)\n');
} catch (err) {
  console.error('❌  Seed failed:', err.message);
  process.exit(1);
}
