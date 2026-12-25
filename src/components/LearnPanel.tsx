import React, { useMemo, useState, useEffect } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  FlaskConical,
  HelpCircle,
  RotateCcw,
  Sparkles,
  X,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { CelestialBodyData, StarSystemData } from '../data/systems';
import {
  QUIZ_QUESTIONS,
  SYSTEM_TOURS,
  type LearnLang,
  type TourStop,
} from '../data/education';

export type LearnTab = 'tour' | 'lab' | 'quiz';

interface LearnPanelProps {
  system: StarSystemData;
  selectedId: string | null;
  lang: LearnLang;
  onLangChange: (lang: LearnLang) => void;
  onClose: () => void;
  onFocusBody: (id: string | null) => void;
  onApplyTourSettings: (stop: TourStop) => void;
  onEnableSweepHint: (bodyId: string | null, enableSweep?: boolean) => void;
}

const EARTH_JUMP_M = 0.5;

export const LearnPanel: React.FC<LearnPanelProps> = ({
  system,
  selectedId,
  lang,
  onLangChange,
  onClose,
  onFocusBody,
  onApplyTourSettings,
  onEnableSweepHint,
}) => {
  const [tab, setTab] = useState<LearnTab>('tour');
  const [tourIdx, setTourIdx] = useState(0);

  // Interactive Lab state
  const [earthWeightKg, setEarthWeightKg] = useState(60);
  const [earthAgeYr, setEarthAgeYr] = useState(18);
  const [labBodyId, setLabBodyId] = useState<string>(system.bodies[2]?.id ?? system.bodies[0].id);

  // Interactive Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // Reset tour index & default lab target when switching star system
  useEffect(() => {
    setTourIdx(0);
    setLabBodyId(system.bodies.find((b) => b.inHabitableZone)?.id ?? system.bodies[0].id);
  }, [system.id, system.bodies]);

  // Keep Lab body synced when user clicks a planet in 3D
  useEffect(() => {
    if (selectedId && system.bodies.some((b) => b.id === selectedId)) {
      setLabBodyId(selectedId);
    }
  }, [selectedId, system.bodies]);

  const tourStops = SYSTEM_TOURS[system.id];
  const currentStop = tourStops[Math.min(tourIdx, tourStops.length - 1)];

  const labBody: CelestialBodyData = useMemo(
    () => system.bodies.find((b) => b.id === labBodyId) ?? system.bodies[0],
    [system.bodies, labBodyId],
  );

  // Prioritize questions for the active system first, then remaining systems
  const orderedQuestions = useMemo(() => {
    const local = QUIZ_QUESTIONS.filter((q) => q.systemId === system.id);
    const others = QUIZ_QUESTIONS.filter((q) => q.systemId !== system.id);
    return [...local, ...others];
  }, [system.id]);

  const currentQuestion = orderedQuestions[Math.min(quizIdx, orderedQuestions.length - 1)];

  const handleGoTour = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(tourStops.length - 1, nextIdx));
    setTourIdx(clamped);
    const stop = tourStops[clamped];
    onFocusBody(stop.bodyId);
    onApplyTourSettings(stop);
  };

  const handlePickAnswer = (idx: number) => {
    if (pickedOption !== null) return;
    setPickedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIdx + 1 >= orderedQuestions.length) {
      setQuizDone(true);
    } else {
      setQuizIdx((i) => i + 1);
      setPickedOption(null);
    }
  };

  const handleRestartQuiz = () => {
    setQuizIdx(0);
    setPickedOption(null);
    setCorrectCount(0);
    setQuizDone(false);
  };

  // Calculations for Lab tab
  const localWeightKg = earthWeightKg * labBody.gravityG;
  const localJumpM = EARTH_JUMP_M / Math.max(0.05, labBody.gravityG);
  const localAgeYears = (earthAgeYr * 365.256) / labBody.orbitalPeriodDays;

  // Kepler's 3rd law check: T_yr^2 vs a_AU^3 / M_solar
  const tYears = labBody.orbitalPeriodDays / 365.256;
  const tSquared = tYears * tYears;
  const aCubedOverM = Math.pow(labBody.semiMajorAxisAU, 3) / system.hostMassSolar;

  // Size comparator scaling (SVG)
  const maxR = Math.max(1, labBody.radiusEarth);
  const earthDrawR = Math.max(7, Math.min(34, (1 / maxR) * 34));
  const bodyDrawR = Math.max(7, Math.min(34, (labBody.radiusEarth / maxR) * 34));

  return (
    <aside
      aria-label={lang === 'id' ? 'Panel Mode Belajar' : 'Learning Lab Panel'}
      className="pointer-events-auto w-[316px] max-w-[calc(100vw-24px)] rounded-xl border border-slate-700/60 bg-[#090d16]/94 text-slate-100 shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-400" />
          <h2 className="font-display text-sm font-semibold tracking-tight text-slate-50">
            {lang === 'id' ? 'Mode Belajar' : 'Learning Lab'}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          {/* ID / EN Toggle */}
          <div className="flex items-center rounded-md border border-slate-700/70 bg-slate-900/80 p-0.5 text-[10px] font-medium">
            <button
              type="button"
              onClick={() => onLangChange('id')}
              className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                lang === 'id' ? 'bg-amber-500/25 text-amber-200' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onLangChange('en')}
              className={`px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-amber-500/25 text-amber-200' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors cursor-pointer"
            aria-label={lang === 'id' ? 'Tutup Mode Belajar' : 'Close Learning Lab'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Segmented Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1.5 border-b border-slate-800/80 bg-[#070b14]">
        <button
          type="button"
          onClick={() => setTab('tour')}
          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            tab === 'tour'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
              : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Tur' : 'Tour'}
        </button>
        <button
          type="button"
          onClick={() => setTab('lab')}
          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            tab === 'lab'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
              : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" />
          Lab
        </button>
        <button
          type="button"
          onClick={() => setTab('quiz')}
          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
            tab === 'quiz'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
              : 'text-slate-400 border border-transparent hover:text-slate-100 hover:bg-slate-800/60'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          {lang === 'id' ? 'Kuis' : 'Quiz'}
        </button>
      </div>

      {/* Body Content */}
      <div className="px-3.5 py-3 max-h-[calc(100vh-260px)] overflow-y-auto orrery-scroll space-y-3">
        {/* === TOUR TAB === */}
        {tab === 'tour' && (
          <>
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{system.name}</span>
              <span className="font-mono-tabular text-amber-300">
                {tourIdx + 1} / {tourStops.length}
              </span>
            </div>

            {/* Subtle progress bar */}
            <div className="w-full h-1 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${(tourIdx + 1) / tourStops.length})` }}
              />
            </div>

            <div className="space-y-2">
              <h3 className="font-display text-base font-semibold text-slate-50 leading-snug">
                {currentStop.title[lang]}
              </h3>
              <p className="text-xs leading-relaxed text-slate-300">
                {currentStop.description[lang]}
              </p>

              <div className="rounded-lg border border-slate-700/60 bg-[#0d1322] p-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-teal-300 mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  {lang === 'id' ? 'Fakta Menarik' : 'Did You Know?'}
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{currentStop.funFact[lang]}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleGoTour(tourIdx - 1)}
                disabled={tourIdx === 0}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-slate-700/70 text-slate-300 hover:text-white hover:bg-slate-800/80 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                {lang === 'id' ? 'Kembali' : 'Back'}
              </button>
              <button
                type="button"
                onClick={() => handleGoTour(tourIdx === 0 ? 0 : tourIdx)}
                className="flex-1 py-1.5 rounded-lg text-xs font-medium bg-amber-500/18 text-amber-200 border border-amber-400/45 hover:bg-amber-500/28 transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Fokus Kamera' : 'Fly Here'}
              </button>
              <button
                type="button"
                onClick={() => handleGoTour(tourIdx + 1)}
                disabled={tourIdx >= tourStops.length - 1}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-amber-500 text-slate-950 font-medium hover:bg-amber-400 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {lang === 'id' ? 'Lanjut' : 'Next'}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        )}

        {/* === LAB TAB === */}
        {tab === 'lab' && (
          <>
            {/* Planet Selector for Lab */}
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="lab-planet-select" className="text-[11px] text-slate-400 shrink-0">
                {lang === 'id' ? 'Pilih Dunia' : 'Select World'}
              </label>
              <select
                id="lab-planet-select"
                value={labBody.id}
                onChange={(e) => {
                  setLabBodyId(e.target.value);
                  onFocusBody(e.target.value);
                }}
                className="flex-1 min-w-0 rounded-md border border-slate-700/80 bg-[#0d1322] px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              >
                {system.bodies.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Side-by-Side Planet Size Comparator SVG */}
            <div className="rounded-lg border border-slate-700/60 bg-[#070b14] p-2.5">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                <span>{lang === 'id' ? 'Perbandingan Ukuran' : 'Size Comparison'}</span>
                <span className="font-mono-tabular text-amber-300">
                  {labBody.radiusEarth.toFixed(2)}× {lang === 'id' ? 'Bumi' : 'Earth'}
                </span>
              </div>
              <svg viewBox="0 0 260 90" className="w-full h-[84px] block">
                <circle cx="72" cy="44" r={earthDrawR} fill="#4f8fd4" opacity="0.92" />
                <text x="72" y="84" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif">
                  {lang === 'id' ? 'Bumi (1,0 R⊕)' : 'Earth (1.0 R⊕)'}
                </text>

                <circle cx="188" cy="44" r={bodyDrawR} fill={labBody.colorHex} opacity="0.95" />
                <text x="188" y="84" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif">
                  {labBody.name.length > 16 ? labBody.name.slice(0, 15) + '…' : labBody.name}
                </text>

                <line x1="130" y1="16" x2="130" y2="72" stroke="rgba(148,163,184,0.18)" strokeDasharray="3 3" />
              </svg>
            </div>

            {/* Interactive Sliders: Weight & Age */}
            <div className="space-y-2.5">
              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-slate-400">{lang === 'id' ? 'Berat di Bumi' : 'Earth Weight'}</span>
                  <span className="font-mono-tabular text-slate-100">{earthWeightKg} kg</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={140}
                  step={1}
                  value={earthWeightKg}
                  onChange={(e) => setEarthWeightKg(Number(e.target.value))}
                  className="orrery-slider w-full h-3"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="text-slate-400">{lang === 'id' ? 'Usia di Bumi' : 'Earth Age'}</span>
                  <span className="font-mono-tabular text-slate-100">
                    {earthAgeYr} {lang === 'id' ? 'tahun' : 'yr'}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={90}
                  step={1}
                  value={earthAgeYr}
                  onChange={(e) => setEarthAgeYr(Number(e.target.value))}
                  className="orrery-slider w-full h-3"
                />
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-lg border border-slate-800 bg-[#0d1322] p-2 text-center">
                <div className="text-[10px] text-slate-400">{lang === 'id' ? 'Berat' : 'Weight'}</div>
                <div className="font-mono-tabular text-sm font-semibold text-amber-300 mt-0.5">
                  {localWeightKg.toFixed(localWeightKg < 10 ? 2 : 1)}
                </div>
                <div className="text-[10px] text-slate-500">kg</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0d1322] p-2 text-center">
                <div className="text-[10px] text-slate-400">{lang === 'id' ? 'Lompatan' : 'Jump'}</div>
                <div className="font-mono-tabular text-sm font-semibold text-teal-300 mt-0.5">
                  {localJumpM.toFixed(localJumpM > 10 ? 1 : 2)}
                </div>
                <div className="text-[10px] text-slate-500">m</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0d1322] p-2 text-center">
                <div className="text-[10px] text-slate-400">{lang === 'id' ? 'Usia' : 'Age'}</div>
                <div className="font-mono-tabular text-sm font-semibold text-slate-100 mt-0.5">
                  {localAgeYears >= 100
                    ? Math.round(localAgeYears).toLocaleString()
                    : localAgeYears.toFixed(1)}
                </div>
                <div className="text-[10px] text-slate-500">{lang === 'id' ? 'orbit' : 'orbits'}</div>
              </div>
            </div>

            {/* Kepler's 3rd Law Formula Proof */}
            <div className="rounded-lg border border-slate-700/50 bg-[#070b14] p-2.5 text-[11px] space-y-1">
              <div className="flex items-center justify-between text-slate-300 font-medium">
                <span>{lang === 'id' ? 'Hukum Kepler ke-3' : "Kepler's 3rd Law"}</span>
                <span className="font-mono-tabular text-slate-400">T² ≈ a³ / M★</span>
              </div>
              <div className="flex items-center justify-between font-mono-tabular text-slate-400">
                <span>T² = <span className="text-slate-100">{tSquared < 0.01 ? tSquared.toExponential(2) : tSquared.toFixed(3)}</span></span>
                <span>a³/M★ = <span className="text-amber-300">{aCubedOverM < 0.01 ? aCubedOverM.toExponential(2) : aCubedOverM.toFixed(3)}</span></span>
              </div>
            </div>
          </>
        )}

        {/* === QUIZ TAB === */}
        {tab === 'quiz' && (
          <>
            {quizDone ? (
              <div className="text-center py-4 space-y-3">
                <div className="font-display text-3xl font-bold text-amber-300 font-mono-tabular">
                  {correctCount} / {orderedQuestions.length}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {lang === 'id'
                    ? correctCount === orderedQuestions.length
                      ? 'Sempurna! Kamu siap menjadi navigator antarbintang.'
                      : 'Hebat! Coba eksplorasi tur 3D untuk mengenal dunia lainnya lebih dekat.'
                    : correctCount === orderedQuestions.length
                      ? 'Perfect score! You are ready to navigate the stars.'
                      : 'Great work! Explore the 3D tours to discover more orbital secrets.'}
                </p>
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {lang === 'id' ? 'Main Lagi' : 'Play Again'}
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    {lang === 'id' ? 'Pertanyaan' : 'Question'} {quizIdx + 1} / {orderedQuestions.length}
                  </span>
                  <span className="font-mono-tabular text-teal-300">
                    {lang === 'id' ? 'Benar' : 'Correct'}: {correctCount}
                  </span>
                </div>

                <p className="text-xs font-medium text-slate-100 leading-relaxed">
                  {currentQuestion.question[lang]}
                </p>

                {currentQuestion.clueBodyId && currentQuestion.systemId === system.id && (
                  <button
                    type="button"
                    onClick={() => onEnableSweepHint(currentQuestion.clueBodyId ?? null, currentQuestion.clueSweep)}
                    className="w-full py-1.5 rounded-md border border-teal-500/40 bg-teal-500/10 text-[11px] font-medium text-teal-200 hover:bg-teal-500/20 transition-colors cursor-pointer"
                  >
                    {lang === 'id' ? 'Lihat Petunjuk di 3D' : 'Show 3D Clue'}
                  </button>
                )}

                <div className="space-y-1.5">
                  {currentQuestion.options.map((opt, i) => {
                    const isPicked = pickedOption === i;
                    const isCorrect = i === currentQuestion.correctIndex;
                    let cls =
                      'border-slate-700/70 bg-[#0d1322] text-slate-200 hover:border-slate-500 hover:bg-[#131b2e]';
                    if (pickedOption !== null) {
                      if (isCorrect) {
                        cls = 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200';
                      } else if (isPicked) {
                        cls = 'border-rose-400/70 bg-rose-500/15 text-rose-200';
                      } else {
                        cls = 'border-slate-800 bg-[#0b101b] text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handlePickAnswer(i)}
                        disabled={pickedOption !== null}
                        className={`w-full flex items-center justify-between gap-2 text-left rounded-lg border px-3 py-2 text-xs transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>{opt[lang]}</span>
                        {pickedOption !== null && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                        {pickedOption !== null && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {pickedOption !== null && (
                  <div className="space-y-2.5 pt-1">
                    <p className="text-xs leading-relaxed text-slate-300 bg-[#0d1322] rounded-lg border border-slate-700/60 p-2.5">
                      {currentQuestion.explanation[lang]}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="w-full py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors cursor-pointer"
                    >
                      {quizIdx + 1 >= orderedQuestions.length
                        ? lang === 'id'
                          ? 'Lihat Hasil'
                          : 'View Results'
                        : lang === 'id'
                          ? 'Pertanyaan Berikutnya'
                          : 'Next Question'}
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
