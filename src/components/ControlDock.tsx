import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Rewind,
  Tag,
  Compass,
  Sun,
  BookOpen,
  PieChart,
} from 'lucide-react';
import { formatTimeRate, type StarSystemData } from '../data/systems';
import type { LearnLang } from '../data/education';

interface ControlDockProps {
  system: StarSystemData;
  selectedId: string | null;
  lang: LearnLang;
  playing: boolean;
  reverse: boolean;
  timeScale: number;
  showOrbits: boolean;
  showLabels: boolean;
  showHabZone: boolean;
  showFrame: boolean;
  showCards: boolean;
  showKeplerSweep: boolean;
  showLearn: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onTogglePlay: () => void;
  onToggleReverse: () => void;
  onResetEpoch: () => void;
  onTimeScaleChange: (scale: number) => void;
  onSelectBody: (id: string | null) => void;
  onToggleOrbits: () => void;
  onToggleLabels: () => void;
  onToggleHabZone: () => void;
  onToggleFrame: () => void;
  onToggleCards: () => void;
  onToggleKeplerSweep: () => void;
  onToggleLearn: () => void;
}

/** Map slider [0..100] logarithmically onto time scale [0.1 .. 400] */
function sliderToScale(val: number): number {
  const minLog = Math.log10(0.1);
  const maxLog = Math.log10(400);
  const v = Math.pow(10, minLog + (val / 100) * (maxLog - minLog));
  return Math.round(v * 100) / 100;
}

function scaleToSlider(scale: number): number {
  const clamped = Math.max(0.1, Math.min(400, scale));
  const minLog = Math.log10(0.1);
  const maxLog = Math.log10(400);
  return ((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 100;
}

const ToggleButton: React.FC<{
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  title?: string;
}> = ({ active, label, icon, onClick, title }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
      active
        ? 'bg-amber-500/18 text-amber-200 border border-amber-400/40'
        : 'bg-slate-800/60 text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800'
    }`}
  >
    {icon}
    <span className="hidden sm:inline">{label}</span>
  </button>
);

export const ControlDock: React.FC<ControlDockProps> = ({
  system,
  selectedId,
  lang,
  playing,
  reverse,
  timeScale,
  showOrbits,
  showLabels,
  showHabZone,
  showFrame,
  showCards,
  showKeplerSweep,
  showLearn,
  collapsed,
  onToggleCollapse,
  onTogglePlay,
  onToggleReverse,
  onResetEpoch,
  onTimeScaleChange,
  onSelectBody,
  onToggleOrbits,
  onToggleLabels,
  onToggleHabZone,
  onToggleFrame,
  onToggleCards,
  onToggleKeplerSweep,
  onToggleLearn,
}) => {
  const sliderValue = scaleToSlider(timeScale);
  const effectiveRate = system.baseDaysPerSecond * timeScale * (reverse ? -1 : 1);

  return (
    <div className="pointer-events-auto flex flex-col items-center w-full max-w-[min(1080px,95vw)]">
      {/* Collapse / Expand toggle tab pinned to top edge of dock */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="flex items-center gap-1.5 px-3 py-1 rounded-t-lg border border-b-0 border-slate-700/60 bg-[#090d16]/90 text-[11px] font-medium text-slate-300 hover:text-amber-200 transition-colors cursor-pointer whitespace-nowrap"
        aria-expanded={!collapsed}
        title="Toggle controls (H)"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" />
            {lang === 'id' ? 'Tampilkan Kontrol' : 'Show Controls'}
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" />
            {lang === 'id' ? 'Sembunyikan Kontrol' : 'Hide Controls'}
          </>
        )}
      </button>

      {!collapsed && (
        <div className="w-full rounded-xl border border-slate-700/65 bg-[#090d16]/94 shadow-2xl overflow-hidden">
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-amber-400/50 to-transparent" />
          <div className="px-3.5 py-2.5 flex flex-col gap-2">
          {/* Row 1: Time-Scale Playback & Display Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Playback Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onTogglePlay}
                className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
                aria-label={playing ? 'Pause simulation' : 'Play simulation'}
                title={playing ? 'Pause (Space)' : 'Play (Space)'}
              >
                {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>
              <button
                type="button"
                onClick={onToggleReverse}
                className={`flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
                  reverse
                    ? 'border-amber-400/50 bg-amber-500/18 text-amber-200'
                    : 'border-slate-700/70 bg-slate-800/60 text-slate-300 hover:text-white'
                }`}
                aria-label={reverse ? 'Play forward' : 'Reverse time'}
                title="Reverse time direction"
              >
                <Rewind className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onResetEpoch}
                className="flex items-center justify-center w-8 h-8 rounded-lg border border-slate-700/70 bg-slate-800/60 text-slate-300 hover:text-white transition-colors cursor-pointer"
                aria-label="Reset to epoch"
                title="Reset epoch"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Logarithmic Time-Scale Slider */}
            <div className="flex items-center gap-2.5 flex-1 min-w-[180px] max-w-[300px]">
              <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                {lang === 'id' ? 'Laju' : 'Speed'}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={0.5}
                value={sliderValue}
                onChange={(e) => onTimeScaleChange(sliderToScale(Number(e.target.value)))}
                className="orrery-slider flex-1 h-4"
                aria-label="Time-scale playback speed"
              />
              <span className="font-mono-tabular text-[11px] font-medium text-amber-200 w-[72px] text-right whitespace-nowrap shrink-0">
                {reverse ? '-' : ''}
                {formatTimeRate(Math.abs(effectiveRate))}
              </span>
            </div>

            {/* Display Layer Toggles */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <ToggleButton
                active={showOrbits}
                label={lang === 'id' ? 'Orbit' : 'Orbits'}
                icon={<Orbit className="w-3.5 h-3.5" />}
                onClick={onToggleOrbits}
                title="Toggle orbital paths"
              />
              <ToggleButton
                active={showLabels}
                label={lang === 'id' ? 'Label' : 'Labels'}
                icon={<Tag className="w-3.5 h-3.5" />}
                onClick={onToggleLabels}
                title="Toggle body labels"
              />
              <ToggleButton
                active={showHabZone}
                label={lang === 'id' ? 'Zona Huni' : 'Hab Zone'}
                icon={<Sun className="w-3.5 h-3.5" />}
                onClick={onToggleHabZone}
                title="Toggle habitable zone ring"
              />
              <ToggleButton
                active={showFrame}
                label={lang === 'id' ? 'Bingkai' : 'Frame'}
                icon={<Compass className="w-3.5 h-3.5" />}
                onClick={onToggleFrame}
                title="Toggle brass armillary orrery frame"
              />
              <ToggleButton
                active={showKeplerSweep}
                label="Kepler"
                icon={<PieChart className="w-3.5 h-3.5" />}
                onClick={onToggleKeplerSweep}
                title="Toggle 3D Kepler equal-area sweep wedges (K)"
              />
              <ToggleButton
                active={showCards}
                label={lang === 'id' ? 'Kartu' : 'Cards'}
                icon={<LayoutGrid className="w-3.5 h-3.5" />}
                onClick={onToggleCards}
                title="Toggle orbital telemetry card strip (T)"
              />
              <ToggleButton
                active={showLearn}
                label={lang === 'id' ? 'Belajar' : 'Learn'}
                icon={<BookOpen className="w-3.5 h-3.5" />}
                onClick={onToggleLearn}
                title="Open guided tours, size/gravity lab & quiz (L)"
              />
            </div>
          </div>

          {/* Row 2: Quick Planet Focus Selector */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80">
            <div className="flex items-center gap-1.5 overflow-x-auto orrery-scroll min-w-0">
              <button
                type="button"
                onClick={() => onSelectBody(null)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedId === null
                    ? 'bg-slate-200 text-slate-950'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                }`}
              >
                {lang === 'id' ? 'Ikhtisar' : 'Overview'}
              </button>
              <button
                type="button"
                onClick={() => onSelectBody(system.star.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedId === system.star.id
                    ? 'bg-amber-500/22 text-amber-200 border border-amber-400/50'
                    : 'text-slate-300 border border-transparent hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: system.star.colorCoreHex }}
                />
                {system.star.name}
              </button>
              {system.bodies.map((body) => {
                const active = selectedId === body.id;
                return (
                  <button
                    key={body.id}
                    type="button"
                    onClick={() => onSelectBody(body.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-500/22 text-amber-200 border border-amber-400/50'
                        : 'text-slate-300 border border-transparent hover:text-white hover:bg-slate-800/70'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: body.colorHex }}
                    />
                    {body.name.replace('TRAPPIST-1', 'T-1 ').replace('Kepler-186', 'K-186 ').replace(/55 Cancri ([a-f]) \(.+\)/, '$1')}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono-tabular text-slate-500 whitespace-nowrap shrink-0 pl-2 border-l border-slate-800">
              <span>Space</span>
              <span aria-hidden="true">·</span>
              <span>K</span>
              <span aria-hidden="true">·</span>
              <span>L</span>
              <span aria-hidden="true">·</span>
              <span>E</span>
              <span aria-hidden="true">·</span>
              <span>Esc</span>
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
};
