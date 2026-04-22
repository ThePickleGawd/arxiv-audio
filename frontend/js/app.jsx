// Root App — routes between Queue / Player / Detail screens, runs simulated playback.

function App() {
  const [screen, setScreen] = React.useState(() => {
    return localStorage.getItem('mlpa.screen') || 'player';
  });
  const [papers, setPapers] = React.useState(() => PAPERS.map(clonePaper));
  const [detailState, setDetailState] = React.useState(() => ({
    id: '2603.17882',
    fallbackPaper: ensurePaperShape(PAPERS.find(p => p.id === '2603.17882') || PAPERS[0]),
    returnScreen: 'queue',
  }));
  const [currentId, setCurrentId] = React.useState('2604.01823');
  const [playing, setPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(1.2);
  const [addOpen, setAddOpen] = React.useState(false);

  React.useEffect(() => {
    localStorage.setItem('mlpa.screen', screen);
  }, [screen]);

  const current = papers.find(p => p.id === currentId) || papers[0];
  const detailPaper = papers.find(p => p.id === detailState.id) || detailState.fallbackPaper || papers[0];

  const updatePaper = (id, patch) => {
    setPapers(ps => ps.map(p => p.id === id ? { ...p, ...patch } : p));
  };

  const addPaperToQueue = (seed, overrides = {}) => {
    const nextPaper = ensurePaperShape(seed, overrides);
    setPapers(ps => {
      if (ps.some(p => p.id === nextPaper.id)) return ps;
      return [...ps, nextPaper];
    });
    return nextPaper;
  };

  const openPaper = (paperOrId, { returnScreen = screen } = {}) => {
    const queuedPaper = typeof paperOrId === 'string'
      ? papers.find(p => p.id === paperOrId)
      : papers.find(p => p.id === paperOrId.id);
    const fallbackPaper = queuedPaper || ensurePaperShape(
      typeof paperOrId === 'string' ? { id: paperOrId } : paperOrId
    );
    setDetailState({
      id: fallbackPaper.id,
      fallbackPaper,
      returnScreen,
    });
    setScreen('detail');
  };

  const playPaperFromSection = (paperSeed, sectionIdx) => {
    setPapers(ps => {
      const existing = ps.find(p => p.id === paperSeed.id);
      const base = existing || ensurePaperShape(paperSeed);
      const nextPaper = {
        ...base,
        sectionIdx,
        progressSec: 0,
      };
      if (existing) {
        return ps.map(p => p.id === nextPaper.id ? nextPaper : p);
      }
      return [...ps, nextPaper];
    });
    setCurrentId(paperSeed.id);
    setPlaying(true);
    setScreen('player');
  };

  const parseArxivId = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const normalized = trimmed.replace(/^https?:\/\/(www\.)?arxiv\.org\/(abs|pdf)\//i, '');
    const match = normalized.match(/^([a-z\-]+\/\d{7}|\d{4}\.\d{4,5})(v\d+)?/i);
    return match ? match[1] : null;
  };

  const nextSection = () => {
    const p = current;
    if (p.sectionIdx + 1 < p.sections.length) {
      updatePaper(p.id, { sectionIdx: p.sectionIdx + 1, progressSec: 0 });
    } else {
      const idx = papers.findIndex(x => x.id === currentId);
      const nxt = papers.slice(idx + 1).find(x => x.sectionIdx < x.sections.length);
      if (nxt) setCurrentId(nxt.id);
    }
  };

  const prevSection = () => {
    const p = current;
    if (p.progressSec > 4) {
      updatePaper(p.id, { progressSec: 0 });
    } else if (p.sectionIdx > 0) {
      updatePaper(p.id, { sectionIdx: p.sectionIdx - 1, progressSec: 0 });
    }
  };

  const jumpSection = (i) => {
    updatePaper(current.id, { sectionIdx: i, progressSec: 0 });
  };

  const nextPaper = () => {
    const idx = papers.findIndex(x => x.id === currentId);
    const nxt = papers[idx + 1];
    if (nxt) setCurrentId(nxt.id);
  };

  const openPlayer = () => setScreen('player');
  const openQueue = () => setScreen('queue');

  const reorderQueue = (from, to) => {
    if (from === to || from < 0 || to < 0 || from >= papers.length || to >= papers.length) return;
    setPapers(ps => {
      const next = [...ps];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const removeFromQueue = (id) => {
    setPapers(ps => ps.filter(p => p.id !== id));
  };

  const addSuggestion = (suggestion) => {
    addPaperToQueue(suggestion, { posted: 'Today' });
  };

  React.useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setPapers(ps => ps.map(p => {
        if (p.id !== currentId) return p;
        if (p.sectionIdx >= p.sections.length) return p;
        const sec = p.sections[p.sectionIdx];
        const inc = speed * 2;
        if (p.progressSec + inc >= sec.duration) {
          if (p.sectionIdx + 1 < p.sections.length) {
            return { ...p, sectionIdx: p.sectionIdx + 1, progressSec: 0 };
          }
          setPlaying(false);
          return { ...p, progressSec: sec.duration };
        }
        return { ...p, progressSec: p.progressSec + inc };
      }));
    }, 1000);
    return () => clearInterval(t);
  }, [playing, currentId, speed]);

  const screenEl =
    screen === 'queue' ? (
      <QueueScreen
        papers={papers}
        currentId={currentId}
        onOpenPaper={(paper) => openPaper(paper, { returnScreen: 'queue' })}
        onOpenPlayer={openPlayer}
        onAdd={() => setAddOpen(true)}
        onReorder={reorderQueue}
        onPreviewSuggestion={(paper) => openPaper(paper, { returnScreen: 'queue' })}
        onAddSuggestion={addSuggestion}
        onRemove={removeFromQueue}
      />
    ) : screen === 'player' ? (
      <PlayerScreen
        paper={current}
        playing={playing}
        onTogglePlay={() => setPlaying(v => !v)}
        speed={speed}
        onSpeedChange={setSpeed}
        onNextSection={nextSection}
        onPrevSection={prevSection}
        onJumpSection={jumpSection}
        onNextPaper={nextPaper}
        hasNextPaper={papers.findIndex(x => x.id === currentId) < papers.length - 1}
        onBack={openQueue}
        onOpenQueue={openQueue}
        onOpenPaper={(paperId) => openPaper(paperId, { returnScreen: 'player' })}
      />
    ) : (
      <DetailScreen
        paper={detailPaper}
        onBack={() => setScreen(detailState.returnScreen)}
        onPlayFromSection={(sectionIdx) => playPaperFromSection(detailPaper, sectionIdx)}
        onAddToQueue={() => addPaperToQueue(detailPaper)}
        inQueue={papers.some(p => p.id === detailPaper.id)}
      />
    );

  const tabBar = (
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 55,
      display: 'flex', justifyContent: 'space-around', alignItems: 'center',
      height: 'calc(60px + env(safe-area-inset-bottom, 22px))',
      paddingBottom: 'max(22px, env(safe-area-inset-bottom, 0px))',
      background: 'linear-gradient(to top, rgba(14,14,16,0.98) 60%, rgba(14,14,16,0))',
      pointerEvents: 'none',
    }}>
      {[
        { id: 'queue', label: 'Queue', icon: Icon.Queue },
        { id: 'player', label: 'Now Playing', icon: Icon.Play },
      ].map(t => {
        const active = screen === t.id || (t.id === 'queue' && screen === 'detail');
        return (
          <button key={t.id}
            onClick={() => setScreen(t.id)}
            style={{
              pointerEvents: 'auto',
              background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
              color: active ? palette.text : palette.textDim,
              padding: 8,
            }}>
            <t.icon size={20} stroke={active ? palette.text : palette.textDim} fill={active ? palette.text : palette.textDim} />
            <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: 0.2 }}>{t.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="mlpa-app">
      <div style={{ position: 'relative', height: '100%' }}>
        {screenEl}
        {screen !== 'detail' && tabBar}
        <AddSheet
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onPreviewSuggestion={(paper) => {
            setAddOpen(false);
            openPaper(paper, { returnScreen: 'queue' });
          }}
          onAddFromSuggestion={(suggestion) => {
            addSuggestion(suggestion);
            setAddOpen(false);
          }}
          onAddFromUrl={(value) => {
            const arxivId = parseArxivId(value);
            if (!arxivId) return;
            addPaperToQueue({
              id: arxivId,
              title: `Queued paper ${arxivId}`,
              authors: ['Generating audio summary'],
              affiliation: 'arXiv import queued',
              source: 'hf',
              tag: 'cs.LG',
            }, {
              posted: 'Queued now',
            });
            setAddOpen(false);
            setScreen('queue');
          }}
        />
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
