import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Lightbulb,
  Table2,
  XCircle,
} from 'lucide-react';
import {
  Challenge,
  FILTER_LAYERS,
  FilterLayerDef,
  GAME_CONFIG,
  SliderPredictChallenge,
} from '../config/gameConfig';
import { soundFX } from '../utils/audio';
import { calculateQuestionScore, shuffleArray } from '../utils/storage';
import { FiltrationLab } from './FiltrationLab';
import { ChallengeVisual, MascotMood, ProfAurum } from './MascotAndVisuals';

export interface ChallengeOutcome {
  isCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
  pointsEarned: number;
  hintsUsed: number;
}

interface ChallengeArenaProps {
  challenge: Challenge;
  levelTitle: string;
  questionIndex: number;
  totalQuestions: number;
  currentStreak: number;
  timerEnabled: boolean;
  onOpenPeriodic: () => void;
  onResult: (outcome: ChallengeOutcome) => void;
  onNext: () => void;
  isLastOrFailed: boolean;
}

function normalizeShortText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function getInitialShuffledOrder<T extends { id: string }>(
  steps: T[],
  correctOrder: string[]
): T[] {
  let attempt = shuffleArray(steps);
  if (steps.length > 1 && attempt.every((s, i) => s.id === correctOrder[i])) {
    attempt = [...attempt.slice(1), attempt[0]];
  }
  return attempt;
}

const SliderLivePreview: React.FC<{
  challenge: SliderPredictChallenge;
  value: number;
  submitted: boolean;
}> = ({ challenge, value, submitted }) => {
  if (challenge.scenario === 'karat') {
    const otherPct = 100 - value;
    return (
      <div className="bg-[#F3F7F1] border-2 border-[#1E352B] rounded-lg p-3.5 space-y-2">
        <div className="flex justify-between text-xs font-bold text-[#172B22] font-mono tabular-nums">
          <span>Emas (Au): {value}%</span>
          <span>Logam lain (Cu/Ag): {otherPct}%</span>
        </div>
        <div className="h-7 w-full border-2 border-[#1E352B] rounded overflow-hidden">
          <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="w-full h-full block">
            <rect x="0" y="0" width={value} height="10" fill="#FACC15" />
            <rect x={value} y="0" width={otherPct} height="10" fill="#D97706" />
          </svg>
        </div>
        {submitted && (
          <p className="text-xs font-semibold text-[#047857]">
            Nilai tepat: 18/24 × 100% = 75% emas murni (Au).
          </p>
        )}
      </div>
    );
  }

  if (challenge.scenario === 'distillation') {
    const ethanolVapor = value >= 78;
    const waterVapor = value >= 100;
    const phaseLabel = waterVapor
      ? 'Etanol DAN air keduanya mendidih (tercampur kembali!)'
      : ethanolVapor
        ? 'Etanol mendidih & menguap, air tetap cair.'
        : 'Suhu masih terlalu rendah — belum ada yang mendidih.';
    return (
      <div className="bg-[#F3F7F1] border-2 border-[#1E352B] rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span className="font-mono text-lg font-bold text-[#172B22] tabular-nums">{value}°C</span>
        <span className="text-xs font-semibold text-[#2C473B]">{phaseLabel}</span>
      </div>
    );
  }

  const mudPasses = value > 5;
  const goldTrapped = value < 150;
  return (
    <div className="bg-[#F3F7F1] border-2 border-[#1E352B] rounded-lg p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="font-mono font-bold text-[#172B22] tabular-nums">
          Lebar pori: {value} µm
        </span>
        <span className={mudPasses ? 'text-[#047857] font-bold' : 'text-[#9A3412] font-bold'}>
          Lumpur (5 µm): {mudPasses ? 'Lolos terbilas' : 'Ikut tertahan'}
        </span>
        <span className={goldTrapped ? 'text-[#047857] font-bold' : 'text-[#9A3412] font-bold'}>
          Emas (150 µm): {goldTrapped ? 'Tertahan (Aman)' : 'Lolos terbuang!'}
        </span>
      </div>
    </div>
  );
};

export const ChallengeArena: React.FC<ChallengeArenaProps> = ({
  challenge,
  levelTitle,
  questionIndex,
  totalQuestions,
  currentStreak,
  timerEnabled,
  onOpenPeriodic,
  onResult,
  onNext,
  isLastOrFailed,
}) => {
  const startTimeRef = useRef<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [resultInfo, setResultInfo] = useState<{
    isCorrect: boolean;
    base: number;
    speedBonus: number;
    multiplier: number;
    total: number;
    correctAnswer: string;
  } | null>(null);

  // State khusus per jenis mekanik
  const shuffledMcqOptions = useMemo(
    () => (challenge.type === 'mcq' ? shuffleArray(challenge.options) : []),
    [challenge]
  );
  const [selectedMcq, setSelectedMcq] = useState<string | null>(null);

  const [selectedBool, setSelectedBool] = useState<boolean | null>(null);

  const shuffledMatchItems = useMemo(
    () => (challenge.type === 'match' ? shuffleArray(challenge.items) : []),
    [challenge]
  );
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [activeMatchItemId, setActiveMatchItemId] = useState<string | null>(null);
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);

  const [orderedSteps, setOrderedSteps] = useState(() =>
    challenge.type === 'sort_order'
      ? getInitialShuffledOrder(challenge.steps, challenge.correctOrder)
      : []
  );

  const [shortInput, setShortInput] = useState('');

  const [sliderValue, setSliderValue] = useState(
    challenge.type === 'slider_predict' ? challenge.initialValue : 50
  );

  // Timer longgar opsional (hanya menghitung bonus kecepatan, tidak pernah menghukum)
  useEffect(() => {
    if (submitted || !timerEnabled) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(id);
  }, [submitted, timerEnabled]);

  const lockAndEvaluate = (isCorrect: boolean, userAnswer: string, correctAnswer: string) => {
    if (submitted) return; // Anti-curang: cegah submit ganda
    setSubmitted(true);
    const seconds = (Date.now() - startTimeRef.current) / 1000;
    const nextStreak = isCorrect ? currentStreak + 1 : 0;
    const breakdown = calculateQuestionScore(
      isCorrect,
      seconds,
      hintsRevealed,
      timerEnabled,
      nextStreak
    );

    if (isCorrect) {
      if (nextStreak >= GAME_CONFIG.rules.streakMultiplierTwo) {
        soundFX.streak();
      } else {
        soundFX.correct();
      }
    } else {
      soundFX.wrong();
    }

    setResultInfo({
      isCorrect,
      base: breakdown.base,
      speedBonus: breakdown.speedBonus,
      multiplier: breakdown.multiplier,
      total: breakdown.total,
      correctAnswer,
    });

    onResult({
      isCorrect,
      userAnswer,
      correctAnswer,
      pointsEarned: breakdown.total,
      hintsUsed: hintsRevealed,
    });
  };

  const canSubmit = (): boolean => {
    if (submitted) return false;
    switch (challenge.type) {
      case 'mcq':
        return selectedMcq !== null;
      case 'boolean':
        return selectedBool !== null;
      case 'match':
        return challenge.items.every((item) => Boolean(assignments[item.id]));
      case 'sort_order':
        return orderedSteps.length > 0;
      case 'short_answer':
        return shortInput.trim().length > 0;
      case 'slider_predict':
        return true;
      case 'filtration_sim':
        return false; // Dikunci langsung dari tombol Jalankan Filtrasi
    }
  };

  const handleSubmit = () => {
    if (!canSubmit()) return;
    switch (challenge.type) {
      case 'mcq': {
        const picked = challenge.options.find((o) => o.id === selectedMcq);
        const right = challenge.options.find((o) => o.id === challenge.correctOptionId);
        lockAndEvaluate(
          selectedMcq === challenge.correctOptionId,
          picked ? picked.label : '-',
          right ? right.label : '-'
        );
        break;
      }
      case 'boolean': {
        const isCorrect = selectedBool === challenge.correctAnswer;
        lockAndEvaluate(
          isCorrect,
          selectedBool ? 'Benar' : 'Salah',
          challenge.correctAnswer ? 'Benar' : 'Salah'
        );
        break;
      }
      case 'match': {
        const allCorrect = challenge.items.every(
          (item) => assignments[item.id] === item.correctCategoryId
        );
        const wrongCount = challenge.items.filter(
          (item) => assignments[item.id] !== item.correctCategoryId
        ).length;
        const catMap = new Map(challenge.categories.map((c) => [c.id, c.label]));
        const summaryKey = challenge.items
          .map((i) => `${i.label} → ${catMap.get(i.correctCategoryId)}`)
          .join('; ');
        lockAndEvaluate(
          allCorrect,
          allCorrect ? 'Semua pasangan tepat' : `${challenge.items.length - wrongCount}/${challenge.items.length} tepat`,
          summaryKey
        );
        break;
      }
      case 'sort_order': {
        const currentIds = orderedSteps.map((s) => s.id);
        const isCorrect = challenge.correctOrder.every((id, idx) => currentIds[idx] === id);
        const stepMap = new Map(challenge.steps.map((s) => [s.id, s.label]));
        lockAndEvaluate(
          isCorrect,
          currentIds.map((id, i) => `${i + 1}. ${stepMap.get(id)}`).join(' → '),
          challenge.correctOrder.map((id, i) => `${i + 1}. ${stepMap.get(id)}`).join(' → ')
        );
        break;
      }
      case 'short_answer': {
        const cleaned = normalizeShortText(shortInput);
        const isCorrect = challenge.acceptedAnswers.some(
          (ans) => normalizeShortText(ans) === cleaned
        );
        lockAndEvaluate(isCorrect, shortInput.trim(), challenge.displayAnswer);
        break;
      }
      case 'slider_predict': {
        const isCorrect =
          sliderValue >= challenge.correctMin && sliderValue <= challenge.correctMax;
        const rangeLabel =
          challenge.correctMin === challenge.correctMax
            ? `${challenge.correctMin}${challenge.unit}`
            : `${challenge.correctMin}–${challenge.correctMax}${challenge.unit}`;
        lockAndEvaluate(isCorrect, `${sliderValue}${challenge.unit}`, rangeLabel);
        break;
      }
      case 'filtration_sim':
        break;
    }
  };

  const handleFiltrationSubmit = (layers: FilterLayerDef['id'][]) => {
    if (challenge.type !== 'filtration_sim' || submitted) return;
    const isCorrect = challenge.correctLayers.every((id, idx) => layers[idx] === id);
    const fmt = (arr: FilterLayerDef['id'][]) => arr.map((id) => FILTER_LAYERS[id].name).join(' → ');
    lockAndEvaluate(isCorrect, fmt(layers), fmt(challenge.correctLayers));
  };

  // Pintasan keyboard (aksesibilitas desktop)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (e.key === 'Enter') {
        if (submitted) {
          e.preventDefault();
          soundFX.click();
          onNext();
        } else if (challenge.type === 'short_answer' && inInput) {
          e.preventDefault();
          handleSubmit();
        } else if (!inInput && (challenge.type === 'mcq' || challenge.type === 'boolean')) {
          e.preventDefault();
          handleSubmit();
        }
        return;
      }

      if (submitted || inInput) return;

      if (challenge.type === 'mcq') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < shuffledMcqOptions.length) {
          soundFX.click();
          setSelectedMcq(shuffledMcqOptions[idx].id);
        }
      } else if (challenge.type === 'boolean') {
        if (e.key === '1' || e.key.toLowerCase() === 'b') {
          soundFX.click();
          setSelectedBool(true);
        } else if (e.key === '2' || e.key.toLowerCase() === 's') {
          soundFX.click();
          setSelectedBool(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const revealNextHint = () => {
    if (submitted || hintsRevealed >= challenge.hints.length) return;
    soundFX.click();
    setHintsRevealed((h) => h + 1);
  };

  const assignMatchItem = (itemId: string, categoryId: string) => {
    if (submitted) return;
    soundFX.click();
    setAssignments((prev) => ({ ...prev, [itemId]: categoryId }));
    setActiveMatchItemId(null);
    setDraggingItemId(null);
  };

  const unassignMatchItem = (itemId: string) => {
    if (submitted) return;
    soundFX.click();
    setAssignments((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  };

  const moveStep = (index: number, delta: -1 | 1) => {
    if (submitted) return;
    const target = index + delta;
    if (target < 0 || target >= orderedSteps.length) return;
    soundFX.click();
    const next = [...orderedSteps];
    [next[index], next[target]] = [next[target], next[index]];
    setOrderedSteps(next);
  };

  const mood: MascotMood = !submitted
    ? hintsRevealed > 0
      ? 'thinking'
      : 'happy'
    : resultInfo?.isCorrect
      ? 'celebrate'
      : 'encourage';

  const remainingBonusPreview = !timerEnabled
    ? 2
    : Math.ceil(
        Math.max(
          0,
          (GAME_CONFIG.rules.relaxedTargetSeconds - elapsedSec) /
            GAME_CONFIG.rules.relaxedTargetSeconds
        ) * GAME_CONFIG.rules.maxSpeedBonus
      );
  const adjustedBonusPreview =
    hintsRevealed === 0
      ? remainingBonusPreview
      : hintsRevealed === 1
        ? Math.floor(remainingBonusPreview / 2)
        : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-pop-in">
      {/* Bar metadata ringkas (teks bersih tanpa pill bertumpuk) */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#3F5C4E]">
        <div className="flex flex-wrap items-center gap-2 font-medium">
          <span className="font-bold text-[#172B22]">{levelTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            Soal {questionIndex + 1}/{totalQuestions}
          </span>
          <span aria-hidden="true">·</span>
          <span>{challenge.conceptCode}</span>
          <span aria-hidden="true">·</span>
          <span>{challenge.bloomLevel}</span>
        </div>

        <div className="flex items-center gap-4">
          {timerEnabled && !submitted && (
            <span className="font-mono text-xs font-semibold text-[#2C473B] tabular-nums">
              Waktu {elapsedSec} dtk · Bonus +{adjustedBonusPreview}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              soundFX.click();
              onOpenPeriodic();
            }}
            className="text-xs font-bold text-[#0369A1] hover:underline flex items-center gap-1.5 whitespace-nowrap"
          >
            <Table2 className="w-4 h-4" />
            Tabel Periodik
          </button>
        </div>
      </div>

      {/* Kartu tantangan utama */}
      <div className="pixel-card rounded-xl p-5 sm:p-7 space-y-5">
        <div className="space-y-4">
          <h2 className="font-display text-lg sm:text-2xl font-bold text-[#172B22] leading-snug text-balance">
            {challenge.prompt}
          </h2>

          {challenge.visual && <ChallengeVisual visual={challenge.visual} />}
        </div>

        {/* MEKANIK 1: PILIHAN GANDA */}
        {challenge.type === 'mcq' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Pilihan jawaban">
            {shuffledMcqOptions.map((opt, idx) => {
              const isPicked = selectedMcq === opt.id;
              const isRight = opt.id === challenge.correctOptionId;
              let stateClass = 'bg-white border-[#1E352B] hover:bg-[#FEFCE8]';
              if (!submitted && isPicked) {
                stateClass = 'bg-[#FEF08A] border-[#1E352B] ring-2 ring-[#1E352B]';
              } else if (submitted && isRight) {
                stateClass = 'bg-[#DCFCE7] border-[#059669]';
              } else if (submitted && isPicked && !isRight) {
                stateClass = 'bg-[#FEE2E2] border-[#DC2626]';
              } else if (submitted) {
                stateClass = 'bg-[#F8FAFC] border-[#CBD5E1] opacity-75';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={submitted}
                  role="radio"
                  aria-checked={isPicked}
                  onClick={() => {
                    soundFX.click();
                    setSelectedMcq(opt.id);
                  }}
                  className={`text-left rounded-lg border-2 p-4 transition-colors min-h-[56px] flex items-start gap-3 ${stateClass}`}
                >
                  <span className="font-mono text-xs font-bold w-6 h-6 rounded border-2 border-[#1E352B] bg-white flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm sm:text-base font-bold text-[#172B22]">
                      {submitted && isRight ? '✓ ' : submitted && isPicked && !isRight ? '✗ ' : ''}
                      {opt.label}
                    </span>
                    {opt.sublabel && (
                      <span className="block text-xs text-[#3F5C4E] mt-0.5">{opt.sublabel}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* MEKANIK 2: BENAR / SALAH */}
        {challenge.type === 'boolean' && (
          <div className="space-y-4">
            <div className="rounded-lg border-2 border-[#C8D6C5] bg-[#F3F7F1] p-4 sm:p-5">
              <p className="text-base sm:text-lg font-semibold text-[#172B22] leading-relaxed">
                “{challenge.statement}”
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { val: true, label: 'BENAR', keyHint: '1' },
                { val: false, label: 'SALAH', keyHint: '2' },
              ].map((btn) => {
                const picked = selectedBool === btn.val;
                const right = challenge.correctAnswer === btn.val;
                let cls = 'bg-white border-[#1E352B] text-[#172B22] hover:bg-[#FEFCE8]';
                if (!submitted && picked) {
                  cls = 'bg-[#FEF08A] border-[#1E352B] ring-2 ring-[#1E352B]';
                } else if (submitted && right) {
                  cls = 'bg-[#DCFCE7] border-[#059669] text-[#064E3B]';
                } else if (submitted && picked && !right) {
                  cls = 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
                }
                return (
                  <button
                    key={btn.label}
                    type="button"
                    disabled={submitted}
                    onClick={() => {
                      soundFX.click();
                      setSelectedBool(btn.val);
                    }}
                    className={`rounded-lg border-2 py-4 px-5 font-display text-lg font-extrabold min-h-[58px] transition-colors ${cls}`}
                  >
                    {btn.val ? '✓ ' : '✗ '}
                    {btn.label}
                    <span className="ml-2 font-mono text-xs font-semibold opacity-60">
                      [{btn.keyHint}]
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* MEKANIK 3: SERET-LEPAS / KETUK KLASIFIKASI */}
        {challenge.type === 'match' && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-[#3F5C4E]">{challenge.instruction}</p>

            {/* Daftar kartu yang belum ditempatkan */}
            <div className="rounded-lg border-2 border-dashed border-[#9DB59A] bg-[#F8FBF7] p-3 min-h-[68px]">
              <p className="text-xs font-bold text-[#3F5C4E] mb-2">
                Kartu tersedia ({shuffledMatchItems.filter((i) => !assignments[i.id]).length})
              </p>
              <div className="flex flex-wrap gap-2">
                {shuffledMatchItems
                  .filter((item) => !assignments[item.id])
                  .map((item) => {
                    const isActive = activeMatchItemId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        draggable={!submitted}
                        onDragStart={() => setDraggingItemId(item.id)}
                        onDragEnd={() => setDraggingItemId(null)}
                        disabled={submitted}
                        onClick={() => {
                          soundFX.click();
                          setActiveMatchItemId(isActive ? null : item.id);
                        }}
                        className={`px-3.5 py-2.5 rounded-lg border-2 text-sm font-bold min-h-[44px] transition-transform ${
                          isActive
                            ? 'bg-[#FACC15] border-[#1E352B] -translate-y-0.5 ring-2 ring-[#0284C7]'
                            : 'bg-white border-[#1E352B] hover:bg-[#FEFCE8]'
                        }`}
                      >
                        {item.label}
                        {item.formula && (
                          <span className="ml-1.5 font-mono text-xs text-[#3F5C4E]">
                            ({item.formula})
                          </span>
                        )}
                      </button>
                    );
                  })}
                {shuffledMatchItems.every((i) => assignments[i.id]) && (
                  <p className="text-xs text-[#047857] font-semibold py-2">
                    Semua kartu sudah ditempatkan. Klik kartu di kotak jika ingin memindahkannya.
                  </p>
                )}
              </div>
            </div>

            {/* Zona kotak kategori */}
            <div
              className={`grid grid-cols-1 gap-3 ${
                challenge.categories.length === 2
                  ? 'sm:grid-cols-2'
                  : challenge.categories.length === 4
                    ? 'sm:grid-cols-2'
                    : 'sm:grid-cols-3'
              }`}
            >
              {challenge.categories.map((cat) => {
                const placed = shuffledMatchItems.filter((i) => assignments[i.id] === cat.id);
                const readyTarget = !submitted && Boolean(activeMatchItemId || draggingItemId);
                return (
                  <div
                    key={cat.id}
                    onDragOver={(e) => {
                      if (!submitted) e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggingItemId) assignMatchItem(draggingItemId, cat.id);
                    }}
                    onClick={() => {
                      if (activeMatchItemId) assignMatchItem(activeMatchItemId, cat.id);
                    }}
                    role="button"
                    tabIndex={submitted ? -1 : 0}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && activeMatchItemId) {
                        e.preventDefault();
                        assignMatchItem(activeMatchItemId, cat.id);
                      }
                    }}
                    aria-label={`Kotak kategori ${cat.label}`}
                    className={`rounded-lg border-2 p-3.5 min-h-[120px] transition-colors ${
                      readyTarget
                        ? 'border-[#0284C7] bg-[#F0F9FF]'
                        : 'border-[#1E352B] bg-[#F3F7F1]'
                    }`}
                  >
                    <p className="font-display text-sm font-extrabold text-[#172B22]">{cat.label}</p>
                    <p className="text-xs text-[#3F5C4E] mb-2.5">{cat.cue}</p>
                    <div className="flex flex-col gap-1.5">
                      {placed.map((item) => {
                        const isItemRight = item.correctCategoryId === cat.id;
                        const chipStyle = !submitted
                          ? 'bg-white border-[#1E352B] text-[#172B22] hover:bg-[#FEE2E2]'
                          : isItemRight
                            ? 'bg-[#DCFCE7] border-[#059669] text-[#064E3B]'
                            : 'bg-[#FEE2E2] border-[#DC2626] text-[#7F1D1D]';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={submitted}
                            onClick={(e) => {
                              e.stopPropagation();
                              unassignMatchItem(item.id);
                            }}
                            className={`text-left px-3 py-2 rounded border-2 text-xs font-bold flex items-center justify-between gap-2 ${chipStyle}`}
                          >
                            <span>
                              {submitted ? (isItemRight ? '✓ ' : '✗ ') : ''}
                              {item.label}
                              {item.formula ? ` (${item.formula})` : ''}
                            </span>
                            {!submitted && <span className="text-[11px] opacity-65">lepas</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MEKANIK 4: URUTKAN PROSES */}
        {challenge.type === 'sort_order' && (
          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-[#3F5C4E]">{challenge.instruction}</p>
            <div className="space-y-2.5">
              {orderedSteps.map((step, idx) => {
                const isRightPos = challenge.correctOrder[idx] === step.id;
                const rowStyle = !submitted
                  ? 'bg-white border-[#1E352B]'
                  : isRightPos
                    ? 'bg-[#DCFCE7] border-[#059669]'
                    : 'bg-[#FEE2E2] border-[#DC2626]';
                return (
                  <div
                    key={step.id}
                    className={`rounded-lg border-2 px-4 py-3 flex items-center justify-between gap-3 ${rowStyle}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-bold text-[#172B22]">
                        <span className="font-mono mr-2">{idx + 1}.</span>
                        {submitted ? (isRightPos ? '✓ ' : '✗ ') : ''}
                        {step.label}
                      </p>
                      <p className="text-xs text-[#3F5C4E]">{step.detail}</p>
                    </div>
                    {!submitted && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveStep(idx, -1)}
                          aria-label={`Pindahkan ${step.label} ke atas`}
                          className="w-10 h-10 rounded-md border-2 border-[#1E352B] bg-[#F3F7F1] hover:bg-[#FEF08A] disabled:opacity-40 flex items-center justify-center"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === orderedSteps.length - 1}
                          onClick={() => moveStep(idx, 1)}
                          aria-label={`Pindahkan ${step.label} ke bawah`}
                          className="w-10 h-10 rounded-md border-2 border-[#1E352B] bg-[#F3F7F1] hover:bg-[#FEF08A] disabled:opacity-40 flex items-center justify-center"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MEKANIK 5: ISIAN SINGKAT (tanpa tag <form>) */}
        {challenge.type === 'short_answer' && (
          <div className="space-y-3 max-w-lg">
            <div className="flex items-center gap-2.5">
              <input
                type="text"
                disabled={submitted}
                value={shortInput}
                onChange={(e) => setShortInput(e.target.value)}
                placeholder={challenge.placeholder}
                aria-label="Kolom jawaban singkat"
                className="w-full rounded-lg border-2 border-[#1E352B] bg-white px-4 py-3 text-base font-semibold text-[#172B22] placeholder:text-[#7A9184] min-h-[48px] disabled:bg-[#F1F5F9]"
              />
              {challenge.unit && (
                <span className="font-mono text-sm font-bold text-[#172B22] shrink-0">
                  {challenge.unit}
                </span>
              )}
            </div>
            {challenge.quickChips && !submitted && (
              <div className="space-y-1.5">
                <p className="text-xs text-[#3F5C4E]">Atau ketuk bantuan input cepat:</p>
                <div className="flex flex-wrap gap-2">
                  {challenge.quickChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setShortInput(chip);
                      }}
                      className="px-3 py-1.5 rounded-md border-2 border-[#C8D6C5] bg-[#F3F7F1] hover:border-[#1E352B] text-xs font-mono font-bold text-[#172B22] min-h-[38px]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MEKANIK 6: SLIDER PREDIKSI */}
        {challenge.type === 'slider_predict' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`slider-${challenge.id}`} className="text-sm font-bold text-[#172B22]">
                  {challenge.label}
                </label>
                <span className="font-mono text-xl font-extrabold text-[#172B22] tabular-nums">
                  {sliderValue} {challenge.unit}
                </span>
              </div>
              <input
                id={`slider-${challenge.id}`}
                type="range"
                disabled={submitted}
                min={challenge.min}
                max={challenge.max}
                step={challenge.step}
                value={sliderValue}
                onChange={(e) => setSliderValue(Number(e.target.value))}
                className="w-full aurum-slider"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#3F5C4E]">
                {challenge.scaleMarks.map((m) => (
                  <span key={m.value}>{m.label}</span>
                ))}
              </div>
            </div>
            <SliderLivePreview challenge={challenge} value={sliderValue} submitted={submitted} />
          </div>
        )}

        {/* MEKANIK 7: SIMULASI MENARA FILTRASI 3D */}
        {challenge.type === 'filtration_sim' && (
          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-[#3F5C4E]">{challenge.instruction}</p>
            <FiltrationLab
              mode="challenge"
              locked={submitted}
              onChallengeSubmit={handleFiltrationSubmit}
            />
          </div>
        )}

        {/* Petunjuk bertingkat */}
        {hintsRevealed > 0 && (
          <div className="rounded-lg border-2 border-[#CA8A04] bg-[#FEFCE8] p-4 space-y-2">
            {challenge.hints.slice(0, hintsRevealed).map((hint, idx) => (
              <p key={idx} className="text-sm text-[#422006] leading-relaxed">
                <span className="font-bold">Petunjuk {idx + 1}:</span> {hint}
              </p>
            ))}
          </div>
        )}

        {/* Bar tombol kirim & petunjuk */}
        {!submitted && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2EBE0]">
            <button
              type="button"
              disabled={hintsRevealed >= challenge.hints.length}
              onClick={revealNextHint}
              className="px-4 py-2.5 rounded-lg border-2 border-[#C8D6C5] bg-white hover:border-[#1E352B] text-xs sm:text-sm font-bold text-[#172B22] flex items-center gap-2 min-h-[44px] disabled:opacity-45"
            >
              <Lightbulb className="w-4 h-4 text-[#CA8A04]" />
              {hintsRevealed === 0
                ? 'Petunjuk 1 (bonus ½)'
                : hintsRevealed === 1
                  ? 'Petunjuk 2 (tanpa bonus)'
                  : 'Semua petunjuk terbuka'}
            </button>

            {challenge.type !== 'filtration_sim' && (
              <button
                type="button"
                disabled={!canSubmit()}
                onClick={handleSubmit}
                className="pixel-btn-gold px-6 py-3 rounded-lg font-display text-sm sm:text-base font-extrabold min-h-[46px] whitespace-nowrap"
              >
                Periksa Jawaban
              </button>
            )}
          </div>
        )}

        {/* Umpan balik penjelasan ilmiah & Maskot Prof. Aurum */}
        {submitted && resultInfo && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border-2 p-4 sm:p-5 space-y-4 animate-pop-in ${
              resultInfo.isCorrect
                ? 'bg-[#ECFDF5] border-[#059669]'
                : 'bg-[#FEF2F2] border-[#DC2626]'
            }`}
          >
            <div className="flex items-start gap-4">
              <ProfAurum mood={mood} size="sm" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {resultInfo.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" />
                  )}
                  <p
                    className={`font-display text-base sm:text-lg font-extrabold ${
                      resultInfo.isCorrect ? 'text-[#065F46]' : 'text-[#991B1B]'
                    }`}
                  >
                    {resultInfo.isCorrect
                      ? `Tepat sekali! +${resultInfo.total} poin`
                      : 'Belum tepat — poin tidak dikurangi (0)'}
                  </p>
                </div>

                {resultInfo.isCorrect && (
                  <p className="font-mono text-xs text-[#047857] tabular-nums">
                    Rincian: +{resultInfo.base} poin dasar
                    {resultInfo.speedBonus > 0
                      ? ` + (${resultInfo.speedBonus} bonus × ${resultInfo.multiplier} beruntun)`
                      : ' (bonus 0 karena memakai petunjuk penuh / waktu santai)'}
                  </p>
                )}

                {!resultInfo.isCorrect && (
                  <p className="text-xs sm:text-sm font-bold text-[#7F1D1D]">
                    Kunci jawaban: {resultInfo.correctAnswer}
                  </p>
                )}

                <p className="text-sm text-[#172B22] leading-relaxed">{challenge.explanation}</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  soundFX.click();
                  onNext();
                }}
                className="pixel-btn-emerald px-6 py-3 rounded-lg font-display text-sm sm:text-base font-extrabold flex items-center gap-2 min-h-[46px] whitespace-nowrap"
              >
                {isLastOrFailed ? 'Lihat Hasil Level' : 'Tantangan Berikutnya'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
