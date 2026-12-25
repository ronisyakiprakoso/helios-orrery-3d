import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Orbit, Layers, Sparkles } from 'lucide-react';
import type { CelestialBodyData, StarSystemData } from '../data/systems';
import type { BodyTelemetry } from '../engine/OrreryEngine';
import type { LearnLang } from '../data/education';
import { getDossierFallback } from '../data/knowledge';

interface TelemetryCardProps {
  system: StarSystemData;
  selectedId: string;
  lang: LearnLang;
  bodyTelemetry?: BodyTelemetry;
  onSelect: (id: string | null) => void;
  onPrev: () => void;
  onNext: () => void;
}

type DossierTab = 'orbit' | 'structure' | 'facts';

function formatPeriod(days: number, lang: LearnLang): string {
  if (days < 2) return `${(days * 24).toFixed(2)} ${lang === 'id' ? 'jam' : 'hr'}`;
  if (days < 730) return `${days.toFixed(days < 30 ? 2 : 1)} ${lang === 'id' ? 'hari' : 'd'}`;
  return `${(days / 365.256).toFixed(2)} ${lang === 'id' ? 'thn' : 'yr'}`;
}

function formatTemp(tempK: number): string {
  const c = tempK - 273.15;
  return `${Math.round(tempK)} K (${c >= 0 ? '+' : ''}${Math.round(c)} °C)`;
}

function formatLightTime(au: number, lang: LearnLang): string {
  const sec = au * 499.005;
  if (sec < 60) return `${sec.toFixed(1)} ${lang === 'id' ? 'dtk' : 's'}`;
  if (sec < 3600) return `${(sec / 60).toFixed(1)} ${lang === 'id' ? 'mnt' : 'min'}`;
  return `${(sec / 3600).toFixed(2)} ${lang === 'id' ? 'jam' : 'hr'}`;
}

/** Mini SVG schematic depicting the body's real Keplerian orbital ellipse and live true anomaly */
function OrbitDiagram({
  body,
  trueAnomalyDeg,
  starColor,
}: {
  body: CelestialBodyData;
  trueAnomalyDeg: number;
  starColor: string;
}) {
  const w = 248;
  const h = 88;
  const cx = w / 2;
  const cy = h / 2;

  const e = Math.min(0.65, body.eccentricity);
  const a = 80;
  const b = a * Math.sqrt(1 - e * e);
  const c = a * e;

  const focusX = cx + c;
  const rad = (trueAnomalyDeg * Math.PI) / 180;
  const r = (a * (1 - e * e)) / (1 + e * Math.cos(rad));
  const ry = Math.max(14, b * 0.42);
  const yScale = ry / Math.max(0.001, b);
  const px = focusX + r * Math.cos(rad);
  const py = cy - r * Math.sin(rad) * yScale;

  const periX = cx + a;
  const apoX = cx - a;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-[86px] block rounded-lg border border-slate-700/50 bg-[#070b14]"
      aria-label={`Keplerian orbit diagram for ${body.name}`}
    >
      <line x1={apoX - 10} y1={cy} x2={periX + 10} y2={cy} stroke="rgba(148,163,184,0.16)" strokeWidth="1" />
      <line x1={cx} y1={cy - ry - 6} x2={cx} y2={cy + ry + 6} stroke="rgba(148,163,184,0.12)" strokeWidth="1" />

      <ellipse
        cx={cx}
        cy={cy}
        rx={a}
        ry={ry}
        fill="none"
        stroke="rgba(148,163,184,0.4)"
        strokeWidth="1.25"
      />

      <line
        x1={focusX}
        y1={cy}
        x2={px}
        y2={py}
        stroke="rgba(245,158,11,0.72)"
        strokeWidth="1.15"
        strokeDasharray="2.5 2"
      />
      <circle cx={periX} cy={cy} r="2" fill="rgba(245,158,11,0.75)" />
      <circle cx={apoX} cy={cy} r="2" fill="rgba(45,212,191,0.75)" />
      <circle cx={focusX} cy={cy} r="4.4" fill={starColor} />
      <circle cx={px} cy={py} r="4.2" fill={body.colorHex} stroke="#0b101b" strokeWidth="1.5" />

      <text x={apoX - 5} y={cy - 6} fill="rgba(94,234,212,0.8)" fontSize="7.5" textAnchor="end" fontFamily="IBM Plex Mono, monospace">
        Apo
      </text>
      <text x={periX + 5} y={cy - 6} fill="rgba(251,191,36,0.85)" fontSize="7.5" textAnchor="start" fontFamily="IBM Plex Mono, monospace">
        Per
      </text>
      <text x="8" y="13" fill="rgba(148,163,184,0.72)" fontSize="8" fontFamily="IBM Plex Mono, monospace">
        e = {body.eccentricity.toFixed(4)}
      </text>
      <text x={w - 8} y="13" fill="rgba(245,158,11,0.92)" fontSize="8" textAnchor="end" fontFamily="IBM Plex Mono, monospace">
        ν = {trueAnomalyDeg.toFixed(1)}°
      </text>
    </svg>
  );
}

/** SVG concentric planetary interior cross-section cutaway */
function InteriorCutaway({
  layers,
  lang,
}: {
  layers: { name: { id: string; en: string }; radiusFraction: number; color: string; note: { id: string; en: string } }[];
  lang: LearnLang;
}) {
  const sorted = [...layers].sort((a, b) => b.radiusFraction - a.radiusFraction);
  const cx = 56;
  const cy = 54;
  const maxR = 44;

  return (
    <div className="space-y-2.5">
      <div className="rounded-lg border border-slate-700/50 bg-[#070b14] p-2 flex items-center gap-3">
        <svg viewBox="0 0 112 108" className="w-[100px] h-[96px] shrink-0">
          {sorted.map((layer, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={Math.max(4, layer.radiusFraction * maxR)}
              fill={layer.color}
              stroke="#070b14"
              strokeWidth="1.2"
            />
          ))}
          {/* Cutaway radial divider */}
          <line x1={cx} y1={cy} x2={cx + maxR} y2={cy} stroke="rgba(7,11,20,0.65)" strokeWidth="1.2" />
          <line x1={cx} y1={cy} x2={cx} y2={cy - maxR} stroke="rgba(7,11,20,0.65)" strokeWidth="1.2" />
        </svg>

        <div className="flex-1 min-w-0 space-y-1.5">
          {sorted.map((layer, i) => (
            <div key={i} className="flex items-start gap-1.5 text-[11px] leading-tight">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0 mt-0.5"
                style={{ backgroundColor: layer.color }}
              />
              <div className="min-w-0">
                <div className="font-medium text-slate-100 truncate">{layer.name[lang]}</div>
                <div className="text-[10px] text-slate-400">{layer.note[lang]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TelemetryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-1.5 border-b border-slate-800/70">
      <span className="text-[11px] text-slate-400 leading-tight">{label}</span>
      <span className="text-[12px] font-mono-tabular font-medium text-slate-100 leading-tight">
        {value}
      </span>
    </div>
  );
}

export const TelemetryCard: React.FC<TelemetryCardProps> = ({
  system,
  selectedId,
  lang,
  bodyTelemetry,
  onSelect,
  onPrev,
  onNext,
}) => {
  const [tab, setTab] = useState<DossierTab>('orbit');

  const isStar = selectedId === system.star.id;
  const planet = isStar ? undefined : system.bodies.find((b) => b.id === selectedId);
  if (!isStar && !planet) return null;

  const dossier = isStar
    ? getDossierFallback(system.star.id, `${system.star.spectralType} Star`, 'H / He Plasma', lang)
    : getDossierFallback(planet!.id, planet!.classification, planet!.atmosphere, lang);

  const curAU = bodyTelemetry?.radiusAU ?? planet?.semiMajorAxisAU ?? 0;
  const periAU = planet ? planet.semiMajorAxisAU * (1 - planet.eccentricity) : 0;
  const apoAU = planet ? planet.semiMajorAxisAU * (1 + planet.eccentricity) : 0;

  return (
    <aside
      aria-label="Orbital telemetry details"
      className="pointer-events-auto w-[312px] max-w-[calc(100vw-24px)] rounded-xl border border-slate-700/65 bg-[#090d16]/94 text-slate-100 shadow-2xl overflow-hidden"
    >
      {/* Top Color Hairline */}
      <div
        className="h-[2px] w-full"
        style={{
          background: `linear-gradient(90deg, ${isStar ? system.star.colorCoronaHex : planet!.colorHex}, rgba(245,158,11,0.18))`,
        }}
      />

      {/* Header */}
      <div className="flex items-start justify-between gap-2 px-4 pt-3 pb-2.5 border-b border-slate-800/80">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold tracking-tight text-slate-50 truncate">
            {isStar ? system.star.name : planet!.name}
          </h2>
          <p className="text-[11px] text-slate-400 mt-0.5 truncate">
            {isStar
              ? `${system.star.spectralType} ${lang === 'id' ? 'Bintang Induk' : 'Host Star'} · ${system.distanceLightYears}`
              : `${planet!.classification}${
                  planet!.inHabitableZone
                    ? lang === 'id'
                      ? ' · Zona Layak Huni'
                      : ' · Habitable Zone'
                    : ''
                }${planet!.discoveryYear ? ` · ${planet!.discoveryYear}` : ''}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer"
          aria-label="Return to system overview"
          title="Overview (Esc)"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Dossier Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1.5 border-b border-slate-800/80 bg-[#070b14]">
        <button
          type="button"
          onClick={() => setTab('orbit')}
          className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
            tab === 'orbit'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
              : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
          }`}
        >
          <Orbit className="w-3.5 h-3.5" />
          Orbit
        </button>
        <button
          type="button"
          onClick={() => setTab('structure')}
          className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
            tab === 'structure'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
              : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Struktur' : 'Interior'}
        </button>
        <button
          type="button"
          onClick={() => setTab('facts')}
          className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
            tab === 'facts'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
              : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Fakta' : 'Dossier'}
        </button>
      </div>

      {/* Tab Body */}
      <div className="px-4 py-3 space-y-3 max-h-[calc(100vh-268px)] overflow-y-auto orrery-scroll">
        {/* === ORBIT TAB === */}
        {tab === 'orbit' && (
          <>
            {isStar ? (
              <>
                <p className="text-xs italic text-amber-200/90 leading-relaxed">
                  {dossier.tagline[lang]}
                </p>
                <div className="grid grid-cols-2 gap-x-3">
                  <TelemetryRow label={lang === 'id' ? 'Suhu Efektif' : 'Effective Temp'} value={`${system.star.temperatureK.toLocaleString()} K`} />
                  <TelemetryRow label={lang === 'id' ? 'Kelas Spektrum' : 'Spectral Class'} value={system.star.spectralType} />
                  <TelemetryRow label={lang === 'id' ? 'Massa' : 'Mass'} value={`${system.star.massSolar.toFixed(3)} M☉`} />
                  <TelemetryRow label={lang === 'id' ? 'Radius' : 'Radius'} value={`${system.star.radiusSolar.toFixed(3)} R☉`} />
                  <TelemetryRow label={lang === 'id' ? 'Luminositas' : 'Luminosity'} value={`${system.star.luminositySolar.toFixed(4)} L☉`} />
                  <TelemetryRow label={lang === 'id' ? 'Jarak' : 'Distance'} value={system.star.distanceLightYears} />
                  <TelemetryRow
                    label={lang === 'id' ? 'Zona Layak Huni' : 'Habitable Zone'}
                    value={`${system.habZoneAU[0].toFixed(2)}–${system.habZoneAU[1].toFixed(2)} AU`}
                  />
                  <TelemetryRow
                    label={lang === 'id' ? 'Rotasi Ekuator' : 'Rotation'}
                    value={dossier.dayLengthLabel[lang]}
                  />
                </div>
              </>
            ) : (
              <>
                <OrbitDiagram
                  body={planet!}
                  trueAnomalyDeg={bodyTelemetry?.trueAnomalyDeg ?? planet!.meanAnomalyEpochDeg}
                  starColor={system.star.colorCoreHex}
                />

                <div className="grid grid-cols-2 gap-x-3">
                  <TelemetryRow
                    label={lang === 'id' ? 'Jarak Live' : 'Live Distance'}
                    value={`${curAU.toFixed(planet!.semiMajorAxisAU < 0.2 ? 4 : 3)} AU`}
                  />
                  <TelemetryRow
                    label={lang === 'id' ? 'Kecepatan Orbit' : 'Orbital Velocity'}
                    value={`${(bodyTelemetry?.velocityKmS ?? 0).toFixed(2)} km/s`}
                  />
                  <TelemetryRow
                    label={lang === 'id' ? 'Waktu Cahaya' : 'Light Travel Time'}
                    value={formatLightTime(curAU, lang)}
                  />
                  <TelemetryRow
                    label={lang === 'id' ? 'Periode Orbit' : 'Orbital Period'}
                    value={formatPeriod(planet!.orbitalPeriodDays, lang)}
                  />
                  <TelemetryRow
                    label="Periapsis / Apoapsis"
                    value={`${periAU.toFixed(periAU < 0.2 ? 3 : 2)} / ${apoAU.toFixed(apoAU < 0.2 ? 3 : 2)} AU`}
                  />
                  <TelemetryRow
                    label={lang === 'id' ? 'Inklinasi / Miring' : 'Inclination / Tilt'}
                    value={`${planet!.inclinationDeg.toFixed(1)}° / ${planet!.axialTiltDeg.toFixed(1)}°`}
                  />
                  <TelemetryRow
                    label={lang === 'id' ? 'Radius / Massa' : 'Radius / Mass'}
                    value={`${planet!.radiusEarth.toFixed(2)} R⊕ · ${planet!.massEarth < 1 ? planet!.massEarth.toFixed(2) : planet!.massEarth.toFixed(1)} M⊕`}
                  />
                  <TelemetryRow
                    label={lang === 'id' ? 'Gravitasi / Suhu' : 'Gravity / Temp'}
                    value={`${planet!.gravityG.toFixed(2)} g · ${Math.round(planet!.meanTempK)} K`}
                  />
                </div>
              </>
            )}
          </>
        )}

        {/* === STRUCTURE TAB === */}
        {tab === 'structure' && (
          <>
            <div>
              <div className="text-[11px] font-medium text-slate-300 mb-1.5">
                {lang === 'id' ? 'Penampang Lapisan Internal' : 'Interior Cross-Section'}
              </div>
              <InteriorCutaway layers={dossier.layers} lang={lang} />
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="font-medium text-slate-300">
                  {isStar
                    ? lang === 'id'
                      ? 'Komposisi Plasma'
                      : 'Plasma Composition'
                    : lang === 'id'
                      ? 'Komposisi Atmosfer'
                      : 'Atmospheric Mix'}
                </span>
                <span className="text-slate-400">{formatTemp(isStar ? system.star.temperatureK : planet!.meanTempK)}</span>
              </div>

              {/* Stacked Composition Bar */}
              <div className="flex h-3 w-full rounded overflow-hidden border border-slate-700/60 bg-slate-900">
                {dossier.composition.map((gas, i) => (
                  <div
                    key={i}
                    style={{ width: `${gas.percent}%`, backgroundColor: gas.color }}
                    title={`${gas.formula}: ${gas.percent}%`}
                  />
                ))}
              </div>

              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[11px] font-mono-tabular">
                {dossier.composition.map((gas, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 text-slate-300">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: gas.color }} />
                    {gas.formula} <span className="text-slate-400">{gas.percent}%</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
              {lang === 'id' ? 'Panjang 1 Hari:' : 'Day Length:'}{' '}
              <span className="text-slate-200 font-medium">{dossier.dayLengthLabel[lang]}</span>
            </div>
          </>
        )}

        {/* === FACTS / DOSSIER TAB === */}
        {tab === 'facts' && (
          <>
            <p className="text-xs font-medium text-amber-200/95 leading-snug">
              {dossier.tagline[lang]}
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              {isStar ? system.star.summary : planet!.summary}
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              {dossier.surfaceNote[lang]}
            </p>

            <div className="rounded-lg border border-teal-500/30 bg-teal-500/10 p-2.5">
              <div className="text-[10px] font-medium text-teal-300 mb-0.5">
                {lang === 'id' ? 'Tahukah Kamu?' : 'Key Record'}
              </div>
              <p className="text-xs text-slate-100 leading-relaxed">
                {dossier.highlightFact[lang]}
              </p>
            </div>

            {!isStar && planet!.moons && planet!.moons.length > 0 && (
              <div className="text-[11px] text-slate-400">
                {lang === 'id' ? 'Bulan Utama:' : 'Major Moons:'}{' '}
                <span className="text-slate-200">
                  {planet!.moons.map((m) => m.name).join(' · ')}
                </span>
              </div>
            )}

            <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
              {lang === 'id' ? 'Misi / Teleskop:' : 'Missions & Telescopes:'}{' '}
              <span className="text-slate-200">{dossier.missions.join(' · ')}</span>
            </div>
          </>
        )}
      </div>

      {/* Prev / Next / Overview Navigation */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-slate-800/80 bg-[#070b14]">
        <button
          type="button"
          onClick={onPrev}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev
        </button>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {lang === 'id' ? 'Ikhtisar' : 'Overview'}
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
};
