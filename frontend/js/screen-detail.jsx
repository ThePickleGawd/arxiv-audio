// Paper detail screen — abstract + section preview + jump into a section.

function DetailScreen({ paper, onBack, onPlayFromSection, onAddToQueue, inQueue = true }) {
  const total = paperTotal(paper);
  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      background: palette.bg, color: palette.text,
      fontFamily: 'Inter Tight, -apple-system, system-ui, sans-serif',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: 'calc(env(safe-area-inset-top, 0px) + 22px) 14px 6px',
      }}>
        <button onClick={onBack} style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: 8,
          display: 'flex', alignItems: 'center', color: palette.text,
        }}>
          <Icon.Back size={22} stroke={palette.text} />
        </button>
        <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 11, color: palette.textMuted, letterSpacing: 0.2,
        }}>{paper.id}</div>
        <button style={{
          background: 'none', border: 'none', cursor: 'pointer', padding: 8,
          color: palette.text,
        }}>
          <Icon.Dots size={20} stroke={palette.text} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 22px calc(28px + env(safe-area-inset-bottom, 0px))' }}>
        <div style={{ marginTop: 6 }}>
          <div style={{
            display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12,
          }}>
            <span style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, color: palette.textDim, letterSpacing: 1.2,
              textTransform: 'uppercase',
            }}>
              {paper.tag} · {paper.posted}
            </span>
            <SourceTag source={paper.source} />
          </div>
          <div style={{
            fontSize: 24, fontWeight: 600, lineHeight: 1.18,
            letterSpacing: -0.8, marginBottom: 10,
          }}>{paper.title}</div>
          <div style={{
            fontSize: 14, color: palette.textMuted, lineHeight: 1.4,
          }}>
            {paper.authors.join(', ')}
          </div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 11, color: palette.textDim, letterSpacing: 0.2,
            marginTop: 4,
          }}>{paper.affiliation}</div>
        </div>

        <div style={{
          marginTop: 22, display: 'flex', gap: 14, alignItems: 'center',
          padding: '14px', background: palette.bgCard,
          border: `1px solid ${palette.line}`,
          borderRadius: 12,
        }}>
          <div style={{
            width: 56, height: 72, flexShrink: 0, borderRadius: 4,
            overflow: 'hidden', background: '#e8e6e0',
          }}>
            <img src={paper.cover} alt="" style={{
              width: '100%', height: '100%', objectFit: 'cover',
              objectPosition: 'top center',
            }}/>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, color: palette.textDim, letterSpacing: 1.2,
              textTransform: 'uppercase', marginBottom: 4,
            }}>Audio summary</div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>
              {paper.sections.length} sections · {fmtMin(total)}
            </div>
          </div>
          <button onClick={() => onPlayFromSection(0)} style={{
            width: 44, height: 44, borderRadius: 999,
            background: palette.text, color: palette.bg,
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon.Play size={18} fill={palette.bg} />
          </button>
        </div>

        <div style={{ marginTop: 28 }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10, color: palette.textDim,
            letterSpacing: 1.4, textTransform: 'uppercase',
            marginBottom: 10,
          }}>Abstract</div>
          <div style={{
            fontSize: 14.5, color: palette.text, lineHeight: 1.55,
            letterSpacing: -0.1,
          }}>
            We investigate whether large-scale reinforcement learning from human feedback
            on tool-use trajectories produces qualitatively different behavior than supervised
            fine-tuning. Across 14 tasks and three model families we find{' '}
            <span style={{ color: palette.accent, fontWeight: 500 }}>
              a consistent emergence of compositional tool use
            </span>{' '}
            at ~6× the training compute of the SFT baseline. We argue that this threshold
            is predictable from a simple scaling law on trajectory entropy.
          </div>
        </div>

        <div style={{ marginTop: 28 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            marginBottom: 10, padding: '0 2px',
          }}>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, color: palette.textDim,
              letterSpacing: 1.4, textTransform: 'uppercase',
            }}>Jump to section</div>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, color: palette.textDim, letterSpacing: 0.3,
            }}>tap to start</div>
          </div>

          {paper.sections.map((s, i) => (
            <div key={s.id}
              onClick={() => onPlayFromSection(i)}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 2px',
                borderBottom: `1px solid ${palette.line}`,
                cursor: 'pointer',
              }}>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11, color: palette.textDim, letterSpacing: 0.5,
                width: 22,
              }}>{s.short}</div>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: 15, fontWeight: 500, letterSpacing: -0.2,
                }}>{s.label}</div>
                <div style={{
                  fontSize: 12, color: palette.textMuted, marginTop: 2,
                  lineHeight: 1.35,
                }}>{SECTION_PREVIEWS[i]}</div>
              </div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 11, color: palette.textMuted,
              }}>{fmtTime(s.duration)}</div>
              <Icon.Play size={11} fill={palette.textMuted} />
            </div>
          ))}
        </div>

        {!inQueue && (
          <button onClick={onAddToQueue} style={{
            marginTop: 28, width: '100%', padding: '14px',
            background: palette.text, color: palette.bg,
            border: 'none', borderRadius: 999, cursor: 'pointer',
            fontSize: 15, fontWeight: 600, letterSpacing: -0.2,
          }}>
            Add to queue
          </button>
        )}
      </div>
    </div>
  );
}

const SECTION_PREVIEWS = [
  '1-minute TL;DR — thesis, result, why it matters',
  'Problem framing and the specific question this paper answers',
  'How this differs from prior SFT and tool-use RL work',
  'Training recipe: reward design, trajectory sampling, KL budget',
  'Scaling curves, ablations, failure modes on 14 tasks',
  'Takeaways and open questions for interpretability',
];

Object.assign(window, { DetailScreen });
