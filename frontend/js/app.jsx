// Root App — routes between Queue / Player / Detail screens, runs simulated playback.

function App() {
  const [screen, setScreen] = React.useState(() => {
    return localStorage.getItem('mlpa.screen') || 'player';
  });
  const [detailPaperId, setDetailPaperId] = React.useState('2603.17882');
  const [papers, setPapers] = React.useState(PAPERS);
  const [currentId, setCurrentId] = React.useState('2604.01823');
  const [playing, setPlaying] = React.useState(false);
  const [speed, setSpeed] = React.useState(1.2);
  const [addOpen, setAddOpen] = React.useState(false);

  React.useEffect(() => {
    localStorage.setItem('mlpa.screen', screen);
  }, [screen]);

  const current = papers.find(p => p.id === currentId) || papers[0];
  const detailPaper = papers.find(p => p.id === detailPaperId) || papers[0];

  const updatePaper = (id, patch) => {
    setPapers(ps => ps.map(p => p.id === id ? { ...p, ...patch } : p));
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

  const openPaper = (id) => { setDetailPaperId(id); setScreen('detail'); };
  const openPlayer = () => setScreen('player');
  const openQueue = () => setScreen('queue');

  const reorderQueue = (from, to) => {
    setPapers(ps => {
      const next = [...ps];
      const [m] = next.splice(from, 1);
      next.splice(to, 0, m);
      return next;
    });
  };
  const removeFromQueue = (id) => {
    setPapers(ps => ps.filter(p => p.id !== id));
  };
  const addSuggestion = (s) => {
    const exists = papers.some(p => p.id === s.id);
    if (exists) return;
    const newP = {
      ...s,
      posted: 'Today',
      cover: 'covers/2604.00112.png',
      sections: SECTIONS.map((sec, i) => ({
        ...sec,
        duration: [70, 220, 160, 400, 510, 150][i],
      })),
      progressSec: 0, sectionIdx: 0,
    };
    setPapers(ps => [...ps, newP]);
  };

  // Simulated playback tick for the demo. Real audio element comes later.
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
          } else {
            setPlaying(false);
            return { ...p, progressSec: sec.duration };
          }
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
        onOpenPaper={openPaper}
        onOpenPlayer={openPlayer}
        onAdd={() => setAddOpen(true)}
        onReorder={reorderQueue}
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
        onBack={openQueue}
        onOpenQueue={openQueue}
        onOpenPaper={openPaper}
      />
    ) : (
      <DetailScreen
        paper={detailPaper}
        onBack={() => setScreen('queue')}
        onPlayFromSection={(i) => {
          setCurrentId(detailPaper.id);
          updatePaper(detailPaper.id, { sectionIdx: i, progressSec: 0 });
          setPlaying(true);
          setScreen('player');
        }}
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
          onAddFromSuggestion={(s) => {
            addSuggestion(s);
            setAddOpen(false);
          }}
          onAddFromUrl={() => {
            setAddOpen(false);
          }}
        />
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
