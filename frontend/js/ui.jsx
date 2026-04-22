// Shared UI primitives: palette, icons, format helpers.

const palette = {
  bg: '#0A0A0A',
  bgCard: '#141414',
  bgRaised: '#1A1A1A',
  line: 'rgba(255,255,255,0.08)',
  lineStrong: 'rgba(255,255,255,0.14)',
  text: '#F5F2ED',
  textMuted: 'rgba(245,242,237,0.58)',
  textDim: 'rgba(245,242,237,0.38)',
  accent: '#D97C4F',
  accentDim: 'rgba(217,124,79,0.18)',
  heard: 'rgba(245,242,237,0.45)',
};

function fmtTime(s) {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

function fmtMin(s) {
  const m = Math.round(s / 60);
  return `${m} min`;
}

function paperTotal(p) {
  return p.sections.reduce((a, s) => a + s.duration, 0);
}

function paperListened(p) {
  let t = 0;
  for (let i = 0; i < p.sectionIdx && i < p.sections.length; i++) t += p.sections[i].duration;
  if (p.sectionIdx < p.sections.length) t += p.progressSec;
  return t;
}

function sectionStatus(p, i) {
  if (i < p.sectionIdx) return 'heard';
  if (i === p.sectionIdx) return 'current';
  return 'upcoming';
}

const Icon = {
  Play: ({ size = 24, fill = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill}>
      <path d="M7 4.5v15c0 .8.9 1.3 1.6.9l12.3-7.5c.6-.4.6-1.3 0-1.7L8.6 3.6c-.7-.4-1.6.1-1.6.9z"/>
    </svg>
  ),
  Pause: ({ size = 24, fill = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill}>
      <rect x="6" y="4" width="4.5" height="16" rx="1.2"/>
      <rect x="13.5" y="4" width="4.5" height="16" rx="1.2"/>
    </svg>
  ),
  SkipFwd: ({ size = 24, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="5 4 15 12 5 20" fill={stroke} stroke="none"/>
      <line x1="19" y1="5" x2="19" y2="19"/>
    </svg>
  ),
  SkipBack: ({ size = 24, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="19 4 9 12 19 20" fill={stroke} stroke="none"/>
      <line x1="5" y1="5" x2="5" y2="19"/>
    </svg>
  ),
  NextPaper: ({ size = 22, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5l8 7-8 7"/>
      <path d="M14 5l8 7-8 7"/>
    </svg>
  ),
  Plus: ({ size = 22, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19"/>
      <line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  Close: ({ size = 22, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round">
      <line x1="6" y1="6" x2="18" y2="18"/>
      <line x1="18" y1="6" x2="6" y2="18"/>
    </svg>
  ),
  Chevron: ({ dir = 'right', size = 18, stroke = 'currentColor', weight = 2 }) => {
    const rot = { right: 0, left: 180, up: -90, down: 90 }[dir];
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" style={{ transform: `rotate(${rot}deg)` }}>
        <polyline points="9 6 15 12 9 18"/>
      </svg>
    );
  },
  Check: ({ size = 14, stroke = 'currentColor', weight = 2.4 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="5 12 10 17 19 7"/>
    </svg>
  ),
  Back: ({ size = 22, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 6 9 12 15 18"/>
    </svg>
  ),
  Queue: ({ size = 22, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="7" x2="15" y2="7"/>
      <line x1="3" y1="12" x2="15" y2="12"/>
      <line x1="3" y1="17" x2="11" y2="17"/>
      <polyline points="17 14 21 17 17 20" fill="none"/>
    </svg>
  ),
  Drag: ({ size = 18, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={stroke}>
      <circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/>
      <circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>
      <circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/>
    </svg>
  ),
  Dots: ({ size = 20, stroke = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={stroke}>
      <circle cx="5" cy="12" r="1.8"/>
      <circle cx="12" cy="12" r="1.8"/>
      <circle cx="19" cy="12" r="1.8"/>
    </svg>
  ),
};

function SourceTag({ source }) {
  const map = {
    twitter: { label: 'X', color: '#8AA2C4' },
    hf: { label: 'HF', color: '#E3A857' },
    alphaxiv: { label: 'αX', color: '#B898E8' },
  };
  const m = map[source] || { label: '?', color: '#888' };
  return (
    <span style={{
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 9.5, fontWeight: 600,
      color: m.color, letterSpacing: 0.4,
      padding: '2px 5px',
      border: `1px solid ${m.color}44`,
      borderRadius: 3,
      lineHeight: 1,
      textTransform: 'uppercase',
    }}>{m.label}</span>
  );
}

Object.assign(window, {
  palette, fmtTime, fmtMin, paperTotal, paperListened, sectionStatus,
  Icon, SourceTag,
});
