import { useEffect, useRef, useState } from 'react';
import './App.css';
import { SimulationEngine } from './sim/engine';
import { DEFAULT_PARAMS, type SimParams, type ComputeBackend } from './sim/params';
import { CpuFeedForwardBackend } from './sim/backend';
import { GpuFeedForwardBackend, isWebGpuAvailable } from './sim/gpuFeedForward';
import { fetchTrueRandomSeed } from './sim/trueRandom';
import { WorldCanvas, type WorldStats, type WorldCanvasHandle } from './render/WorldCanvas';
import { ControlPanel, type GpuStatus } from './ui/ControlPanel';
import { StatsPanel } from './ui/StatsPanel';
import { CreatureInspector } from './ui/CreatureInspector';
import { LearnPanel } from './ui/LearnPanel';
import { EventHint } from './ui/EventHint';
import { ExperimentCards } from './ui/ExperimentCards';
import { TransportBar } from './ui/TransportBar';
import { CompactPaneTabs } from './ui/CompactPaneTabs';
import { compactPaneAfterCreatureSelect, compactPaneForLayout, showsCompactChrome, type CompactPane } from './layout/layoutMode';
import { useLayoutMode } from './layout/useLayoutMode';
import { useEventHints } from './learn/useEventHints';
import { exportConfigJSON, exportStatsCSV, exportCanvasPNG, CanvasVideoRecorder, downloadJson } from './export/exporters';
import { useTheme, type ThemeMode } from './theme/ThemeContext';
import { useI18n, LANGUAGES } from './i18n/I18nContext';
import type { Language } from './i18n/translations';
import type { TopicKey } from './content/topics';
import { ObservationJournal } from './ui/ObservationJournal';
import { buildJournalContext } from './journal/journal';
import { browserStore, type StorageProblem } from './persist/keyValue';
import { readQuickSlot, readSlotIndex, writeQuickSlot, type SlotMeta } from './persist/runSlots';
import { parseRunSnapshot, RUN_SNAPSHOT_ERROR_KEYS, type RunSnapshot, type RunSnapshotErrorCode } from './sim/runSnapshot';
import type { RunNotice } from './ui/ControlPanel';

function App() {
  const [engine] = useState(() => new SimulationEngine(DEFAULT_PARAMS, new CpuFeedForwardBackend()));
  const canvasHandleRef = useRef<WorldCanvasHandle | null>(null);
  const [recorder] = useState(() => new CanvasVideoRecorder());
  const { mode: themeMode, resolvedTheme, setMode: setThemeMode } = useTheme();
  const { language, setLanguage, t } = useI18n();

  const [params, setParams] = useState<SimParams>({ ...DEFAULT_PARAMS });
  const [running, setRunning] = useState(true);
  const [showPheromones, setShowPheromones] = useState(false);
  const [showSurvivorPreview, setShowSurvivorPreview] = useState(false);
  const [stats, setStats] = useState<WorldStats | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [gpuStatus, setGpuStatus] = useState<GpuStatus>('checking');
  const [selectedUid, setSelectedUid] = useState<number | null>(null);
  const [followUid, setFollowUid] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [learnTopic, setLearnTopic] = useState<TopicKey | null | undefined>(undefined); // undefined = closed
  const [slots, setSlots] = useState<Array<SlotMeta | null>>(() => readSlotIndex(browserStore()));
  const [runNotice, setRunNotice] = useState<RunNotice | null>(null);
  const hints = useEventHints(stats, resetToken);
  const layoutMode = useLayoutMode();
  const compactChrome = showsCompactChrome(layoutMode);
  const [compactPane, setCompactPane] = useState<CompactPane>('world');
  const activePane = compactPaneForLayout(layoutMode, compactPane);
  const lastCompactPaneRef = useRef<CompactPane>('world');

  useEffect(() => {
    let cancelled = false;
    isWebGpuAvailable().then((available) => {
      if (!cancelled) setGpuStatus(available ? 'available' : 'unavailable');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLiveChange = (patch: Partial<SimParams>) => {
    engine.updateParams(patch);
    setParams((p) => ({ ...p, ...patch }));
    hints.noteParamPatch(patch);
    if (patch.killUsesTrueRng) void engine.reseedKillRngFromDrand();
  };

  const clearSelection = () => {
    setSelectedUid(null);
    setFollowUid(null);
    setCompactPane((pane) => (pane === 'inspector' ? compactPaneForLayout(layoutMode, lastCompactPaneRef.current) : pane));
  };

  const handleApplyStructural = (patch: Partial<SimParams>) => {
    engine.reset(patch);
    setParams((p) => ({ ...p, ...patch }));
    setResetToken((t) => t + 1);
    clearSelection();
  };

  const handleResetRun = () => {
    engine.reset();
    setResetToken((t) => t + 1);
    clearSelection();
  };

  const handleFetchTrueRandomSeed = async () => {
    const seed = await fetchTrueRandomSeed();
    handleApplyStructural({ deterministic: true, rngSeed: seed });
  };

  const handleBackendChange = async (backend: ComputeBackend) => {
    if (backend === params.computeBackend) return;
    if (backend === 'gpu' && gpuStatus !== 'available') return;
    const instance = backend === 'gpu' ? new GpuFeedForwardBackend() : new CpuFeedForwardBackend();
    try {
      await engine.setBackend(instance);
      engine.updateParams({ computeBackend: backend });
      setParams((p) => ({ ...p, computeBackend: backend }));
    } catch (err) {
      console.error('Failed to switch compute backend', err);
      setGpuStatus('unavailable');
    }
  };

  const handleSelectCreature = (uid: number | null) => {
    setSelectedUid(uid);
    if (uid === null) {
      setFollowUid(null);
      setCompactPane((pane) => (pane === 'inspector' ? compactPaneForLayout(layoutMode, lastCompactPaneRef.current) : pane));
      return;
    }
    if (compactChrome) {
      setCompactPane((current) => {
        if (current !== 'inspector') lastCompactPaneRef.current = current;
        return compactPaneAfterCreatureSelect(current);
      });
    }
  };

  const handleToggleFollow = () => {
    setFollowUid((current) => (current === selectedUid ? null : selectedUid));
  };

  const handleFollowLost = () => setFollowUid(null);

  const handleRunComplete = () => setRunning(false);

  const handleExportSnapshot = () => {
    const canvas = canvasHandleRef.current?.getCanvas();
    if (canvas) exportCanvasPNG(canvas);
  };

  const handleExportConfig = () => exportConfigJSON(params);
  const handleExportStats = () => exportStatsCSV(stats?.survivorHistory ?? []);

  const handleToggleRecording = () => {
    const canvas = canvasHandleRef.current?.getCanvas();
    if (!canvas) return;
    if (recorder.isRecording) {
      recorder.stopAndDownload();
      setIsRecording(false);
    } else {
      recorder.start(canvas);
      setIsRecording(true);
    }
  };

  const openLearn = (topic: TopicKey) => setLearnTopic(topic);

  useEffect(() => {
    setCompactPane((pane) => compactPaneForLayout(layoutMode, pane === 'inspector' && selectedUid === null ? lastCompactPaneRef.current : pane));
  }, [layoutMode, selectedUid]);

  const setPane = (pane: CompactPane) => {
    if (pane !== 'inspector') lastCompactPaneRef.current = pane;
    if (pane !== 'inspector' && selectedUid !== null) {
      setSelectedUid(null);
      setFollowUid(null);
    }
    setCompactPane(pane);
  };

  const loadSnapshot = async (snapshot: RunSnapshot): Promise<RunNotice> => {
    const requested = snapshot.params.computeBackend;
    let restored: Awaited<ReturnType<SimulationEngine['restoreRunSnapshot']>>;
    try {
      restored = await engine.restoreRunSnapshot(snapshot);
    } catch (err) {
      console.error(err);
      const notice: RunNotice = { tone: 'error', key: 'run.error.unexpected' };
      setRunNotice(notice);
      return notice;
    }
    if (!restored.ok) {
      const notice: RunNotice = { tone: 'error', key: RUN_SNAPSHOT_ERROR_KEYS[restored.code] };
      setRunNotice(notice);
      return notice;
    }
    setParams({ ...engine.params });
    if (requested === 'gpu' && engine.params.computeBackend !== 'gpu' && gpuStatus === 'available') {
      await handleBackendChange('gpu');
    } else if (requested === 'cpu' && engine.params.computeBackend === 'gpu') {
      await handleBackendChange('cpu');
    }
    setResetToken((token) => token + 1);
    setSelectedUid(null);
    setFollowUid(null);
    setCompactPane((pane) => (pane === 'inspector' ? compactPaneForLayout(layoutMode, lastCompactPaneRef.current) : pane));
    const notice: RunNotice =
      requested === 'gpu' && gpuStatus !== 'available'
        ? { tone: 'warn', key: 'run.gpuFallback' }
        : { tone: 'ok', key: 'run.loaded', vars: { generation: snapshot.generation } };
    setRunNotice(notice);
    return notice;
  };

  const handleSaveRunFile = async () => {
    const snapshot = await engine.captureRunSnapshot();
    downloadJson(`evolution-sim-run-gen${snapshot.generation}`, snapshot);
    setRunNotice({ tone: 'ok', key: 'run.savedFile' });
  };

  const handleLoadRunFile = async (file: File) => {
    let text: string;
    try {
      text = await file.text();
    } catch {
      setRunNotice({ tone: 'error', key: 'run.error.notJson' });
      return;
    }
    const parsed = parseRunSnapshot(text);
    if (!parsed.ok) {
      setRunNotice({ tone: 'error', key: RUN_SNAPSHOT_ERROR_KEYS[parsed.code] });
      return;
    }
    await loadSnapshot(parsed.snapshot);
  };

  const handleSaveSlot = async (slot: number) => {
    const snapshot = await engine.captureRunSnapshot();
    const wrote = writeQuickSlot(browserStore(), slot, snapshot);
    if (!wrote.ok) {
      setRunNotice({ tone: 'error', key: slotProblemKey(wrote.code) });
      return;
    }
    setSlots(readSlotIndex(browserStore()));
    setRunNotice({ tone: 'ok', key: 'run.savedSlot', vars: { n: slot } });
  };

  const handleLoadSlot = async (slot: number) => {
    const read = readQuickSlot(browserStore(), slot);
    setSlots(readSlotIndex(browserStore()));
    if (!read.ok) {
      setRunNotice({ tone: 'error', key: slotProblemKey(read.code) });
      return;
    }
    await loadSnapshot(read.snapshot);
  };

  const handleCaptureForJournal = async () => {
    const snapshot = await engine.captureRunSnapshot();
    const context = buildJournalContext({
      now: new Date().toISOString(),
      params: snapshot.params,
      generation: snapshot.generation,
      simStep: snapshot.simStep,
      lastSurvivorCount: snapshot.lastSurvivorCount,
      aliveCount: snapshot.individuals.reduce((count, indiv) => count + (indiv.alive ? 1 : 0), 0),
      hasCompletedGeneration: snapshot.survivorHistory.length > 0,
    });
    return { snapshot, context };
  };

  const journal = (
    <ObservationJournal
      onCapture={handleCaptureForJournal}
      onApplySettings={handleApplyStructural}
      onRestoreRun={loadSnapshot}
      defaultOpen={compactChrome}
    />
  );

  const experiments = (
    <ExperimentCards onOpenLearn={openLearn} onApplyLive={handleLiveChange} onApplyRestart={handleApplyStructural} defaultOpen={compactChrome} />
  );

  const controlPanel = (
    <ControlPanel
      params={params}
      onLiveChange={handleLiveChange}
      onApplyStructural={handleApplyStructural}
      onFetchTrueRandomSeed={handleFetchTrueRandomSeed}
      gpuStatus={gpuStatus}
      onBackendChange={handleBackendChange}
      running={running}
      onPlayPause={() => setRunning((r) => !r)}
      onStep={() => {
        void engine.stepOnce();
      }}
      onResetRun={handleResetRun}
      showPheromones={showPheromones}
      onTogglePheromones={setShowPheromones}
      showSurvivorPreview={showSurvivorPreview}
      onToggleSurvivorPreview={setShowSurvivorPreview}
      onExportConfig={handleExportConfig}
      onExportStats={handleExportStats}
      onExportSnapshot={handleExportSnapshot}
      isRecording={isRecording}
      onToggleRecording={handleToggleRecording}
      onOpenLearn={openLearn}
      leading={compactChrome ? undefined : journal}
      showTransport={!compactChrome}
      showExperiments={!compactChrome}
      onSaveRunFile={() => void handleSaveRunFile()}
      onLoadRunFile={(file) => void handleLoadRunFile(file)}
      onSaveSlot={(slot) => void handleSaveSlot(slot)}
      onLoadSlot={(slot) => void handleLoadSlot(slot)}
      slots={slots}
      runNotice={runNotice}
    />
  );

  const inspector =
    selectedUid !== null ? (
      <CreatureInspector
        key={selectedUid}
        engine={engine}
        uid={selectedUid}
        isFollowing={followUid === selectedUid}
        onToggleFollow={handleToggleFollow}
        onClose={() => clearSelection()}
        onSelectUid={handleSelectCreature}
        onOpenLearn={openLearn}
      />
    ) : null;

  const canvas = (
    <main className="canvas-area">
      <WorldCanvas
        ref={canvasHandleRef}
        engine={engine}
        running={running}
        stepsPerFrame={params.stepsPerFrame}
        showPheromones={showPheromones}
        onStats={setStats}
        onRunComplete={handleRunComplete}
        resetToken={resetToken}
        selectedUid={selectedUid}
        followUid={followUid}
        onSelectCreature={handleSelectCreature}
        onFollowLost={handleFollowLost}
        showSurvivorPreview={showSurvivorPreview}
        theme={resolvedTheme}
      />
      {stats?.isFinished && (
        <div className="run-complete-banner">
          <span>{t('app.runComplete', { gen: stats.generation })}</span>
          <button onClick={() => handleLiveChange({ maxGenerations: params.maxGenerations + 50 })}>{t('app.run50More')}</button>
          <button className="secondary" onClick={() => handleLiveChange({ maxGenerations: 0 })}>
            {t('app.removeLimit')}
          </button>
        </div>
      )}
      {hints.visible && <EventHint hint={hints.visible} onOpenTopic={openLearn} onDismiss={hints.dismiss} onMute={() => hints.setMuted(true)} />}
      {!compactChrome && (
        <div className="canvas-corner-actions">
          <button
            type="button"
            className={hints.muted ? 'secondary' : 'active'}
            aria-pressed={!hints.muted}
            title={t(hints.muted ? 'hint.unmute' : 'hint.mute')}
            onClick={() => hints.setMuted(!hints.muted)}
          >
            {t(hints.muted ? 'hint.toggleOff' : 'hint.toggleOn')}
          </button>
          <button type="button" className="learn-button" onClick={() => setLearnTopic(null)}>
            {t('learn.button')}
          </button>
        </div>
      )}
    </main>
  );

  const compactPaneBody = (() => {
    switch (activePane) {
      case 'world':
        return null;
      case 'controls':
        return controlPanel;
      case 'stats':
        return inspector ?? <StatsPanel stats={stats} onOpenLearn={openLearn} />;
      case 'journal':
        return <div className="panel compact-pane-panel">{journal}</div>;
      case 'experiments':
        return <div className="panel compact-pane-panel">{experiments}</div>;
      case 'inspector':
        return inspector ?? <StatsPanel stats={stats} onOpenLearn={openLearn} />;
      default: {
        const unexpected: never = activePane;
        return unexpected;
      }
    }
  })();

  return (
    <div className={`app-shell layout-${layoutMode}`} data-layout={layoutMode} data-pane={compactChrome ? activePane : 'desktop'}>
      <header className="app-header">
        <div className="app-header-text">
          <h1>{t('app.title')}</h1>
          <p>{t('app.tagline')}</p>
        </div>
        <div className="app-header-controls">
          {!compactChrome && (
            <select aria-label={t('header.language')} value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
              {Object.entries(LANGUAGES).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          )}
          <div className="theme-toggle-group">
            {(['light', 'dark', 'system'] as ThemeMode[]).map((m) => (
              <button key={m} className={themeMode === m ? 'active' : ''} onClick={() => setThemeMode(m)} title={t(`header.theme${m[0].toUpperCase()}${m.slice(1)}`)}>
                {m === 'light' ? '☀️' : m === 'dark' ? '🌙' : '💻'}
              </button>
            ))}
          </div>
        </div>
      </header>
      {compactChrome && (
        <TransportBar
          running={running}
          stepsPerFrame={params.stepsPerFrame}
          hintsMuted={hints.muted}
          onPlayPause={() => setRunning((r) => !r)}
          onStep={() => {
            void engine.stepOnce();
          }}
          onResetRun={handleResetRun}
          onSpeedChange={(stepsPerFrame) => handleLiveChange({ stepsPerFrame })}
          onToggleHints={() => hints.setMuted(!hints.muted)}
          onOpenLearn={() => setLearnTopic(null)}
        />
      )}
      {layoutMode === 'desktop' ? (
        <div className="app-body">
          {controlPanel}
          {canvas}
          {inspector ?? <StatsPanel stats={stats} onOpenLearn={openLearn} />}
        </div>
      ) : layoutMode === 'foldable' ? (
        <div className="app-body">
          {canvas}
          <aside className="side-pane">
            <CompactPaneTabs mode={layoutMode} pane={activePane} onChange={setPane} />
            <div className="side-pane-body">{compactPaneBody}</div>
          </aside>
        </div>
      ) : (
        <div className="app-body">
          {canvas}
          {activePane !== 'world' && (
            <section className="bottom-sheet" aria-label={t('layout.panes')}>
              <div className="bottom-sheet-bar">
                <button type="button" className="secondary" onClick={() => setPane('world')}>
                  {t('layout.closePane')}
                </button>
              </div>
              <div className="bottom-sheet-body">{compactPaneBody}</div>
            </section>
          )}
          <CompactPaneTabs mode={layoutMode} pane={activePane} onChange={setPane} />
        </div>
      )}
      {learnTopic !== undefined && (
        <LearnPanel key={learnTopic ?? 'overview'} initialTopic={learnTopic} onClose={() => setLearnTopic(undefined)} />
      )}
    </div>
  );
}

function slotProblemKey(code: RunSnapshotErrorCode | 'missing' | StorageProblem): string {
  switch (code) {
    case 'missing':
      return 'run.slotMissing';
    case 'quota':
      return 'run.quota';
    case 'unavailable':
      return 'run.storageUnavailable';
    case 'not-json':
    case 'not-object':
    case 'bad-schema':
    case 'unsupported-version':
    case 'bad-params':
    case 'bad-clock':
    case 'bad-rng':
    case 'bad-layout':
    case 'bad-individuals':
    case 'bad-lineage':
      return RUN_SNAPSHOT_ERROR_KEYS[code];
    default: {
      const unexpected: never = code;
      return unexpected;
    }
  }
}

export default App;
