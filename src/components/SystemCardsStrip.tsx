import React from 'react';
import { X } from 'lucide-react';
import type { StarSystemData } from '../data/systems';
import type { BodyTelemetry } from '../engine/OrreryEngine';

interface SystemCardsStripProps {
  system: StarSystemData;
  selectedId: string | null;
  telemetryMap: Record<string, BodyTelemetry>;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export const SystemCardsStrip: React.FC<SystemCardsStripProps> = ({
  system,
  selectedId,
  telemetryMap,
  onSelect,
  onClose,
}) => {
  return (
    <section
      aria-label="System orbital telemetry cards"
      className="pointer-events-auto w-full max-w-[min(1080px,95vw)] rounded-xl border border-slate-700/60 bg-[#090d16]/92 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800/80">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="font-display font-semibold text-slate-100">{system.name} Orbital Telemetry</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-slate-400">Select any card to focus camera</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
          aria-label="Close telemetry cards"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex gap-2.5 overflow-x-auto orrery-scroll px-3.5 py-3">
        {system.bodies.map((body) => {
          const live = telemetryMap[body.id];
          const active = selectedId === body.id;
          return (
            <button
              key={body.id}
              type="button"
              onClick={() => onSelect(body.id)}
              className={`group shrink-0 w-[168px] text-left rounded-lg border px-3 py-2.5 transition-colors cursor-pointer ${
                active
                  ? 'border-amber-400/75 bg-amber-500/10'
                  : 'border-slate-800 bg-[#0d1322]/90 hover:border-slate-600 hover:bg-[#131b2e]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: body.colorHex }}
                />
                <span className="font-display text-[13px] font-semibold text-slate-100 truncate">
                  {body.name}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                {body.classification}
                {body.inHabitableZone ? ' · HZ' : ''}
              </div>

              <div className="mt-2 pt-2 border-t border-slate-800/80 grid grid-cols-2 gap-x-2 gap-y-1 font-mono-tabular text-[11px]">
                <div>
                  <div className="text-[10px] text-slate-500">Radius</div>
                  <div className="text-slate-200">
                    {(live?.radiusAU ?? body.semiMajorAxisAU).toFixed(body.semiMajorAxisAU < 0.2 ? 3 : 2)} AU
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Speed</div>
                  <div className="text-slate-200">{(live?.velocityKmS ?? 0).toFixed(1)} km/s</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Ecc.</div>
                  <div className="text-slate-300">{body.eccentricity.toFixed(3)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Temp</div>
                  <div className="text-slate-300">{Math.round(body.meanTempK)} K</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
