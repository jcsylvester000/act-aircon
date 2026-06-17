import React from 'react';

// Drop real sample media here when ACT provides it (hosted image/video URLs).
// Leave blank to show the styled placeholder frame.
const MEDIA = {
  basic: { image: '', video: '' },
  deep: { image: '', video: '' },
};

type Col = {
  key: 'basic' | 'deep';
  emoji: string;
  title: string;
  tagline: string;
  accent: string;
  includes: string[];
  bestFor: string;
  time: string;
  price: string;
};

const COLS: Col[] = [
  {
    key: 'basic',
    emoji: '🧹',
    title: 'Basic Cleaning',
    tagline: 'Surface clean — the unit stays mounted',
    accent: 'var(--polar)',
    includes: ['Filter wash & coil brushing', 'Drain pan & line check', 'Blower wipe-down', 'Airflow & cooling check', 'Service certificate'],
    bestFor: 'Routine upkeep every 3–4 months for units in regular use.',
    time: '45–60 min / unit',
    price: 'from ₱1,200 / unit',
  },
  {
    key: 'deep',
    emoji: '💧',
    title: 'Pull-down / Deep Clean',
    tagline: 'Components pulled down and chemically washed',
    accent: 'var(--ember)',
    includes: ['Pull-down of unit components', 'Chemical wash of coil & blower', 'Mold & bacteria removal', 'Drain line flush & sanitize', 'Detailed efficiency report'],
    bestFor: 'Heavy buildup, weak cooling, foul odor, or the first clean of a long-neglected unit — ideally every 6 months.',
    time: '90–120 min / unit',
    price: 'from ₱2,000 / unit',
  },
];

const MediaFrame: React.FC<{ col: Col }> = ({ col }) => {
  const m = MEDIA[col.key];
  if (m.video) {
    return <video src={m.video} controls style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 12, background: '#000' }} />;
  }
  if (m.image) {
    return <img src={m.image} alt={`${col.title} sample`} style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: 12 }} />;
  }
  return (
    <div style={{ width: '100%', aspectRatio: '16 / 9', borderRadius: 12, background: `linear-gradient(135deg, ${col.accent}22, ${col.accent}0D)`, border: `1.5px dashed ${col.accent}55`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, color: col.accent }}>
      <span style={{ fontSize: 40 }}>{col.emoji}</span>
      <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.8 }}>Sample photo / video coming soon</span>
    </div>
  );
};

const ServiceComparison: React.FC = () => {
  return (
    <section id="compare" style={{ background: 'var(--cloud)', padding: '60px 24px' }}>
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', color: 'var(--slate)', fontFamily: 'var(--font-mono)', marginBottom: 8 }}>Know the difference</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 800, color: 'var(--midnight)', margin: 0 }}>Basic Cleaning vs Pull-down / Deep Clean</h2>
          <p style={{ fontSize: 15, color: 'var(--slate)', maxWidth: 560, margin: '12px auto 0', lineHeight: 1.6 }}>Both keep your aircon healthy — the difference is how deep we go. Here is what to expect from each.</p>
        </div>

        <div className="compare-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
          {COLS.map(col => (
            <div key={col.key} style={{ background: 'white', borderRadius: 18, border: '1px solid var(--mist)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: 14 }}><MediaFrame col={col} /></div>
              <div style={{ padding: '4px 20px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={{ display: 'inline-block', background: `${col.accent}1A`, color: col.accent, fontSize: 12, fontWeight: 800, padding: '3px 10px', borderRadius: 99, marginBottom: 8 }}>{col.emoji} {col.title}</div>
                  <div style={{ fontSize: 14, color: 'var(--ink)', fontWeight: 600 }}>{col.tagline}</div>
                </div>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 7 }}>
                  {col.includes.map(i => (
                    <li key={i} style={{ display: 'flex', gap: 8, fontSize: 13.5, color: 'var(--ink)' }}>
                      <span style={{ color: col.accent, fontWeight: 800 }}>✓</span><span>{i}</span>
                    </li>
                  ))}
                </ul>
                <div style={{ borderTop: '1px solid var(--mist)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ fontSize: 12.5, color: 'var(--slate)' }}><strong style={{ color: 'var(--ink)' }}>Best for:</strong> {col.bestFor}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                    <span style={{ fontSize: 12.5, color: 'var(--slate)' }}>⏱ {col.time}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 800, color: col.accent }}>{col.price}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServiceComparison;
