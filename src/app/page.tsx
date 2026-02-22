'use client';

import { useState } from 'react';

interface FieldConfig {
  label: string;
  maxLength: number;
  placeholder: string;
  tip: string;
  multiline?: boolean;
}

const APPLE_FIELDS: FieldConfig[] = [
  { label: 'App Name', maxLength: 30, placeholder: 'Shinobi Japanese', tip: 'Include primary keyword. Most impactful ASO element.' },
  { label: 'Subtitle', maxLength: 30, placeholder: 'Learn Japanese with Stories', tip: 'Second most important. Use complementary keywords.' },
  { label: 'Keywords', maxLength: 100, placeholder: 'japanese,learn,kanji,hiragana,katakana,jlpt,stories', tip: 'Comma-separated, no spaces after commas. Don\'t repeat words from title/subtitle.' },
  { label: 'Promotional Text', maxLength: 170, placeholder: 'New stories every week!', tip: 'Not indexed for search. Use for promotions and updates.' },
  { label: 'Description', maxLength: 4000, placeholder: 'Describe your app...', tip: 'Not indexed on iOS! Focus on conversion, not keywords.', multiline: true },
  { label: 'What\'s New', maxLength: 4000, placeholder: 'Bug fixes and improvements...', tip: 'Keep it short and user-friendly. Highlight new features.', multiline: true },
];

const GOOGLE_FIELDS: FieldConfig[] = [
  { label: 'App Title', maxLength: 30, placeholder: 'Shinobi Japanese', tip: 'Most important ranking factor. Include main keyword.' },
  { label: 'Short Description', maxLength: 80, placeholder: 'Learn Japanese through immersive stories', tip: 'Indexed for search. Include secondary keywords naturally.' },
  { label: 'Full Description', maxLength: 4000, placeholder: 'Describe your app...', tip: 'Indexed for search! Repeat keywords 3-5 times naturally. First 3 lines most important.', multiline: true },
];

function CharCounter({ current, max }: { current: number; max: number }) {
  const pct = (current / max) * 100;
  const color = pct > 95 ? '#ef4444' : pct > 80 ? '#f59e0b' : '#22c55e';
  return (
    <span style={{ color, fontSize: 12, fontWeight: 600 }}>
      {current}/{max}
    </span>
  );
}

function ScoreBar({ score, label }: { score: number; label: string }) {
  const color = score >= 80 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
        <span>{label}</span>
        <span style={{ color, fontWeight: 600 }}>{score}%</span>
      </div>
      <div style={{ background: '#1a1a2e', borderRadius: 4, height: 6 }}>
        <div style={{ background: color, borderRadius: 4, height: 6, width: `${score}%`, transition: 'width 0.3s' }} />
      </div>
    </div>
  );
}

function calculateScore(values: Record<string, string>, fields: FieldConfig[]): { total: number; details: { label: string; score: number }[] } {
  const details = fields.map(field => {
    const val = values[field.label] || '';
    let score = 0;
    
    // Length utilization (0-40 points)
    const utilization = val.length / field.maxLength;
    if (utilization > 0.7) score += 40;
    else if (utilization > 0.5) score += 30;
    else if (utilization > 0.2) score += 20;
    else if (utilization > 0) score += 10;
    
    // Not empty (0-30 points)
    if (val.length > 0) score += 30;
    
    // Reasonable length (0-30 points)
    if (val.length > 0 && val.length <= field.maxLength) score += 30;
    if (val.length > field.maxLength) score -= 20;
    
    return { label: field.label, score: Math.min(100, Math.max(0, score)) };
  });
  
  const total = Math.round(details.reduce((sum, d) => sum + d.score, 0) / details.length);
  return { total, details };
}

export default function Home() {
  const [store, setStore] = useState<'apple' | 'google'>('apple');
  const [values, setValues] = useState<Record<string, string>>({});
  
  const fields = store === 'apple' ? APPLE_FIELDS : GOOGLE_FIELDS;
  const { total, details } = calculateScore(values, fields);
  
  const updateField = (label: string, value: string) => {
    setValues(prev => ({ ...prev, [label]: value }));
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
        📱 ASO Listing Optimizer
      </h1>
      <p style={{ color: '#888', marginBottom: 32 }}>
        Optimize your App Store & Play Store listings for maximum visibility
      </p>
      
      {/* Store Toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
        {(['apple', 'google'] as const).map(s => (
          <button
            key={s}
            onClick={() => { setStore(s); setValues({}); }}
            style={{
              padding: '10px 24px',
              borderRadius: 8,
              border: 'none',
              background: store === s ? '#3b82f6' : '#1a1a2e',
              color: '#fff',
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            {s === 'apple' ? '🍎 App Store' : '🤖 Play Store'}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 32 }}>
        {/* Fields */}
        <div>
          {fields.map(field => (
            <div key={field.label} style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ fontSize: 14, fontWeight: 600 }}>{field.label}</label>
                <CharCounter current={(values[field.label] || '').length} max={field.maxLength} />
              </div>
              {field.multiline ? (
                <textarea
                  value={values[field.label] || ''}
                  onChange={e => updateField(field.label, e.target.value)}
                  placeholder={field.placeholder}
                  rows={5}
                  style={{
                    width: '100%',
                    padding: 12,
                    borderRadius: 8,
                    border: '1px solid #333',
                    background: '#111',
                    color: '#ededed',
                    fontSize: 14,
                    resize: 'vertical',
                    boxSizing: 'border-box',
                  }}
                />
              ) : (
                <input
                  value={values[field.label] || ''}
                  onChange={e => updateField(field.label, e.target.value)}
                  placeholder={field.placeholder}
                  maxLength={field.maxLength + 10}
                  style={{
                    width: '100%',
                    padding: 12,
                    borderRadius: 8,
                    border: `1px solid ${(values[field.label] || '').length > field.maxLength ? '#ef4444' : '#333'}`,
                    background: '#111',
                    color: '#ededed',
                    fontSize: 14,
                    boxSizing: 'border-box',
                  }}
                />
              )}
              <p style={{ fontSize: 12, color: '#666', marginTop: 4 }}>💡 {field.tip}</p>
            </div>
          ))}
        </div>

        {/* Score Panel */}
        <div style={{ position: 'sticky', top: 20, alignSelf: 'start' }}>
          <div style={{ background: '#111', borderRadius: 12, padding: 24, border: '1px solid #222' }}>
            <h3 style={{ fontSize: 16, marginBottom: 16, marginTop: 0 }}>ASO Score</h3>
            
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{
                width: 100, height: 100, borderRadius: '50%',
                border: `4px solid ${total >= 80 ? '#22c55e' : total >= 50 ? '#f59e0b' : '#ef4444'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto', fontSize: 32, fontWeight: 700,
                color: total >= 80 ? '#22c55e' : total >= 50 ? '#f59e0b' : '#ef4444',
              }}>
                {total}
              </div>
            </div>

            {details.map(d => (
              <ScoreBar key={d.label} score={d.score} label={d.label} />
            ))}
          </div>

          <div style={{ background: '#111', borderRadius: 12, padding: 24, border: '1px solid #222', marginTop: 16 }}>
            <h3 style={{ fontSize: 16, marginBottom: 12, marginTop: 0 }}>
              {store === 'apple' ? '🍎' : '🤖'} Tips
            </h3>
            <ul style={{ fontSize: 13, color: '#aaa', paddingLeft: 20, lineHeight: 1.8 }}>
              {store === 'apple' ? (
                <>
                  <li>Title + Subtitle are the only indexed fields</li>
                  <li>Description is NOT indexed on iOS</li>
                  <li>Keywords: no spaces, no duplicates from title</li>
                  <li>Promotional Text can be updated without review</li>
                  <li>Use all 100 chars for keywords</li>
                </>
              ) : (
                <>
                  <li>Full Description IS indexed on Google Play</li>
                  <li>Repeat main keyword 3-5 times naturally</li>
                  <li>First 3 lines appear above "Read More"</li>
                  <li>Short Description is highly weighted</li>
                  <li>Use all 80 chars for Short Description</li>
                </>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
