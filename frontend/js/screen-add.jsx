// Add-paper bottom sheet: curated suggestions (primary) + URL input (secondary).

function AddSheet({ open, onClose, onPreviewSuggestion, onAddFromSuggestion, onAddFromUrl }) {
  const [tab, setTab] = React.useState('suggested');
  const [sourceFilter, setSourceFilter] = React.useState('all');
  const [url, setUrl] = React.useState('');
  const [dragOffset, setDragOffset] = React.useState(0);
  const [isDragging, setIsDragging] = React.useState(false);
  const touchStartY = React.useRef(null);

  React.useEffect(() => {
    if (!open) {
      setTab('suggested');
      setSourceFilter('all');
      setUrl('');
      setDragOffset(0);
      setIsDragging(false);
      touchStartY.current = null;
    }
  }, [open]);

  const filteredSuggestions = sourceFilter === 'all'
    ? SUGGESTIONS
    : SUGGESTIONS.filter(s => s.source === sourceFilter);

  const beginDrag = (clientY) => {
    touchStartY.current = clientY;
    setIsDragging(true);
  };

  const updateDrag = (clientY) => {
    if (touchStartY.current === null) return;
    setDragOffset(Math.max(0, clientY - touchStartY.current));
  };

  const endDrag = () => {
    if (touchStartY.current === null) return;
    const shouldClose = dragOffset > 96;
    touchStartY.current = null;
    setIsDragging(false);
    setDragOffset(0);
    if (shouldClose) onClose();
  };

  return (
    <>
      <div onClick={onClose} style={{
        position: 'absolute', inset: 0, zIndex: 70,
        background: 'rgba(0,0,0,0.55)',
        opacity: open ? 1 : 0,
        pointerEvents: open ? 'auto' : 'none',
        transition: 'opacity 0.25s ease',
      }}/>
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 71,
        background: '#131313',
        borderTopLeftRadius: 22, borderTopRightRadius: 22,
        borderTop: `1px solid ${palette.lineStrong}`,
        transform: open ? `translateY(${dragOffset}px)` : 'translateY(100%)',
        transition: isDragging ? 'none' : 'transform 0.32s cubic-bezier(0.2, 0.9, 0.3, 1)',
        maxHeight: '84%', display: 'flex', flexDirection: 'column',
        fontFamily: 'Inter Tight, -apple-system, system-ui, sans-serif',
        color: palette.text,
        overflow: 'hidden',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}>
        <div
          style={{
            display: 'flex', justifyContent: 'center', padding: '10px 0 4px',
          }}
          onTouchStart={(e) => beginDrag(e.touches[0].clientY)}
          onTouchMove={(e) => updateDrag(e.touches[0].clientY)}
          onTouchEnd={endDrag}
          onTouchCancel={endDrag}
        >
          <div style={{
            width: 38, height: 4, borderRadius: 2,
            background: 'rgba(255,255,255,0.18)',
          }}/>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '6px 18px 14px',
        }}>
          <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.4 }}>
            Add paper
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,255,255,0.06)',
            border: 'none', cursor: 'pointer',
            width: 30, height: 30, borderRadius: 999,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: palette.textMuted,
          }}>
            <Icon.Close size={14} stroke={palette.textMuted} />
          </button>
        </div>

        <div style={{
          display: 'flex', padding: '0 18px 14px',
          gap: 6,
        }}>
          {[
            { id: 'suggested', label: 'Suggested' },
            { id: 'url', label: 'Paste URL' },
          ].map(t => (
            <button key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: '8px 14px',
                background: tab === t.id ? palette.text : 'transparent',
                color: tab === t.id ? palette.bg : palette.textMuted,
                border: `1px solid ${tab === t.id ? palette.text : palette.line}`,
                borderRadius: 999, cursor: 'pointer',
                fontSize: 13, fontWeight: 600, letterSpacing: -0.1,
              }}>{t.label}</button>
          ))}
        </div>

        {tab === 'suggested' && (
          <div style={{ overflowY: 'auto', padding: '0 18px 40px' }}>
            <div style={{
              display: 'flex', gap: 16, padding: '0 2px 14px',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase',
              color: palette.textDim,
              borderBottom: `1px solid ${palette.line}`,
            }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'twitter', label: 'X' },
                { id: 'hf', label: 'HF' },
                { id: 'alphaxiv', label: 'αXiv' },
              ].map(filter => (
                <button
                  key={filter.id}
                  onClick={() => setSourceFilter(filter.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: sourceFilter === filter.id ? palette.text : palette.textDim,
                    cursor: 'pointer',
                    font: 'inherit',
                    letterSpacing: 'inherit',
                    textTransform: 'inherit',
                  }}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {filteredSuggestions.map(s => (
              <div key={s.id} style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: '16px 2px',
                borderBottom: `1px solid ${palette.line}`,
              }}>
                <button
                  onClick={() => onPreviewSuggestion && onPreviewSuggestion(s)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    margin: 0,
                    color: 'inherit',
                    textAlign: 'left',
                    cursor: onPreviewSuggestion ? 'pointer' : 'default',
                  }}
                >
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4,
                  }}>
                    <span style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 10, color: palette.textDim,
                    }}>{s.id}</span>
                    <SourceTag source={s.source} />
                  </div>
                  <div style={{
                    fontSize: 15, fontWeight: 600, lineHeight: 1.28,
                    letterSpacing: -0.3, marginBottom: 5,
                  }}>{s.title}</div>
                  <div style={{
                    fontSize: 12, color: palette.textMuted, marginBottom: 4,
                    lineHeight: 1.35,
                  }}>
                    {s.authors.join(', ')} · {s.affiliation}
                  </div>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: 10, color: palette.textDim, letterSpacing: 0.2,
                  }}>{s.note}</div>
                </button>
                <button onClick={() => onAddFromSuggestion(s)} style={{
                  width: 34, height: 34, borderRadius: 999,
                  background: 'rgba(255,255,255,0.08)',
                  border: `1px solid ${palette.line}`, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: palette.text, flexShrink: 0,
                  marginTop: 2,
                }}>
                  <Icon.Plus size={16} stroke={palette.text} />
                </button>
              </div>
            ))}

            <div style={{
              marginTop: 18, textAlign: 'center',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, color: palette.textDim, letterSpacing: 0.8,
            }}>
              updated 12 min ago
            </div>
          </div>
        )}

        {tab === 'url' && (
          <div style={{ padding: '4px 18px 40px', overflowY: 'auto' }}>
            <div style={{
              padding: '10px 14px', background: 'rgba(217,124,79,0.07)',
              border: `1px solid rgba(217,124,79,0.25)`,
              borderRadius: 10, marginBottom: 16,
              fontSize: 12.5, color: palette.textMuted, lineHeight: 1.4,
            }}>
              <span style={{ color: palette.accent, fontWeight: 600 }}>Tip:</span>{' '}
              pasting URLs on phone is fiddly. Try the browser extension on your Mac,
              or just pick from Suggested.
            </div>

            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10, color: palette.textDim,
              letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 8,
            }}>arXiv URL or ID</div>

            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && url.trim()) {
                  onAddFromUrl(url);
                }
              }}
              placeholder="arxiv.org/abs/2604.01823"
              style={{
                width: '100%', boxSizing: 'border-box',
                padding: '14px 16px', fontSize: 15,
                background: palette.bgCard, color: palette.text,
                border: `1px solid ${palette.line}`,
                borderRadius: 10,
                fontFamily: 'JetBrains Mono, monospace',
                outline: 'none', letterSpacing: -0.1,
              }}/>

            <button
              onClick={() => onAddFromUrl(url)}
              disabled={!url.trim()}
              style={{
                width: '100%', marginTop: 14, padding: '14px',
                background: url.trim() ? palette.text : 'rgba(255,255,255,0.08)',
                color: url.trim() ? palette.bg : palette.textDim,
                border: 'none', borderRadius: 999,
                cursor: url.trim() ? 'pointer' : 'default',
                fontSize: 15, fontWeight: 600, letterSpacing: -0.2,
              }}>
              Generate audio summary
            </button>

            <div style={{
              marginTop: 14,
              fontSize: 12, color: palette.textDim, lineHeight: 1.45,
            }}>
              Takes about 90 seconds. We'll queue it immediately so it is visible in your list.
            </div>
          </div>
        )}
      </div>
    </>
  );
}

Object.assign(window, { AddSheet });
