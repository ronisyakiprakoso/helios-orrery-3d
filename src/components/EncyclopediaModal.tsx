import React, { useState } from 'react';
import { X, Compass, Sun, Orbit, Clock } from 'lucide-react';
import { STAR_SYSTEMS, type StarSystemData } from '../data/systems';
import { ASTRONOMY_TIMELINE, SPECTRAL_CLASSES } from '../data/knowledge';
import type { LearnLang } from '../data/education';

interface EncyclopediaModalProps {
  lang: LearnLang;
  onLangChange: (lang: LearnLang) => void;
  onClose: () => void;
  onJumpToPlanet: (systemIdx: number, bodyId: string) => void;
}

type Chapter = 'kepler' | 'habzone' | 'stars' | 'catalog';

export const EncyclopediaModal: React.FC<EncyclopediaModalProps> = ({
  lang,
  onLangChange,
  onClose,
  onJumpToPlanet,
}) => {
  const [chapter, setChapter] = useState<Chapter>('kepler');

  const chapters: { id: Chapter; label: string; icon: React.ReactNode }[] = [
    { id: 'kepler', label: lang === 'id' ? 'Hukum Kepler' : "Kepler's Laws", icon: <Orbit className="w-3.5 h-3.5" /> },
    { id: 'habzone', label: lang === 'id' ? 'Zona Layak Huni' : 'Habitable Zone', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'stars', label: lang === 'id' ? 'Kelas Bintang' : 'Star Classes', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'catalog', label: lang === 'id' ? 'Sejarah & Arsip' : 'Timeline & Atlas', icon: <Clock className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-[#03050a]/78"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'id' ? 'Ensiklopedia Astronomi' : 'Astronomy Encyclopedia'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[900px] max-h-[86vh] flex flex-col rounded-2xl border border-slate-700/70 bg-[#090d16] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-[2px] w-full bg-gradient-to-r from-amber-500 via-teal-400 to-sky-500" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-800">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-50 tracking-tight">
              {lang === 'id' ? 'Ensiklopedia Helios Orrery' : 'Helios Astronomy Encyclopedia'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {lang === 'id'
                ? 'Ringkasan fisika orbit, zona kehidupan, spektrum bintang, dan 25 dunia yang disimulasikan'
                : 'Orbital mechanics, habitable zones, stellar spectra, and all 25 simulated worlds'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center rounded-md border border-slate-700/80 bg-slate-900 p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => onLangChange('id')}
                className={`px-2 py-1 rounded cursor-pointer ${
                  lang === 'id' ? 'bg-amber-500/25 text-amber-200' : 'text-slate-400 hover:text-white'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2 py-1 rounded cursor-pointer ${
                  lang === 'en' ? 'bg-amber-500/25 text-amber-200' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close encyclopedia"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Chapter Navigation */}
        <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-slate-800 bg-[#070b14] overflow-x-auto orrery-scroll">
          {chapters.map((c) => {
            const active = chapter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setChapter(c.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/45'
                    : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
                }`}
              >
                {c.icon}
                {c.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto orrery-scroll px-5 py-5 space-y-5">
          {/* === CHAPTER 1: KEPLER'S LAWS === */}
          {chapter === 'kepler' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-4 space-y-1.5">
                  <div className="text-[11px] font-mono-tabular text-amber-300">01</div>
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    {lang === 'id' ? 'Hukum Orbit Elips' : 'Law of Ellipses'}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {lang === 'id'
                      ? 'Setiap planet bergerak mengelilingi bintang pada lintasan berbentuk elips dengan bintang berada pada salah satu titik fokusnya.'
                      : 'Every planet orbits its star along an ellipse, with the host star positioned at one of the two foci.'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-4 space-y-1.5">
                  <div className="text-[11px] font-mono-tabular text-teal-300">02</div>
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    {lang === 'id' ? 'Hukum Luas Sama' : 'Law of Equal Areas'}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {lang === 'id'
                      ? 'Garis hubung planet dan bintang menyapu luas bidang yang sama dalam selang waktu sama — planet melaju cepat saat dekat bintang (periapsis).'
                      : 'A line joining a planet to its star sweeps out equal areas in equal times — worlds accelerate near periapsis.'}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-4 space-y-1.5">
                  <div className="text-[11px] font-mono-tabular text-sky-300">03</div>
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    {lang === 'id' ? 'Hukum Harmonik' : 'Harmonic Law'}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-300">
                    {lang === 'id'
                      ? 'Kuadrat periode orbit sebanding dengan pangkat tiga jarak rata-rata planet ke bintang (T² ∝ a³ / M★).'
                      : 'The square of a planet’s orbital period scales directly with the cube of its semi-major axis (T² ∝ a³ / M★).'}
                  </p>
                </div>
              </div>

              {/* Visual Eccentricity Comparison SVG */}
              <div className="rounded-xl border border-slate-800 bg-[#070b14] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="font-display text-sm font-semibold text-slate-100">
                    {lang === 'id' ? 'Perbandingan Eksentrisitas Orbit (e)' : 'Orbital Eccentricity Comparison (e)'}
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    {lang === 'id' ? 'e = 0 berarti lingkaran sempurna' : 'e = 0 is a perfect circle'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { name: 'Venus', e: 0.0068, color: '#d8b67c', sysIdx: 0, bodyId: 'venus' },
                    { name: 'Bumi / Earth', e: 0.0167, color: '#4f8fd4', sysIdx: 0, bodyId: 'earth' },
                    { name: 'Merkurius', e: 0.2056, color: '#a19b93', sysIdx: 0, bodyId: 'mercury' },
                    { name: '55 Cancri f', e: 0.305, color: '#5b82ab', sysIdx: 3, bodyId: 'c55-f' },
                  ].map((item) => {
                    const rx = 44;
                    const ry = rx * Math.sqrt(1 - item.e * item.e);
                    const c = rx * item.e;
                    return (
                      <button
                        key={item.bodyId}
                        type="button"
                        onClick={() => {
                          onJumpToPlanet(item.sysIdx, item.bodyId);
                          onClose();
                        }}
                        className="rounded-lg border border-slate-800 bg-[#0d1322] hover:border-amber-400/50 p-3 text-center transition-colors cursor-pointer"
                      >
                        <svg viewBox="0 0 112 100" className="w-full h-[86px]">
                          <ellipse cx={56} cy={50} rx={rx} ry={ry} fill="none" stroke={item.color} strokeWidth="2" opacity="0.85" />
                          <circle cx={56 + c} cy={50} r="4.5" fill="#fbbf24" />
                          <circle cx={56 + rx} cy={50} r="2.8" fill={item.color} />
                        </svg>
                        <div className="text-xs font-medium text-slate-100 mt-1">{item.name}</div>
                        <div className="font-mono-tabular text-[11px] text-amber-300">e = {item.e.toFixed(4)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* === CHAPTER 2: HABITABLE ZONES === */}
          {chapter === 'habzone' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                {lang === 'id'
                  ? 'Zona Layak Huni (Goldilocks Zone) adalah pita jarak di sekitar bintang tempat suhu planet memungkinkan air berada dalam bentuk cair di permukaan. Bintang katai merah yang dingin punya zona layak huni sangat dekat, sementara bintang kuning seperti Matahari berada jauh lebih luas.'
                  : 'The Habitable (Goldilocks) Zone is the orbital band where surface temperatures allow liquid water to persist. Cool red dwarfs host compact close-in habitable bands, while G-type stars like our Sun push them much farther out.'}
              </p>

              <div className="space-y-3">
                {STAR_SYSTEMS.map((sys: StarSystemData, sysIdx) => {
                  const maxR = sys.frameRadius;
                  const hzLeft = (sys.habZoneScene[0] / maxR) * 100;
                  const hzWidth = ((sys.habZoneScene[1] - sys.habZoneScene[0]) / maxR) * 100;

                  return (
                    <div key={sys.id} className="rounded-xl border border-slate-800 bg-[#0d1322] p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-display text-sm font-semibold text-slate-100">{sys.name}</span>
                          <span className="text-xs text-slate-400 ml-2">
                            {sys.star.spectralType} · {sys.star.temperatureK.toLocaleString()} K
                          </span>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-teal-300">
                          {lang === 'id' ? 'Zona Cair:' : 'HZ Band:'} {sys.habZoneAU[0].toFixed(2)}–{sys.habZoneAU[1].toFixed(2)} AU
                        </span>
                      </div>

                      {/* Relative Orbital Track Bar */}
                      <div className="relative h-9 rounded-lg bg-[#070b14] border border-slate-800/80 overflow-hidden flex items-center">
                        {/* Habitable zone shaded band */}
                        <div
                          className="absolute top-0 bottom-0 bg-teal-500/20 border-x border-teal-400/50"
                          style={{ left: `${hzLeft}%`, width: `${hzWidth}%` }}
                        />
                        {/* Host star */}
                        <div
                          className="absolute left-1.5 w-4 h-4 rounded-full"
                          style={{ backgroundColor: sys.star.colorCoreHex }}
                          title={sys.star.name}
                        />
                        {/* Planets plotted along track */}
                        {sys.bodies.map((b) => {
                          const leftPct = Math.min(97, Math.max(8, (b.orreryRadius / maxR) * 100));
                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={() => {
                                onJumpToPlanet(sysIdx, b.id);
                                onClose();
                              }}
                              title={`${b.name} (${b.semiMajorAxisAU} AU)`}
                              style={{ left: `${leftPct}%`, backgroundColor: b.colorHex }}
                              className={`absolute -translate-x-1/2 rounded-full transition-transform hover:scale-150 cursor-pointer ${
                                b.inHabitableZone ? 'w-3.5 h-3.5 ring-2 ring-teal-300' : 'w-2.5 h-2.5'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400">
                {lang === 'id'
                  ? 'Tip: Klik titik planet mana pun pada grafik untuk langsung terbang ke planet tersebut di tampilan 3D.'
                  : 'Tip: Click any planet marker on the track to fly directly to that world in the 3D scene.'}
              </p>
            </div>
          )}

          {/* === CHAPTER 3: SPECTRAL CLASSES === */}
          {chapter === 'stars' && (
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-slate-300">
                {lang === 'id'
                  ? 'Para astronom mengklasifikasikan bintang dari yang paling panas dan biru (O) hingga yang paling dingin dan merah (M). Lebih dari 76% bintang di galaksi kita adalah katai merah kelas M — bintang yang sangat hemat bahan bakar dan bisa hidup ratusan miliar tahun.'
                  : 'Astronomers classify stars from hottest blue giants (O) down to coolest red dwarfs (M). Over 76% of all stars in the Milky Way are M-type red dwarfs capable of burning for hundreds of billions of years.'}
              </p>

              {/* Color Spectrum Bar */}
              <div className="grid grid-cols-7 rounded-xl overflow-hidden border border-slate-700/70">
                {SPECTRAL_CLASSES.map((sp) => (
                  <div
                    key={sp.code}
                    className="p-2.5 text-center flex flex-col items-center gap-1"
                    style={{ backgroundColor: '#0d1322' }}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center font-display font-bold text-slate-950 text-sm"
                      style={{ backgroundColor: sp.color }}
                    >
                      {sp.code}
                    </div>
                    <div className="font-mono-tabular text-[10px] text-slate-200">{sp.tempRange}</div>
                    <div className="text-[10px] text-slate-400">{sp.share}</div>
                    {sp.highlighted && (
                      <div className="text-[10px] font-medium text-amber-300">
                        {sp.code === 'G' ? 'Sol / 55 Cnc' : 'T-1 / K-186'}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto orrery-scroll rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0d1322] text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3 font-medium">{lang === 'id' ? 'Kelas' : 'Class'}</th>
                      <th className="py-2.5 px-3 font-medium">{lang === 'id' ? 'Suhu Permukaan' : 'Temperature'}</th>
                      <th className="py-2.5 px-3 font-medium">{lang === 'id' ? 'Umur Hidup' : 'Lifetime'}</th>
                      <th className="py-2.5 px-3 font-medium">{lang === 'id' ? 'Porsi Galaksi' : 'Share'}</th>
                      <th className="py-2.5 px-3 font-medium">{lang === 'id' ? 'Contoh Bintang' : 'Example'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 bg-[#090d16]">
                    {SPECTRAL_CLASSES.map((sp) => (
                      <tr key={sp.code} className={sp.highlighted ? 'bg-amber-500/8' : ''}>
                        <td className="py-2 px-3 font-display font-semibold text-slate-100">{sp.code}</td>
                        <td className="py-2 px-3 font-mono-tabular text-slate-200">{sp.tempRange}</td>
                        <td className="py-2 px-3 text-slate-300">{sp.lifetime[lang]}</td>
                        <td className="py-2 px-3 font-mono-tabular text-slate-300">{sp.share}</td>
                        <td className="py-2 px-3 text-slate-200">{sp.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* === CHAPTER 4: TIMELINE & CATALOG === */}
          {chapter === 'catalog' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Timeline */}
              <div className="space-y-3">
                <h3 className="font-display text-sm font-semibold text-slate-100">
                  {lang === 'id' ? 'Tonggak Sejarah Astronomi' : 'Milestones in Orbital Astronomy'}
                </h3>
                <div className="space-y-2.5">
                  {ASTRONOMY_TIMELINE.map((ev) => (
                    <div
                      key={ev.year}
                      className="rounded-lg border border-slate-800 bg-[#0d1322] p-3 flex gap-3"
                    >
                      <span className="font-mono-tabular text-xs font-semibold text-amber-300 shrink-0 w-10">
                        {ev.year}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-100">{ev.title[lang]}</div>
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                          {ev.detail[lang]}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* All 25 Cataloged Planets Quick Jump */}
              <div className="space-y-3">
                <h3 className="font-display text-sm font-semibold text-slate-100">
                  {lang === 'id' ? 'Katalog 25 Dunia dalam Simulasi' : 'Catalog of All 25 Simulated Worlds'}
                </h3>
                <div className="space-y-2 max-h-[380px] overflow-y-auto orrery-scroll pr-1">
                  {STAR_SYSTEMS.map((sys, sysIdx) => (
                    <div key={sys.id} className="space-y-1">
                      <div className="text-[11px] font-medium text-amber-300/90 pt-1">
                        {sys.name} · {sys.star.spectralType}
                      </div>
                      {sys.bodies.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            onJumpToPlanet(sysIdx, b.id);
                            onClose();
                          }}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-800/80 bg-[#0d1322] hover:border-amber-400/50 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: b.colorHex }}
                            />
                            <span className="text-xs font-medium text-slate-100 truncate">{b.name}</span>
                          </div>
                          <span className="font-mono-tabular text-[11px] text-slate-400 shrink-0">
                            {b.semiMajorAxisAU.toFixed(b.semiMajorAxisAU < 0.2 ? 3 : 2)} AU · {Math.round(b.meanTempK)} K
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
