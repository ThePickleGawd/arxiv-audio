// Queue screen — continuous playlist + History tab.

function QueueScreen({ papers, currentId, onOpenPaper, onOpenPlayer, onAdd, onReorder, onPreviewSuggestion, onAddSuggestion, onRemove }) {
  const [tab, setTab] = React.useState('queue');
  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      background: palette.bg, color: palette.text,
      fontFamily: 'Inter Tight, -apple-system, system-ui, sans-serif',
    }}>
      <div style={{ padding: 'calc(env(safe-area-inset-top, 0px) + 24px) 22px 0' }}>
        <div style={{
          fontSize: 32, fontWeight: 600, letterSpacing: -1.1, lineHeight: 1,
          marginBottom: 18,
        }}>
          {tab === 'queue' ? 'Queue' : 'History'}
        </div>
        <div style={{
          display: 'flex', gap: 22, borderBottom: `1px solid ${palette.line}`,
        }}>
          {[
            { id: 'queue', label: 'Queue', meta: `${papers.length}` },
            { id: 'history', label: 'History', meta: `${HISTORY.reduce((a, d) => a + d.papers.length, 0)}` },
          ].map(t => (
            <button key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '10px 0 12px',
                color: tab === t.id ? palette.text : palette.textDim,
                fontSize: 14, fontWeight: 600, letterSpacing: -0.2,
                borderBottom: `2px solid ${tab === t.id ? palette.accent : 'transparent'}`,
                marginBottom: -1,
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
              {t.label}
              <span style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: 10, color: palette.textDim, fontWeight: 500,
              }}>{t.meta}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '0 22px calc(120px + env(safe-area-inset-bottom, 0px))' }}>
        {tab === 'queue' ? (
          <QueueTab
            papers={papers}
            currentId={currentId}
            onOpenPaper={onOpenPaper}
            onOpenPlayer={onOpenPlayer}
            onReorder={onReorder}
            onPreviewSuggestion={onPreviewSuggestion}
            onAddSuggestion={onAddSuggestion}
            onRemove={onRemove}
          />
        ) : (
          <HistoryTab onOpenPaper={onOpenPaper} />
        )}
      </div>

      {tab === 'queue' && (
        <div style={{
          position: 'absolute', bottom: 'calc(92px + env(safe-area-inset-bottom, 0px))', left: 0, right: 0,
          display: 'flex', justifyContent: 'center', pointerEvents: 'none',
          zIndex: 40,
        }}>
          <button onClick={onAdd} style={{
            pointerEvents: 'auto',
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '12px 22px', border: 'none', cursor: 'pointer',
            background: palette.text, color: palette.bg,
            borderRadius: 999,
            fontFamily: 'Inter Tight, sans-serif',
            fontSize: 15, fontWeight: 600, letterSpacing: -0.2,
            boxShadow: '0 8px 24px rgba(0,0,0,0.5), 0 2px 6px rgba(0,0,0,0.3)',
          }}>
            <Icon.Plus size={18} stroke={palette.bg} />
            Add paper
          </button>
        </div>
      )}
    </div>
  );
}

function QueueTab({ papers, currentId, onOpenPaper, onOpenPlayer, onReorder, onPreviewSuggestion, onAddSuggestion, onRemove }) {
  const currentIdx = papers.findIndex(p => p.id === currentId);
  const nowPlaying = papers[currentIdx];
  const upNext = papers.filter((_, i) => i !== currentIdx);

  return (
    <>
      {nowPlaying && (
        <div style={{ marginTop: 16 }}>
          <SectionLabel>Now Playing</SectionLabel>
          <PaperRow paper={nowPlaying} isCurrent={true} onTap={onOpenPlayer} />
        </div>
      )}

      <div style={{ marginTop: 18 }}>
        <SectionLabel right={<span style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 10, color: palette.textDim, letterSpacing: 0.3,
        }}>{upNext.length ? 'tap arrows to reorder' : 'queue is clear'}</span>}>
          Up Next · {upNext.length}
        </SectionLabel>
        {upNext.map(p => {
          const realIdx = papers.findIndex(x => x.id === p.id);
          return (
            <PaperRow
              key={p.id}
              paper={p}
              onTap={() => onOpenPaper(p.id)}
              onMoveUp={realIdx > 0 ? () => onReorder(realIdx, realIdx - 1) : null}
              onMoveDown={realIdx < papers.length - 1 ? () => onReorder(realIdx, realIdx + 1) : null}
              onRemove={() => onRemove(p.id)}
            />
          );
        })}
      </div>

      <div style={{ marginTop: 30 }}>
        <SectionLabel right={<span style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 10, color: palette.textDim, letterSpacing: 0.3,
        }}>updated 12m ago</span>}>
          Suggested
        </SectionLabel>
        {SUGGESTIONS.slice(0, 4).map(s => (
          <SuggestionRow key={s.id} s={s} onAdd={() => onAddSuggestion(s)} onTap={() => onPreviewSuggestion(s)} />
        ))}
      </div>
    </>
  );
}

function HistoryTab({ onOpenPaper }) {
  return (
    <div style={{ paddingTop: 18 }}>
      {HISTORY.map(day => (
        <div key={day.date} style={{ marginBottom: 26 }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10, color: palette.textDim,
            letterSpacing: 1.4, textTransform: 'uppercase',
            marginBottom: 10, padding: '0 2px',
            display: 'flex', justifyContent: 'space-between',
          }}>
            <span>{day.date}</span>
            <span>{day.papers.length} paper{day.papers.length === 1 ? '' : 's'}</span>
          </div>
          {day.papers.map(p => (
            <HistoryRow key={p.id} p={p} onTap={() => onOpenPaper(p)} />
          ))}
        </div>
      ))}
    </div>
  );
}

function SectionLabel({ children, right }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
      padding: '0 2px', marginBottom: 6,
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 10, color: palette.textDim,
      letterSpacing: 1.4, textTransform: 'uppercase',
    }}>
      <span>{children}</span>
      {right}
    </div>
  );
}

function PaperRow({ paper, isCurrent, onTap, onMoveUp, onMoveDown, onRemove }) {
  const listened = paperListened(paper);
  const total = paperTotal(paper);
  const pct = Math.min(100, (listened / total) * 100);
  const started = listened > 0;

  return (
    <div
      onClick={onTap}
      style={{
        display: 'flex', gap: 12, padding: '14px 0',
        borderBottom: `1px solid ${palette.line}`,
        cursor: 'pointer', alignItems: 'center',
      }}
    >
      <div style={{
        width: 60, height: 78, flexShrink: 0,
        borderRadius: 5, overflow: 'hidden',
        background: '#e8e6e0',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3), 0 0 0 0.5px rgba(255,255,255,0.08)',
        position: 'relative',
      }}>
        <img src={paper.cover} alt="" style={{
          width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center',
        }}/>
        {isCurrent && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{
              width: 22, height: 22, borderRadius: 999, background: palette.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon.Play size={10} fill="#fff" />
            </div>
          </div>
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3,
        }}>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10, color: palette.textDim, letterSpacing: 0.2,
          }}>{paper.id}</span>
          <SourceTag source={paper.source} />
        </div>

        <div style={{
          fontSize: 15, fontWeight: 600, lineHeight: 1.25,
          letterSpacing: -0.3, color: palette.text, marginBottom: 3,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>{paper.title}</div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          fontSize: 12, color: palette.textMuted,
        }}>
          <span style={{
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0,
          }}>{paper.authors.slice(0, 2).join(', ')}{paper.authors.length > 2 ? ` +${paper.authors.length - 2}` : ''}</span>
          <span style={{ color: palette.textDim }}>·</span>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: 11, flexShrink: 0,
            color: isCurrent ? palette.accent : palette.textMuted,
          }}>
            {started ? `${Math.round(pct)}% · ${fmtMin(total - listened)} left` : fmtMin(total)}
          </span>
        </div>
      </div>

      {(onMoveUp || onMoveDown || onRemove) && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            paddingLeft: 4,
          }}
        >
          <button onClick={onMoveUp} disabled={!onMoveUp} style={miniIconButton(!!onMoveUp)} aria-label="Move up">
            <Icon.Chevron dir="up" size={14} stroke={onMoveUp ? palette.text : palette.textDim} />
          </button>
          <button onClick={onMoveDown} disabled={!onMoveDown} style={miniIconButton(!!onMoveDown)} aria-label="Move down">
            <Icon.Chevron dir="down" size={14} stroke={onMoveDown ? palette.text : palette.textDim} />
          </button>
          <button onClick={onRemove} style={miniIconButton(true)} aria-label="Remove from queue">
            <Icon.Close size={12} stroke={palette.textMuted} />
          </button>
        </div>
      )}
    </div>
  );
}

function miniIconButton(enabled) {
  return {
    width: 28,
    height: 28,
    borderRadius: 999,
    border: `1px solid ${palette.line}`,
    background: 'rgba(255,255,255,0.04)',
    color: enabled ? palette.text : palette.textDim,
    opacity: enabled ? 1 : 0.45,
    cursor: enabled ? 'pointer' : 'default',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  };
}

function SuggestionRow({ s, onAdd, onTap }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '14px 0',
      borderBottom: `1px solid ${palette.line}`,
    }}>
      <div onClick={onTap} style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3,
        }}>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10, color: palette.textDim,
          }}>{s.id}</span>
          <SourceTag source={s.source} />
        </div>
        <div style={{
          fontSize: 14.5, fontWeight: 600, letterSpacing: -0.3,
          lineHeight: 1.25, marginBottom: 3,
        }}>{s.title}</div>
        <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 10, color: palette.textDim, letterSpacing: 0.2,
        }}>{s.note}</div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onAdd(); }}
        style={{
          width: 34, height: 34, borderRadius: 999,
          background: 'rgba(255,255,255,0.06)',
          border: `1px solid ${palette.line}`, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: palette.text, flexShrink: 0,
        }}>
        <Icon.Plus size={16} stroke={palette.text} />
      </button>
    </div>
  );
}

function HistoryRow({ p, onTap }) {
  return (
    <div onClick={onTap} style={{
      display: 'flex', gap: 12, alignItems: 'center',
      padding: '12px 0',
      borderBottom: `1px solid ${palette.line}`,
      cursor: 'pointer',
    }}>
      <div style={{
        width: 48, height: 62, flexShrink: 0, borderRadius: 4,
        overflow: 'hidden', background: '#e8e6e0', position: 'relative',
      }}>
        <img src={p.cover} alt="" style={{
          width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center',
        }}/>
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.35)',
        }}/>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2,
        }}>
          <span style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10, color: palette.textDim,
          }}>{p.id}</span>
          <SourceTag source={p.source} />
        </div>
        <div style={{
          fontSize: 14, fontWeight: 500, lineHeight: 1.25,
          letterSpacing: -0.2, color: palette.textMuted,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>{p.title}</div>
        <div style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 10, color: palette.textDim, marginTop: 3,
          letterSpacing: 0.2,
        }}>{p.heardAt} · heard</div>
      </div>
      <Icon.Check size={14} stroke={palette.textDim} weight={2} />
    </div>
  );
}

Object.assign(window, { QueueScreen });
