/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Library } from 'lucide-react';
import { STAR_SYSTEMS, type StarSystemData } from './data/systems';
import {
  OrreryEngine,
  type EngineTelemetrySnapshot,
} from './engine/OrreryEngine';
import { ControlDock } from './components/ControlDock';
import { TelemetryCard } from './components/TelemetryCard';
import { SystemCardsStrip } from './components/SystemCardsStrip';
import { LearnPanel } from './components/LearnPanel';
import { EncyclopediaModal } from './components/EncyclopediaModal';
import type { LearnLang, TourStop } from './data/education';

function formatEpochOffset(days: number): string {
  const sign = days >= 0 ? '+' : '-';
  const abs = Math.abs(days);
  if (abs < 365.25) return `T${sign}${abs.toFixed(1)} d`;
  return `T${sign}${(abs / 365.256).toFixed(2)} yr`;
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<OrreryEngine | null>(null);

  const [systemIndex, setSystemIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playing, setPlaying] = useState(true);
  const [reverse, setReverse] = useState(false);
  const [timeScale, setTimeScale] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showHabZone, setShowHabZone] = useState(true);
  const [showFrame, setShowFrame] = useState(true);
  const [showKeplerSweep, setShowKeplerSweep] = useState(false);
  const [showCards, setShowCards] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [showEncyclopedia, setShowEncyclopedia] = useState(false);
  const [lang, setLang] = useState<LearnLang>('id');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<EngineTelemetrySnapshot>({
    elapsedDays: 0,
    bodies: {},
  });

  const activeSystem: StarSystemData = STAR_SYSTEMS[systemIndex];

  // Ordered list of focusable IDs (star + planets) for prev/next cycling
  const focusOrder = useMemo(
    () => [activeSystem.star.id, ...activeSystem.bodies.map((b) => b.id)],
    [activeSystem],
  );

  // Initialize Three.js engine once outside React re-renders
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    try {
      const engine = new OrreryEngine(mount, {
        onSelectBody: (id) => setSelectedId(id),
        onTelemetry: (snap) => setTelemetry(snap),
        onWebGLContextLost: (lost) => {
          setWebglError(lost ? 'WebGL graphics context was lost. Please reload to restore the 3D view.' : null);
        },
      });
      engineRef.current = engine;
      return () => {
        engine.dispose();
        engineRef.current = null;
      };
    } catch (err) {
      setWebglError(
        err instanceof Error ? err.message : 'Unable to initialize WebGL 3D rendering on this device.',
      );
      return undefined;
    }
  }, []);

  // Push UI settings cleanly to the running engine
  useEffect(() => {
    engineRef.current?.updateSettings({
      playing,
      reverse,
      timeScale,
      showOrbits,
      showLabels,
      showHabZone,
      showFrame,
      showKeplerSweep,
    });
  }, [playing, reverse, timeScale, showOrbits, showLabels, showHabZone, showFrame, showKeplerSweep]);

  const handleSelectSystem = useCallback((idx: number) => {
    setSystemIndex(idx);
    setSelectedId(null);
    engineRef.current?.loadSystem(STAR_SYSTEMS[idx], false);
  }, []);

  const handleSelectBody = useCallback((id: string | null) => {
    setSelectedId(id);
    engineRef.current?.focusBody(id);
  }, []);

  const handlePrevBody = useCallback(() => {
    if (focusOrder.length === 0) return;
    const idx = selectedId ? focusOrder.indexOf(selectedId) : 0;
    const nextIdx = (idx - 1 + focusOrder.length) % focusOrder.length;
    handleSelectBody(focusOrder[nextIdx]);
  }, [focusOrder, selectedId, handleSelectBody]);

  const handleNextBody = useCallback(() => {
    if (focusOrder.length === 0) return;
    const idx = selectedId ? focusOrder.indexOf(selectedId) : -1;
    const nextIdx = (idx + 1) % focusOrder.length;
    handleSelectBody(focusOrder[nextIdx]);
  }, [focusOrder, selectedId, handleSelectBody]);

  const handleResetEpoch = useCallback(() => {
    engineRef.current?.resetEpoch();
  }, []);

  const handleApplyTourSettings = useCallback((stop: TourStop) => {
    if (stop.enableHabZone !== undefined) setShowHabZone(stop.enableHabZone);
    if (stop.enableKeplerSweep !== undefined) setShowKeplerSweep(stop.enableKeplerSweep);
    if (stop.recommendedTimeScale !== undefined) setTimeScale(stop.recommendedTimeScale);
    setPlaying(true);
  }, []);

  const handleEnableSweepHint = useCallback(
    (bodyId: string | null, enableSweep?: boolean) => {
      if (bodyId) handleSelectBody(bodyId);
      if (enableSweep) setShowKeplerSweep(true);
    },
    [handleSelectBody],
  );

  const handleJumpToPlanet = useCallback(
    (sysIdx: number, bodyId: string) => {
      if (sysIdx !== systemIndex) {
        setSystemIndex(sysIdx);
        engineRef.current?.loadSystem(STAR_SYSTEMS[sysIdx], true);
      }
      setSelectedId(bodyId);
      // Slight defer if system just switched so target world matrices are ready
      window.setTimeout(() => {
        engineRef.current?.focusBody(bodyId);
      }, 20);
    },
    [systemIndex],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'Escape') {
        if (showEncyclopedia) setShowEncyclopedia(false);
        else handleSelectBody(null);
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((c) => !c);
      } else if (e.key === 't' || e.key === 'T') {
        setShowCards((c) => !c);
      } else if (e.key === 'k' || e.key === 'K') {
        setShowKeplerSweep((s) => !s);
      } else if (e.key === 'l' || e.key === 'L') {
        setShowLearn((s) => !s);
      } else if (e.key === 'e' || e.key === 'E') {
        setShowEncyclopedia((s) => !s);
      } else if (e.key === 'ArrowRight') {
        handleNextBody();
      } else if (e.key === 'ArrowLeft') {
        handlePrevBody();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectBody, handleNextBody, handlePrevBody, showEncyclopedia]);

  const labelRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      engineRef.current?.registerLabelElement(id, el);
    },
    [],
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#05070d]">
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 w-full h-full z-0"
        aria-label="Interactive 3D orbital orrery viewport"
      />

      {/* WebGL Error Fallback */}
      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070d] p-6">
          <div className="max-w-md rounded-xl border border-slate-700 bg-[#0d1322] p-6 text-center">
            <h1 className="font-display text-xl font-semibold text-slate-100">3D View Unavailable</h1>
            <p className="mt-2 text-sm text-slate-400">{webglError}</p>
          </div>
        </div>
      )}

      {/* Projected 2D Semantic Labels Overlay (coordinates mutated directly in RAF loop) */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        <button
          ref={labelRef(activeSystem.star.id)}
          type="button"
          onClick={() => handleSelectBody(activeSystem.star.id)}
          style={{ opacity: 0, position: 'absolute', left: 0, top: 0 }}
          className={`px-1.5 py-0.5 rounded text-[11px] font-medium tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
            selectedId === activeSystem.star.id
              ? 'text-amber-200 bg-[#090d16]/85 border border-amber-400/60'
              : 'text-amber-100/90 hover:text-amber-200 bg-[#090d16]/60'
          }`}
        >
          {activeSystem.star.name}
        </button>

        {activeSystem.bodies.map((body) => {
          const isSelected = selectedId === body.id;
          return (
            <button
              key={body.id}
              ref={labelRef(body.id)}
              type="button"
              onClick={() => handleSelectBody(body.id)}
              style={{ opacity: 0, position: 'absolute', left: 0, top: 0 }}
              className={`px-1.5 py-0.5 rounded text-[11px] font-medium tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                isSelected
                  ? 'text-amber-200 bg-[#090d16]/90 border border-amber-400/65'
                  : 'text-slate-200/90 hover:text-white bg-[#090d16]/55'
              }`}
            >
              {body.name}
            </button>
          );
        })}
      </div>

      {/* Top HUD Bar: Wordmark + System Switcher + Encyclopedia */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-wrap items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        {/* Refined Title & Observatory Emblem */}
        <div className="pointer-events-auto flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg border border-amber-400/35 bg-[#090d16]/90 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="3" fill="#f59e0b" stroke="none" />
              <ellipse cx="12" cy="12" rx="9" ry="4.5" stroke="#fcd34d" strokeWidth="1.3" transform="rotate(-22 12 12)" />
              <circle cx="19.5" cy="9.2" r="1.4" fill="#5eead4" stroke="none" />
            </svg>
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-50 leading-none whitespace-nowrap">
              Helios Orrery
            </h1>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 whitespace-nowrap">
              <span className="text-slate-200">{activeSystem.name}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="hidden md:inline">{activeSystem.subtitle}</span>
              <span aria-hidden="true" className="hidden md:inline text-slate-600">·</span>
              <span className="font-mono-tabular text-amber-300/90">
                {formatEpochOffset(telemetry.elapsedDays)}
              </span>
            </div>
          </div>
        </div>

        {/* Right Header Controls: Star System Switcher + Encyclopedia Button */}
        <div className="pointer-events-auto flex items-center gap-2 flex-wrap justify-end">
          <nav
            aria-label="Star system selector"
            className="flex items-center gap-1 p-1 rounded-lg border border-slate-700/65 bg-[#090d16]/92"
          >
            {STAR_SYSTEMS.map((sys, idx) => {
              const active = idx === systemIndex;
              return (
                <button
                  key={sys.id}
                  type="button"
                  onClick={() => handleSelectSystem(idx)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    active
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/45'
                      : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  {sys.shortName}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setShowEncyclopedia(true)}
            title={lang === 'id' ? 'Buka Ensiklopedia (E)' : 'Open Encyclopedia (E)'}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-400/40 bg-[#090d16]/92 text-xs font-medium text-amber-200 hover:bg-amber-500/18 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Library className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'id' ? 'Ensiklopedia' : 'Encyclopedia'}</span>
          </button>
        </div>
      </header>

      {/* Learning Lab Panel (Top-Left below header when open) */}
      {showLearn && (
        <div className="pointer-events-none fixed top-[68px] left-4 sm:left-5 z-20">
          <LearnPanel
            system={activeSystem}
            selectedId={selectedId}
            lang={lang}
            onLangChange={setLang}
            onClose={() => setShowLearn(false)}
            onFocusBody={handleSelectBody}
            onApplyTourSettings={handleApplyTourSettings}
            onEnableSweepHint={handleEnableSweepHint}
          />
        </div>
      )}

      {/* Focused Body Telemetry Card (Top-Right flank only when user focuses a body) */}
      {selectedId && (
        <div className="pointer-events-none fixed top-[68px] right-4 sm:right-5 z-20 flex justify-end">
          <TelemetryCard
            system={activeSystem}
            selectedId={selectedId}
            lang={lang}
            bodyTelemetry={telemetry.bodies[selectedId]}
            onSelect={handleSelectBody}
            onPrev={handlePrevBody}
            onNext={handleNextBody}
          />
        </div>
      )}

      {/* Astronomy Encyclopedia Overlay */}
      {showEncyclopedia && (
        <EncyclopediaModal
          lang={lang}
          onLangChange={setLang}
          onClose={() => setShowEncyclopedia(false)}
          onJumpToPlanet={handleJumpToPlanet}
        />
      )}

      {/* Bottom Unified Dock & Optional Comparison Card Strip */}
      <div className="pointer-events-none fixed bottom-3.5 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 w-full flex flex-col items-center gap-2.5 px-3">
        {showCards && !dockCollapsed && (
          <SystemCardsStrip
            system={activeSystem}
            selectedId={selectedId}
            telemetryMap={telemetry.bodies}
            onSelect={(id) => handleSelectBody(id)}
            onClose={() => setShowCards(false)}
          />
        )}

        <ControlDock
          system={activeSystem}
          selectedId={selectedId}
          lang={lang}
          playing={playing}
          reverse={reverse}
          timeScale={timeScale}
          showOrbits={showOrbits}
          showLabels={showLabels}
          showHabZone={showHabZone}
          showFrame={showFrame}
          showCards={showCards}
          showKeplerSweep={showKeplerSweep}
          showLearn={showLearn}
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((c) => !c)}
          onTogglePlay={() => setPlaying((p) => !p)}
          onToggleReverse={() => setReverse((r) => !r)}
          onResetEpoch={handleResetEpoch}
          onTimeScaleChange={setTimeScale}
          onSelectBody={handleSelectBody}
          onToggleOrbits={() => setShowOrbits((o) => !o)}
          onToggleLabels={() => setShowLabels((l) => !l)}
          onToggleHabZone={() => setShowHabZone((h) => !h)}
          onToggleFrame={() => setShowFrame((f) => !f)}
          onToggleCards={() => setShowCards((c) => !c)}
          onToggleKeplerSweep={() => setShowKeplerSweep((s) => !s)}
          onToggleLearn={() => setShowLearn((s) => !s)}
        />
      </div>
    </div>
  );
}
