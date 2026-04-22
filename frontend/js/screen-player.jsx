// Player screen — now playing hero.

function PlayerScreen({ paper, playing, onTogglePlay, speed, onSpeedChange,
  onNextSection, onPrevSection, onJumpSection, onNextPaper,
  hasNextPaper, onBack, onOpenQueue, onOpenPaper }) {
  const section = paper.sections[paper.sectionIdx] || paper.sections[paper.sections.length - 1];

  const totalElapsed = paperListened(paper);
  const totalDuration = paperTotal(paper);

  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      background: palette.bg, color: palette.text,
      fontFamily: 'Inter Tight, -apple-system, system-ui, sans-serif',
      position: 'relative',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: 'calc(env(safe-area-inset-top, 0px) + 22px) 18px 12px',
      }}>
        <button onClick={onBack} style={iconBtn}>
          <Icon.Chevron dir="down" size={22} stroke={palette.text} weight={2.2} />
        </button>
        <div style={{ textAlign: 'center', lineHeight: 1.15 }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 9.5, color: palette.textDim,
            letterSpacing: 1.5, textTransform: 'uppercase',
          }}>Now Playing</div>
          <div style={{
            fontSize: 13, color: palette.textMuted, marginTop: 2,
            fontWeight: 500, letterSpacing: -0.1,
          }}>{paper.id}</div>
        </div>
        <button onClick={onOpenQueue} style={iconBtn}>
          <Icon.Queue size={20} stroke={palette.text} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 22px calc(120px + env(safe-area-inset-bottom, 0px))' }}>
        <div style={{
          display: 'flex', justifyContent: 'center',
          marginTop: 8, marginBottom: 22,
        }}>
          <div style={{
            width: 232, height: 302,
            borderRadius: 8, overflow: 'hidden',
            background: '#e8e6e0',
            boxShadow: '0 24px 48px rgba(0,0,0,0.55), 0 4px 12px rgba(0,0,0,0.3), 0 0 0 0.5px rgba(255,255,255,0.08)',
            transition: 'transform 0.3s ease',
            transform: playing ? 'scale(1)' : 'scale(0.95)',
          }}>
            <img src={paper.cover} alt="" style={{
              width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center',
            }}/>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 4 }}>
          <div style={{
            fontSize: 19, fontWeight: 600, lineHeight: 1.22,
            letterSpacing: -0.5, marginBottom: 6,
            padding: '0 8px', cursor: onOpenPaper ? 'pointer' : 'default',
          }}
          onClick={() => onOpenPaper && onOpenPaper(paper.id)}
          >
            {paper.title}
          </div>
          <div style={{
            fontSize: 13, color: palette.textMuted,
            marginBottom: 2,
          }}>
            {paper.authors.slice(0, 3).join(', ')}{paper.authors.length > 3 ? ' · +' + (paper.authors.length - 3) : ''}
          </div>
        </div>

        <div style={{
          textAlign: 'center', marginTop: 20, marginBottom: 8,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 10, letterSpacing: 2, textTransform: 'uppercase',
          color: palette.accent,
        }}>
          {section.short} · {section.label}
        </div>

        <SegmentedProgress paper={paper} onJumpSection={onJumpSection} />

        <div style={{
          display: 'flex', justifyContent: 'space-between',
          marginTop: 10,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 11, color: palette.textMuted, letterSpacing: 0.3,
        }}>
          <span>{fmtTime(totalElapsed)}</span>
          <span style={{ color: palette.textDim }}>−{fmtTime(totalDuration - totalElapsed)}</span>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 22, padding: '0 4px',
        }}>
          <button onClick={onPrevSection} style={transportBtn}>
            <Icon.SkipBack size={30} stroke={palette.text} />
          </button>
          <button onClick={onTogglePlay} style={{
            ...transportBtn,
            width: 76, height: 76, borderRadius: 999,
            background: palette.text, color: palette.bg,
          }}>
            {playing ?
              <Icon.Pause size={30} fill={palette.bg} /> :
              <Icon.Play size={30} fill={palette.bg} />
            }
          </button>
          <button onClick={onNextSection} style={transportBtn}>
            <Icon.SkipFwd size={30} stroke={palette.text} />
          </button>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 22, padding: '0 6px',
        }}>
          <SpeedControl speed={speed} onChange={onSpeedChange} />

          <button onClick={onNextPaper} style={{
            background: 'none', cursor: hasNextPaper ? 'pointer' : 'default',
            border: `1px solid ${palette.line}`,
            borderRadius: 999,
            padding: '8px 14px',
            display: 'flex', alignItems: 'center', gap: 6,
            color: hasNextPaper ? palette.text : palette.textDim,
            fontFamily: 'Inter Tight, sans-serif',
            fontSize: 12, fontWeight: 600, letterSpacing: -0.1,
            opacity: hasNextPaper ? 1 : 0.45,
          }} title="Next paper" disabled={!hasNextPaper}>
            <Icon.NextPaper size={14} stroke={hasNextPaper ? palette.text : palette.textDim} />
            Next paper
          </button>
        </div>

        <div style={{ marginTop: 34 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            marginBottom: 10, padding: '0 2px',
          }}>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, color: palette.textDim,
              letterSpacing: 1.4, textTransform: 'uppercase',
            }}>
              Chapters
            </div>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, color: palette.textDim,
              letterSpacing: 0.3,
            }}>
              {paper.sections.length} sections · {fmtMin(totalDuration)}
            </div>
          </div>

          {paper.sections.map((sec, i) => (
            <ChapterRow
              key={sec.id}
              section={sec}
              status={sectionStatus(paper, i)}
              onTap={() => onJumpSection(i)}
              progressSec={i === paper.sectionIdx ? paper.progressSec : 0}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const iconBtn = {
  background: 'none', border: 'none', cursor: 'pointer',
  padding: 8, color: 'inherit',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

const transportBtn = {
  background: 'none', border: 'none', cursor: 'pointer',
  width: 64, height: 64,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: 'inherit',
};

function SegmentedProgress({ paper, onJumpSection }) {
  return (
    <div style={{
      display: 'flex', gap: 3, height: 5, width: '100%',
    }}>
      {paper.sections.map((s, i) => {
        const st = sectionStatus(paper, i);
        const segPct = st === 'current' ? (paper.progressSec / s.duration) * 100
                     : st === 'heard' ? 100 : 0;
        const bg = st === 'heard' ? palette.heard
                 : st === 'current' ? 'rgba(217,124,79,0.22)'
                 : palette.line;
        const fg = st === 'current' ? palette.accent : 'transparent';
        return (
          <div key={s.id}
            onClick={() => onJumpSection(i)}
            style={{
              flex: s.duration, height: '100%',
              background: bg, borderRadius: 2,
              overflow: 'hidden', cursor: 'pointer',
              position: 'relative',
            }}
          >
            <div style={{
              position: 'absolute', inset: 0,
              width: `${segPct}%`, background: fg, borderRadius: 2,
            }}/>
          </div>
        );
      })}
    </div>
  );
}

function SpeedControl({ speed, onChange }) {
  const speeds = [1, 1.2, 1.5, 2];
  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => {
        const i = speeds.indexOf(speed);
        onChange(speeds[(i + 1) % speeds.length]);
      }} style={{
        background: 'none', cursor: 'pointer',
        border: `1px solid ${palette.line}`,
        borderRadius: 999,
        padding: '8px 14px',
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 12, fontWeight: 600, color: palette.text,
        letterSpacing: 0.2,
      }}>{speed.toFixed(speed === Math.floor(speed) ? 0 : 1)}×</button>
    </div>
  );
}

function ChapterRow({ section, status, onTap, progressSec }) {
  const heard = status === 'heard';
  const current = status === 'current';
  const color = heard ? palette.textMuted : current ? palette.accent : palette.text;

  return (
    <div onClick={onTap} style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 2px',
      borderBottom: `1px solid ${palette.line}`,
      cursor: 'pointer',
    }}>
      <div style={{
        width: 18, flexShrink: 0, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
      }}>
        {heard && <Icon.Check size={14} stroke={palette.textMuted} weight={2.4} />}
        {current && (
          <div style={{
            width: 8, height: 8, borderRadius: 999,
            background: palette.accent,
            boxShadow: `0 0 0 4px rgba(217,124,79,0.18)`,
          }}/>
        )}
        {status === 'upcoming' && (
          <div style={{
            width: 6, height: 6, borderRadius: 999,
            border: `1.5px solid ${palette.textDim}`,
          }}/>
        )}
      </div>

      <div style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 11, color: current ? palette.accent : palette.textDim,
        letterSpacing: 0.5, width: 22,
      }}>
        {section.short}
      </div>

      <div style={{
        flex: 1, fontSize: 15, fontWeight: current ? 600 : 500,
        letterSpacing: -0.2, color,
      }}>
        {section.label}
      </div>

      <div style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: 11, color: palette.textMuted, letterSpacing: 0.3,
      }}>
        {current
          ? `${fmtTime(progressSec)} / ${fmtTime(section.duration)}`
          : fmtTime(section.duration)}
      </div>
    </div>
  );
}

Object.assign(window, { PlayerScreen });
