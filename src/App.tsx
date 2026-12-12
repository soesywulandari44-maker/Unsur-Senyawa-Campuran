import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronLeft,
  Download,
  Flame,
  Heart,
  Lock,
  Menu,
  Play,
  RotateCcw,
  Star,
  Table2,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ChallengeArena, ChallengeOutcome } from './components/ChallengeArena';
import { FiltrationLab } from './components/FiltrationLab';
import { FinalReportView } from './components/FinalReportView';
import { HeroMineDiorama, ProfAurum } from './components/MascotAndVisuals';
import { PeriodicTableModal } from './components/PeriodicTableModal';
import { TeacherGuideView } from './components/TeacherGuideView';
import { BadgeConfig, Challenge, GAME_CONFIG } from './config/gameConfig';
import { bgmPlayer, soundFX } from './utils/audio';
import { downloadStudentPdfReport } from './utils/pdfReport';
import {
  clearGameState,
  computeStars,
  GameState,
  getStreakMultiplier,
  LeaderboardEntry,
  loadGameState,
  loadLeaderboard,
  saveGameState,
  shuffleArray,
  upsertLeaderboard,
} from './utils/storage';

type Screen =
  | 'HOME'
  | 'MAP'
  | 'PLAYING'
  | 'LEVEL_COMPLETE'
  | 'LEVEL_FAILED'
  | 'LAB'
  | 'LEADERBOARD'
  | 'REPORT'
  | 'GUIDE';

interface ActiveSession {
  key: number;
  levelId: number;
  questions: Challenge[];
  currentIndex: number;
  lives: number;
  runScore: number;
  runCorrect: number;
  newBadges: BadgeConfig['id'][];
  lastAnswerWasFinalFail: boolean;
}

const MISSION_SCREENS: Screen[] = ['MAP', 'PLAYING', 'LEVEL_COMPLETE', 'LEVEL_FAILED', 'LAB'];

const CONFETTI_PIECES = [
  'left-[8%] bg-[#FACC15]',
  'left-[18%] bg-[#059669]',
  'left-[28%] bg-[#0284C7]',
  'left-[38%] bg-[#F97316]',
  'left-[48%] bg-[#FACC15]',
  'left-[58%] bg-[#10B981]',
  'left-[68%] bg-[#38BDF8]',
  'left-[78%] bg-[#FACC15]',
  'left-[88%] bg-[#059669]',
  'left-[93%] bg-[#F97316]',
];

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => loadGameState());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [screen, setScreen] = useState<Screen>('HOME');
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [periodicOpen, setPeriodicOpen] = useState(false);
  const [restartModalOpen, setRestartModalOpen] = useState(false);
  const [nameError, setNameError] = useState('');
  const [toastBadge, setToastBadge] = useState<BadgeConfig | null>(null);

  // Sinkronkan status bisu musik/efek suara & autosave state ke localStorage
  useEffect(() => {
    soundFX.setMuted(gameState.muted);
    bgmPlayer.setMuted(gameState.muted);
    saveGameState(gameState);
  }, [gameState]);

  // Hentikan musik latar dengan rapi saat komponen dilepas
  useEffect(() => {
    return () => {
      bgmPlayer.stop(false);
    };
  }, []);

  // Hilangkan toast lencana otomatis
  useEffect(() => {
    if (!toastBadge) return;
    const t = window.setTimeout(() => setToastBadge(null), 3400);
    return () => window.clearTimeout(t);
  }, [toastBadge]);

  const totalStars = useMemo(
    () => Object.values(gameState.levelProgress).reduce((s, lp) => s + lp.stars, 0),
    [gameState.levelProgress]
  );
  const completedCount = useMemo(
    () => Object.values(gameState.levelProgress).filter((lp) => lp.completed).length,
    [gameState.levelProgress]
  );
  const maxStars = GAME_CONFIG.levels.length * 3;
  const hasStarted = gameState.history.length > 0 || gameState.playerName.trim().length > 0;

  const navigate = (target: Screen) => {
    soundFX.click();
    if (MISSION_SCREENS.includes(target)) {
      bgmPlayer.start();
    } else {
      bgmPlayer.stop(target === 'HOME');
    }
    setScreen(target);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleMute = () => {
    setGameState((prev) => {
      const nextMuted = !prev.muted;
      soundFX.setMuted(nextMuted);
      bgmPlayer.setMuted(nextMuted);
      if (!nextMuted) soundFX.click();
      return { ...prev, muted: nextMuted };
    });
  };

  const toggleTimer = () => {
    soundFX.click();
    setGameState((prev) => ({ ...prev, timerEnabled: !prev.timerEnabled }));
  };

  const handleStartFromHome = () => {
    const trimmed = gameState.playerName.trim();
    if (!trimmed) {
      setNameError('Tuliskan namamu dulu agar tercatat di laporan PDF dan papan skor.');
      return;
    }
    setNameError('');
    bgmPlayer.start();
    setGameState((prev) => ({ ...prev, playerName: trimmed }));
    navigate('MAP');
  };

  const startLevel = (levelId: number) => {
    const level = GAME_CONFIG.levels.find((l) => l.id === levelId);
    if (!level) return;
    if (levelId > gameState.unlockedLevel) return;
    soundFX.click();
    bgmPlayer.start();
    setSession({
      key: Date.now(),
      levelId: level.id,
      questions: shuffleArray(level.challenges),
      currentIndex: 0,
      lives: GAME_CONFIG.rules.maxLives,
      runScore: 0,
      runCorrect: 0,
      newBadges: [],
      lastAnswerWasFinalFail: false,
    });
    setScreen('PLAYING');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const triggerBadgeToast = (badgeId: BadgeConfig['id']) => {
    const found = GAME_CONFIG.badges.find((b) => b.id === badgeId);
    if (found) {
      soundFX.badge();
      setToastBadge(found);
    }
  };

  const handleChallengeResult = (outcome: ChallengeOutcome) => {
    if (!session) return;
    const currentQ = session.questions[session.currentIndex];
    const nextLives = outcome.isCorrect ? session.lives : Math.max(0, session.lives - 1);
    const nextRunScore = session.runScore + outcome.pointsEarned;
    const nextRunCorrect = session.runCorrect + (outcome.isCorrect ? 1 : 0);

    let unlockedNow: BadgeConfig['id'] | null = null;

    setGameState((prev) => {
      const nextStreak = outcome.isCorrect ? prev.currentStreak + 1 : 0;
      const nextMaxStreak = Math.max(prev.maxStreak, nextStreak);
      const nextBadges = [...prev.badges];

      if (nextStreak >= 5 && !nextBadges.includes('streak_5')) {
        nextBadges.push('streak_5');
        unlockedNow = 'streak_5';
      }

      return {
        ...prev,
        currentStreak: nextStreak,
        maxStreak: nextMaxStreak,
        badges: nextBadges,
        history: [
          ...prev.history,
          {
            challengeId: currentQ.id,
            levelId: session.levelId,
            conceptCode: currentQ.conceptCode,
            conceptLabel: currentQ.conceptLabel,
            prompt: currentQ.prompt,
            userAnswer: outcome.userAnswer,
            correctAnswer: outcome.correctAnswer,
            isCorrect: outcome.isCorrect,
            pointsEarned: outcome.pointsEarned,
            hintsUsed: outcome.hintsUsed,
            explanation: currentQ.explanation,
            timestamp: Date.now(),
          },
        ],
      };
    });

    if (unlockedNow) {
      triggerBadgeToast(unlockedNow);
    }

    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        lives: nextLives,
        runScore: nextRunScore,
        runCorrect: nextRunCorrect,
        newBadges: unlockedNow ? [...prev.newBadges, unlockedNow] : prev.newBadges,
        lastAnswerWasFinalFail: nextLives <= 0,
      };
    });
  };

  const finalizeLevel = (active: ActiveSession) => {
    const total = active.questions.length;
    const passed =
      active.lives > 0 && active.runCorrect / total >= GAME_CONFIG.rules.passThresholdRatio;
    const starsEarned = passed ? computeStars(active.runCorrect, total) : 0;
    const isFlawless = passed && active.runCorrect === total && active.lives === GAME_CONFIG.rules.maxLives;

    const newlyUnlocked: BadgeConfig['id'][] = [...active.newBadges];

    setGameState((prev) => {
      const prevLevel = prev.levelProgress[active.levelId];
      const updatedLevel = {
        ...prevLevel,
        completed: prevLevel.completed || passed,
        bestScore: passed ? Math.max(prevLevel.bestScore, active.runScore) : prevLevel.bestScore,
        bestCorrect: Math.max(prevLevel.bestCorrect, active.runCorrect),
        stars: Math.max(prevLevel.stars, starsEarned),
        attempts: prevLevel.attempts + 1,
        flawless: prevLevel.flawless || isFlawless,
      };

      const nextProgress = {
        ...prev.levelProgress,
        [active.levelId]: updatedLevel,
      };

      // Skor total adalah jumlah skor terbaik tiap level (mencegah celah farming poin)
      const nextTotalScore = Object.values(nextProgress).reduce((sum, lp) => sum + lp.bestScore, 0);
      const nextUnlocked = passed
        ? Math.min(GAME_CONFIG.levels.length, Math.max(prev.unlockedLevel, active.levelId + 1))
        : prev.unlockedLevel;

      const nextBadges = [...prev.badges];
      const grant = (id: BadgeConfig['id']) => {
        if (!nextBadges.includes(id)) {
          nextBadges.push(id);
          newlyUnlocked.push(id);
        }
      };

      if (passed && active.levelId === 1) grant('first_victory');
      if (nextProgress[1]?.completed && nextProgress[2]?.completed) grant('metal_scout');
      if (isFlawless) grant('flawless_level');
      if (GAME_CONFIG.levels.every((lv) => nextProgress[lv.id]?.completed)) grant('master_chemist');

      const nextState: GameState = {
        ...prev,
        levelProgress: nextProgress,
        totalScore: nextTotalScore,
        unlockedLevel: nextUnlocked,
        badges: nextBadges,
      };

      const updatedBoard = upsertLeaderboard(nextState);
      setLeaderboard(updatedBoard);
      return nextState;
    });

    setSession({ ...active, newBadges: newlyUnlocked });

    if (passed) {
      soundFX.levelUp();
      setScreen('LEVEL_COMPLETE');
    } else {
      soundFX.wrong();
      setScreen('LEVEL_FAILED');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextChallenge = () => {
    if (!session) return;
    const isOutOfLives = session.lives <= 0;
    const isLast = session.currentIndex >= session.questions.length - 1;
    if (isOutOfLives || isLast) {
      finalizeLevel(session);
      return;
    }
    setSession((prev) =>
      prev ? { ...prev, currentIndex: prev.currentIndex + 1 } : null
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmRestart = () => {
    soundFX.click();
    bgmPlayer.stop(true);
    const fresh = clearGameState();
    setGameState(fresh);
    setSession(null);
    setRestartModalOpen(false);
    setScreen('HOME');
  };

  const activeLevel = session
    ? GAME_CONFIG.levels.find((l) => l.id === session.levelId) || null
    : null;

  const navItems: { id: Screen; label: string }[] = [
    { id: 'HOME', label: 'Beranda' },
    { id: 'MAP', label: 'Peta Level' },
    { id: 'LAB', label: 'Lab Filtrasi' },
    { id: 'LEADERBOARD', label: 'Papan Skor' },
    { id: 'REPORT', label: 'Laporan' },
  ];

  return (
    <div className="min-h-screen flex flex-col mine-grid-bg text-[#172B22]">
      {/* TOP BAR: Mode Bermain (HUD ringkas) vs Mode Umum (kontrak 3-zona satu baris) */}
      {screen === 'PLAYING' && session && activeLevel ? (
        <header className="sticky top-0 z-30 bg-white border-b-2 border-[#1E352B]">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('MAP')}
              className="text-xs sm:text-sm font-bold text-[#172B22] hover:text-[#047857] flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ChevronLeft className="w-4 h-4" />
              Peta
            </button>

            {/* Bilah progres soal */}
            <div className="flex-1 max-w-xs hidden sm:block">
              <div
                className="h-3.5 bg-[#E9F0E6] border-2 border-[#1E352B] rounded overflow-hidden"
                role="progressbar"
                aria-valuenow={session.currentIndex + 1}
                aria-valuemin={1}
                aria-valuemax={session.questions.length}
                aria-label="Progres tantangan level"
              >
                <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="w-full h-full block">
                  <rect
                    x="0"
                    y="0"
                    width={((session.currentIndex + 1) / session.questions.length) * 100}
                    height="10"
                    fill="#FACC15"
                  />
                </svg>
              </div>
            </div>

            {/* Indikator nyawa, streak, skor level, bisukan */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <div
                className="flex items-center gap-1"
                aria-label={`Sisa nyawa ${session.lives} dari ${GAME_CONFIG.rules.maxLives}`}
              >
                {Array.from({ length: GAME_CONFIG.rules.maxLives }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-4 h-4 sm:w-5 sm:h-5 ${
                      i < session.lives
                        ? 'fill-[#DC2626] text-[#7F1D1D]'
                        : 'text-[#CBD5E1]'
                    }`}
                  />
                ))}
                <span className="font-mono text-xs font-bold text-[#172B22] ml-0.5 tabular-nums">
                  {session.lives}/{GAME_CONFIG.rules.maxLives}
                </span>
              </div>

              {gameState.currentStreak >= 2 && (
                <span className="flex items-center gap-1 font-mono text-xs font-extrabold text-[#B45309] whitespace-nowrap tabular-nums">
                  <Flame className="w-4 h-4 fill-[#F59E0B] text-[#B45309]" />
                  {gameState.currentStreak}
                  {getStreakMultiplier(gameState.currentStreak) > 1
                    ? ` (×${getStreakMultiplier(gameState.currentStreak)})`
                    : ''}
                </span>
              )}

              <span className="font-mono text-xs sm:text-sm font-extrabold text-[#172B22] whitespace-nowrap tabular-nums">
                {session.runScore} pt
              </span>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={gameState.muted ? 'Aktifkan suara' : 'Bisukan suara'}
                className="w-9 h-9 rounded-lg border-2 border-[#1E352B] bg-[#F3F7F1] hover:bg-[#FEF08A] flex items-center justify-center shrink-0"
              >
                {gameState.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>
      ) : (
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b-2 border-[#1E352B]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zona 1: Wordmark satu elemen teks */}
            <button
              type="button"
              onClick={() => navigate('HOME')}
              className="font-display text-xl font-extrabold tracking-tight text-[#172B22] whitespace-nowrap shrink-0"
            >
              {GAME_CONFIG.appName}
            </button>

            {/* Zona 2: 5 tautan navigasi teks satu baris */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#3F5C4E]" aria-label="Navigasi utama">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#172B22] hover:underline underline-offset-4 ${
                    screen === item.id ? 'text-[#172B22] underline font-bold' : ''
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Zona 3: 1 aksi utama (+ tombol menu khusus layar kecil) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  gameState.playerName.trim()
                    ? navigate('MAP')
                    : startLevel(1)
                }
                className="hidden md:inline-flex pixel-btn-gold px-4 py-2 rounded-lg font-display text-sm font-extrabold whitespace-nowrap shrink-0"
              >
                {hasStarted ? 'Lanjutkan' : 'Mulai Main'}
              </button>
              <button
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-label="Buka menu navigasi"
                aria-expanded={mobileNavOpen}
                className="md:hidden w-10 h-10 rounded-lg border-2 border-[#1E352B] bg-[#F3F7F1] flex items-center justify-center"
              >
                {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileNavOpen && (
            <nav className="md:hidden border-t-2 border-[#1E352B] bg-white px-4 py-3 flex flex-col gap-1" aria-label="Navigasi seluler">
              {[...navItems, { id: 'GUIDE' as Screen, label: 'Panduan Guru' }].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-bold min-h-[44px] ${
                    screen === item.id ? 'bg-[#FEF08A] text-[#172B22]' : 'text-[#2C473B] hover:bg-[#F3F7F1]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}
        </header>
      )}

      {/* KONTEN UTAMA */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
        {/* === BERANDA === */}
        {screen === 'HOME' && (
          <div className="space-y-12">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Kolom Kiri: Judul, Identitas Siswa (tanpa <form>), CTA */}
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm font-semibold text-[#3F5C4E]">
                    {GAME_CONFIG.school} · {GAME_CONFIG.subject} {GAME_CONFIG.grade} · {GAME_CONFIG.estimatedDuration}
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#172B22] leading-[1.08] tracking-tight text-balance">
                    Simulasi Filtrasi Tambang Emas
                  </h1>
                  <p className="text-base text-[#2C473B] leading-relaxed max-w-xl">
                    Belajar topik <strong>{GAME_CONFIG.topic}</strong> bersama {GAME_CONFIG.mascotName}.
                    Uji zat, kenali logam dan senyawa, lalu rancang menara filtrasi bertingkat ramah lingkungan.
                  </p>
                </div>

                {/* Input nama & kelas (bukan tag <form>) */}
                <div className="pixel-card rounded-xl p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-8 space-y-1">
                      <label htmlFor="student-name" className="block text-xs font-bold text-[#172B22]">
                        Nama Lengkap Siswa
                      </label>
                      <input
                        id="student-name"
                        type="text"
                        value={gameState.playerName}
                        onChange={(e) => {
                          setNameError('');
                          setGameState((prev) => ({ ...prev, playerName: e.target.value }));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleStartFromHome();
                        }}
                        placeholder="Contoh: Nadya Putri"
                        className="w-full rounded-lg border-2 border-[#1E352B] bg-[#F8FBF7] px-3.5 py-2.5 text-sm font-semibold text-[#172B22] min-h-[44px]"
                      />
                    </div>
                    <div className="sm:col-span-4 space-y-1">
                      <label htmlFor="student-class" className="block text-xs font-bold text-[#172B22]">
                        Kelas
                      </label>
                      <select
                        id="student-class"
                        value={gameState.playerClass}
                        onChange={(e) =>
                          setGameState((prev) => ({ ...prev, playerClass: e.target.value }))
                        }
                        className="w-full rounded-lg border-2 border-[#1E352B] bg-[#F8FBF7] px-3 py-2.5 text-sm font-semibold text-[#172B22] min-h-[44px]"
                      >
                        {['8A', '8B', '8C', '8D', '8E', '8F', '8G', '8H'].map((cls) => (
                          <option key={cls} value={cls}>
                            {cls}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {nameError && (
                    <p role="alert" className="text-xs font-bold text-[#B91C1C]">
                      {nameError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleStartFromHome}
                      className="pixel-btn-gold px-6 py-3 rounded-lg font-display text-base font-extrabold flex items-center gap-2 min-h-[48px] whitespace-nowrap"
                    >
                      <Play className="w-4 h-4" />
                      Mulai Bermain
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('LAB')}
                      className="px-4 py-3 rounded-lg border-2 border-[#C8D6C5] bg-white hover:border-[#1E352B] text-sm font-bold text-[#172B22] min-h-[48px] whitespace-nowrap"
                    >
                      Buka Lab Filtrasi
                    </button>
                  </div>
                </div>
              </div>

              {/* Kolom Kanan: Diorama 3D Retro-Pixel & Sapaan Maskot */}
              <div className="lg:col-span-6 flex">
                <div className="pixel-card rounded-xl overflow-hidden flex flex-col w-full">
                  <div className="flex-1 bg-[#BAE6FD] min-h-[240px]">
                    <HeroMineDiorama />
                  </div>
                  <div className="bg-white border-t-2 border-[#1E352B] p-4 flex items-center gap-3.5">
                    <ProfAurum mood="happy" size="sm" className="animate-float-gentle" />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-extrabold text-[#172B22]">
                        {GAME_CONFIG.mascotName} · Ahli Kimia Tambang
                      </p>
                      <p className="text-xs sm:text-sm text-[#2C473B] leading-snug">
                        “Selesaikan 5 level secara berurutan. Salah menjawab tidak mengurangi poinmu — yuk bereksperimen tanpa takut!”
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Strip 4 ringkasan penuh di bawah hero */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Ringkasan permainan">
              {[
                { num: '5', label: 'Level berjenjang', note: 'Ambang lulus 60% benar' },
                { num: '30', label: 'Tantangan variatif', note: '7 mekanik interaktif' },
                { num: '5', label: 'Lencana pencapaian', note: 'Bonus beruntun hingga ×3' },
                { num: 'PDF', label: 'Laporan hasil belajar', note: 'Beserta pembahasan salah' },
              ].map((stat) => (
                <div key={stat.label} className="pixel-card-soft rounded-xl p-4 sm:p-5">
                  <p className="font-mono text-2xl sm:text-3xl font-bold text-[#172B22] tabular-nums">
                    {stat.num}
                  </p>
                  <p className="font-display text-sm font-bold text-[#172B22] mt-1">{stat.label}</p>
                  <p className="text-xs text-[#3F5C4E] mt-0.5">{stat.note}</p>
                </div>
              ))}
            </section>

            {/* Tujuan Pembelajaran */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#172B22]">
                    Tujuan Pembelajaran
                  </h2>
                  <p className="text-sm text-[#3F5C4E]">
                    Kurikulum Merdeka · Fase D · {GAME_CONFIG.topic}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('GUIDE')}
                  className="text-sm font-bold text-[#0369A1] hover:underline flex items-center gap-1.5 whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  Baca Rancangan & Panduan Guru
                </button>
              </div>

              <div className="bg-white border-2 border-[#1E352B] rounded-xl grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:gap-px md:bg-[#D5E1D2] overflow-hidden">
                {GAME_CONFIG.learningObjectives.map((tp) => (
                  <div key={tp.code} className="bg-white p-5 space-y-1">
                    <p className="font-mono text-xs font-bold text-[#047857]">{tp.code}</p>
                    <p className="text-sm font-medium text-[#172B22] leading-relaxed">{tp.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* === PETA LEVEL === */}
        {screen === 'MAP' && (
          <div className="space-y-7 animate-pop-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex items-center gap-4">
                <ProfAurum mood="happy" size="md" />
                <div>
                  <p className="text-xs font-semibold text-[#3F5C4E]">
                    Peneliti: {gameState.playerName.trim() || 'Tamu'} ({gameState.playerClass}) · Skor total{' '}
                    <span className="font-mono font-bold text-[#172B22] tabular-nums">
                      {gameState.totalScore}
                    </span>
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172B22]">
                    Peta Ekspedisi 5 Level
                  </h1>
                  <p className="text-sm text-[#3F5C4E] font-mono tabular-nums">
                    {completedCount}/{GAME_CONFIG.levels.length} level tuntas · {totalStars}/{maxStars} bintang · {gameState.badges.length}/{GAME_CONFIG.badges.length} lencana
                  </p>
                </div>
              </div>

              {/* Pengaturan cepat */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPeriodicOpen(true)}
                  className="px-3.5 py-2 rounded-lg border-2 border-[#1E352B] bg-white hover:bg-[#FEFCE8] text-xs font-bold flex items-center gap-1.5 min-h-[42px] whitespace-nowrap"
                >
                  <Table2 className="w-4 h-4" />
                  Tabel Periodik
                </button>
                <button
                  type="button"
                  onClick={toggleTimer}
                  aria-pressed={gameState.timerEnabled}
                  className="px-3.5 py-2 rounded-lg border-2 border-[#C8D6C5] bg-white hover:border-[#1E352B] text-xs font-bold min-h-[42px] whitespace-nowrap"
                >
                  Timer Bonus: {gameState.timerEnabled ? 'Aktif' : 'Santai'}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-pressed={!gameState.muted}
                  className="px-3.5 py-2 rounded-lg border-2 border-[#C8D6C5] bg-white hover:border-[#1E352B] text-xs font-bold flex items-center gap-1.5 min-h-[42px] whitespace-nowrap"
                >
                  {gameState.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {gameState.muted ? 'Musik Bisu' : 'Musik Aktif'}
                </button>
              </div>
            </div>

            {/* Bilah progres keseluruhan */}
            <div className="space-y-1.5">
              <div className="h-4 bg-white border-2 border-[#1E352B] rounded-md overflow-hidden">
                <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="w-full h-full block">
                  <rect
                    x="0"
                    y="0"
                    width={(completedCount / GAME_CONFIG.levels.length) * 100}
                    height="10"
                    fill="#059669"
                  />
                </svg>
              </div>
            </div>

            {/* Kartu 5 Level */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {GAME_CONFIG.levels.map((level) => {
                const progress = gameState.levelProgress[level.id];
                const unlocked = level.id <= gameState.unlockedLevel;
                return (
                  <article
                    key={level.id}
                    className={`rounded-xl p-5 flex flex-col justify-between gap-4 ${
                      unlocked
                        ? 'pixel-card'
                        : 'bg-[#EEF2EC] border-2 border-[#B8C7B4] opacity-80'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#3F5C4E]">
                        <span className="font-mono font-bold text-[#172B22]">
                          Level {level.id} · {level.tpCode}
                        </span>
                        <span>{level.difficultyLabel}</span>
                      </div>

                      <h2 className="font-display text-xl font-extrabold text-[#172B22] leading-snug">
                        {level.title}
                      </h2>

                      <p className="text-sm text-[#2C473B] leading-relaxed">{level.tpSummary}</p>

                      <p className="text-xs text-[#4C6B5C]">
                        {level.challenges.length} tantangan · ±{level.durationMinutes} menit
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-[#E2EBE0]">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1" aria-label={`${progress.stars} dari 3 bintang`}>
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-5 h-5 ${
                                n <= progress.stars
                                  ? 'fill-[#FACC15] text-[#854D0E]'
                                  : 'text-[#CBD5E1]'
                              }`}
                            />
                          ))}
                        </span>
                        <span className="font-mono text-xs font-bold text-[#2C473B] tabular-nums">
                          {progress.bestScore > 0 ? `Terbaik: ${progress.bestScore} pt` : 'Belum ada skor'}
                        </span>
                      </div>

                      {unlocked ? (
                        <button
                          type="button"
                          onClick={() => startLevel(level.id)}
                          className={`w-full py-3 px-4 rounded-lg font-display text-sm font-extrabold min-h-[46px] flex items-center justify-center gap-2 ${
                            progress.completed ? 'pixel-btn bg-white text-[#172B22]' : 'pixel-btn-gold'
                          }`}
                        >
                          {progress.completed ? (
                            <>
                              <RotateCcw className="w-4 h-4" />
                              Ulangi Level
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4" />
                              Mulai Level {level.id}
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="w-full py-3 px-4 rounded-lg border-2 border-[#B8C7B4] bg-[#E3EAE0] text-xs font-bold text-[#526B5E] min-h-[46px] flex items-center justify-center gap-2 cursor-not-allowed"
                        >
                          <Lock className="w-4 h-4" />
                          Lulus Level {level.id - 1} (≥60%)
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}

              {/* Kartu pintasan Lab Filtrasi bebas */}
              <article className="rounded-xl p-5 bg-[#E0F2FE] border-2 border-[#1E352B] shadow-[0_5px_0_#1E352B] flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <p className="font-mono text-xs font-bold text-[#0369A1]">Eksperimen Bebas</p>
                  <h2 className="font-display text-xl font-extrabold text-[#172B22]">
                    Lab Filtrasi Tambang
                  </h2>
                  <p className="text-sm text-[#1E3A4C] leading-relaxed">
                    Uji langsung 3 sampel air tambang (lumpur emas, pasir besi, dan air payau bergaram) tanpa batas nyawa.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('LAB')}
                  className="pixel-btn-emerald w-full py-3 px-4 rounded-lg font-display text-sm font-extrabold min-h-[46px]"
                >
                  Buka Lab Filtrasi
                </button>
              </article>
            </div>
          </div>
        )}

        {/* === ARENA BERMAIN === */}
        {screen === 'PLAYING' && session && activeLevel && (
          <ChallengeArena
            key={`${session.key}-${session.questions[session.currentIndex].id}`}
            challenge={session.questions[session.currentIndex]}
            levelTitle={`Level ${activeLevel.id}: ${activeLevel.title}`}
            questionIndex={session.currentIndex}
            totalQuestions={session.questions.length}
            currentStreak={gameState.currentStreak}
            timerEnabled={gameState.timerEnabled}
            onOpenPeriodic={() => setPeriodicOpen(true)}
            onResult={handleChallengeResult}
            onNext={handleNextChallenge}
            isLastOrFailed={
              session.lastAnswerWasFinalFail ||
              session.currentIndex >= session.questions.length - 1
            }
          />
        )}

        {/* === LEVEL TUNTAS === */}
        {screen === 'LEVEL_COMPLETE' && session && activeLevel && (
          <div className="relative max-w-xl mx-auto">
            {/* Konfeti CSS ringan (otomatis mati pada prefers-reduced-motion) */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden z-40" aria-hidden="true">
              {CONFETTI_PIECES.map((cls, i) => (
                <span
                  key={i}
                  className={`absolute top-0 w-3 h-3 border border-[#1E352B] animate-confetti ${cls}`}
                />
              ))}
            </div>

            <div className="pixel-card rounded-xl p-6 sm:p-8 text-center space-y-5 animate-pop-in">
              <div className="flex justify-center">
                <ProfAurum mood="celebrate" size="lg" />
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs font-bold text-[#047857]">
                  Level {activeLevel.id} Tuntas
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172B22]">
                  {activeLevel.title}
                </h1>
              </div>

              <div className="flex justify-center gap-2" aria-label="Peringkat bintang">
                {[1, 2, 3].map((n) => {
                  const earned = computeStars(session.runCorrect, session.questions.length);
                  return (
                    <Star
                      key={n}
                      className={`w-10 h-10 ${
                        n <= earned ? 'fill-[#FACC15] text-[#854D0E]' : 'text-[#CBD5E1]'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-3 bg-[#F3F7F1] border-2 border-[#C8D6C5] rounded-lg p-4">
                <div>
                  <p className="text-xs text-[#3F5C4E]">Benar</p>
                  <p className="font-mono text-xl font-bold tabular-nums">
                    {session.runCorrect}/{session.questions.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#3F5C4E]">Skor Level</p>
                  <p className="font-mono text-xl font-bold tabular-nums">{session.runScore}</p>
                </div>
                <div>
                  <p className="text-xs text-[#3F5C4E]">Sisa Hati</p>
                  <p className="font-mono text-xl font-bold tabular-nums">{session.lives}</p>
                </div>
              </div>

              {session.newBadges.length > 0 && (
                <div className="rounded-lg border-2 border-[#CA8A04] bg-[#FEFCE8] p-3.5 text-sm">
                  <p className="font-bold text-[#172B22]">Lencana baru terbuka:</p>
                  <p className="text-[#422006] mt-0.5">
                    {Array.from(new Set(session.newBadges))
                      .map((id) => GAME_CONFIG.badges.find((b) => b.id === id)?.title || id)
                      .join(' · ')}
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
                {activeLevel.id < GAME_CONFIG.levels.length ? (
                  <button
                    type="button"
                    onClick={() => startLevel(activeLevel.id + 1)}
                    className="pixel-btn-gold px-6 py-3 rounded-lg font-display font-extrabold text-sm min-h-[46px]"
                  >
                    Lanjut Level {activeLevel.id + 1}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('REPORT')}
                    className="pixel-btn-gold px-6 py-3 rounded-lg font-display font-extrabold text-sm min-h-[46px]"
                  >
                    Lihat Laporan Akhir & PDF
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startLevel(activeLevel.id)}
                  className="pixel-btn bg-white px-5 py-3 rounded-lg font-semibold text-sm min-h-[46px]"
                >
                  Ulangi Level
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === ULANG LEVEL (BUKAN GAME OVER PERMANEN) === */}
        {screen === 'LEVEL_FAILED' && session && activeLevel && (
          <div className="max-w-xl mx-auto pixel-card rounded-xl p-6 sm:p-8 text-center space-y-5 animate-pop-in">
            <div className="flex justify-center">
              <ProfAurum mood="encourage" size="lg" />
            </div>
            <div className="space-y-1.5">
              <p className="font-mono text-xs font-bold text-[#B45309]">
                Level {activeLevel.id} · Perlu Dicoba Lagi
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172B22]">
                Yuk Ulangi dengan Semangat Baru!
              </h1>
              <p className="text-sm text-[#2C473B] leading-relaxed">
                {session.lives <= 0
                  ? 'Kesempatan hatimu habis pada percobaan ini, namun progres level sebelumnya tetap aman dan tidak ada pengurangan poin.'
                  : `Kamu menjawab benar ${session.runCorrect} dari ${session.questions.length} soal. Dibutuhkan minimal ${Math.ceil(
                      session.questions.length * GAME_CONFIG.rules.passThresholdRatio
                    )} benar (60%) untuk membuka level berikutnya.`}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => startLevel(activeLevel.id)}
                className="pixel-btn-gold px-6 py-3 rounded-lg font-display font-extrabold text-sm min-h-[46px] flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Coba Lagi (Soal Diacak)
              </button>
              <button
                type="button"
                onClick={() => navigate('MAP')}
                className="pixel-btn bg-white px-5 py-3 rounded-lg font-semibold text-sm min-h-[46px]"
              >
                Kembali ke Peta
              </button>
            </div>
          </div>
        )}

        {/* === LAB FILTRASI INTERAKTIF === */}
        {screen === 'LAB' && (
          <div className="space-y-6 animate-pop-in">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#3F5C4E]">
                  TP-5.4 · Eksperimen Virtual Pemisahan Campuran
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172B22]">
                  Lab Simulasi Filtrasi Tambang Emas
                </h1>
                <p className="text-sm text-[#2C473B] max-w-2xl">
                  Pilih sampel air tambang, aktifkan alat pra-perlakuan, atur urutan 4 lapisan media penyaring, lalu amati hasil kejernihan serta partikel yang lolos.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-pressed={!gameState.muted}
                  className="px-3.5 py-2.5 rounded-lg border-2 border-[#C8D6C5] bg-white hover:border-[#1E352B] text-xs font-bold flex items-center gap-1.5 min-h-[42px]"
                >
                  {gameState.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {gameState.muted ? 'Musik Bisu' : 'Musik Aktif'}
                </button>
                <button
                  type="button"
                  onClick={() => setPeriodicOpen(true)}
                  className="px-4 py-2.5 rounded-lg border-2 border-[#1E352B] bg-white hover:bg-[#FEFCE8] text-xs font-bold flex items-center gap-1.5 min-h-[42px]"
                >
                  <Table2 className="w-4 h-4" />
                  Tabel Periodik
                </button>
              </div>
            </div>

            <div className="pixel-card rounded-xl p-5 sm:p-6">
              <FiltrationLab mode="sandbox" />
            </div>
          </div>
        )}

        {/* === PAPAN SKOR LOKAL (TOP 5 PERANGKAT) === */}
        {screen === 'LEADERBOARD' && (
          <div className="max-w-3xl mx-auto space-y-6 animate-pop-in">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#3F5C4E]">
                  Tersimpan lokal di perangkat ini · 5 skor tertinggi
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172B22]">
                  Papan Skor Lokal
                </h1>
              </div>
              <button
                type="button"
                onClick={() => downloadStudentPdfReport(gameState)}
                className="pixel-btn-gold px-4 py-2.5 rounded-lg font-display text-xs sm:text-sm font-extrabold flex items-center gap-2 min-h-[42px]"
              >
                <Download className="w-4 h-4" />
                Unduh PDF Saya
              </button>
            </div>

            <div className="bg-white border-2 border-[#1E352B] shadow-[0_5px_0_#1E352B] rounded-xl overflow-x-auto">
              {leaderboard.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <Trophy className="w-10 h-10 text-[#CA8A04] mx-auto" />
                  <p className="font-display text-lg font-bold text-[#172B22]">
                    Belum ada skor tercatat
                  </p>
                  <p className="text-sm text-[#3F5C4E]">
                    Selesaikan minimal satu level untuk menampilkan namamu di papan skor perangkat ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('MAP')}
                    className="pixel-btn-gold px-5 py-2.5 rounded-lg font-display text-sm font-extrabold"
                  >
                    Pilih Level
                  </button>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F3F7F1] border-b-2 border-[#1E352B] text-xs font-bold text-[#172B22]">
                      <th className="py-3.5 px-4">Peringkat</th>
                      <th className="py-3.5 px-4">Nama Siswa</th>
                      <th className="py-3.5 px-4">Kelas</th>
                      <th className="py-3.5 px-4">Bintang</th>
                      <th className="py-3.5 px-4">Tanggal</th>
                      <th className="py-3.5 px-4 text-right">Skor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2EBE0]">
                    {leaderboard.map((entry, idx) => (
                      <tr key={entry.id} className={idx === 0 ? 'bg-[#FEFCE8]' : ''}>
                        <td className="py-3.5 px-4 font-mono font-extrabold text-[#172B22] tabular-nums">
                          #{idx + 1}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-[#172B22]">{entry.playerName}</td>
                        <td className="py-3.5 px-4 text-[#3F5C4E]">{entry.playerClass}</td>
                        <td className="py-3.5 px-4 font-mono tabular-nums">
                          {entry.stars}/{maxStars}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#3F5C4E] whitespace-nowrap">
                          {entry.dateLabel}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-extrabold text-right text-[#172B22] tabular-nums">
                          {entry.score}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* === LAPORAN AKHIR & PDF === */}
        {screen === 'REPORT' && (
          <FinalReportView
            state={gameState}
            onGoMap={() => navigate('MAP')}
            onRequestRestart={() => setRestartModalOpen(true)}
          />
        )}

        {/* === PANDUAN GURU & LANGKAH 0 === */}
        {screen === 'GUIDE' && <TeacherGuideView />}
      </main>

      {/* FOOTER RINGKAS */}
      {screen !== 'PLAYING' && (
        <footer className="border-t border-[#D2DFCE] bg-white/80 mt-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#466355]">
            <p>
              {GAME_CONFIG.school} · IPA Kelas 8 Fase D · {GAME_CONFIG.topic}
            </p>
            <div className="flex items-center gap-5 font-semibold">
              <button type="button" onClick={() => setPeriodicOpen(true)} className="hover:text-[#172B22] hover:underline">
                Tabel Periodik
              </button>
              <button type="button" onClick={() => navigate('GUIDE')} className="hover:text-[#172B22] hover:underline">
                Panduan Guru
              </button>
              <button type="button" onClick={() => setRestartModalOpen(true)} className="hover:text-[#991B1B] hover:underline">
                Mulai Ulang
              </button>
            </div>
          </div>
        </footer>
      )}

      {/* MODAL TABEL PERIODIK */}
      <PeriodicTableModal open={periodicOpen} onClose={() => setPeriodicOpen(false)} />

      {/* MODAL KONFIRMASI MULAI ULANG (pengganti window.confirm) */}
      {restartModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-title"
        >
          <div className="pixel-card rounded-xl max-w-md w-full p-6 space-y-4 animate-pop-in">
            <h2 id="restart-title" className="font-display text-xl font-extrabold text-[#172B22]">
              Mulai Ulang Permainan?
            </h2>
            <p className="text-sm text-[#2C473B] leading-relaxed">
              Nama siswa, progres level, bintang, lencana, dan riwayat jawaban sesi ini akan dihapus.
              Pastikan kamu sudah menekan <strong>Unduh Laporan PDF</strong> bila diperlukan. Papan skor tertinggi perangkat tetap tersimpan.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRestartModalOpen(false)}
                className="px-4 py-2.5 rounded-lg border-2 border-[#C8D6C5] bg-white font-semibold text-sm min-h-[44px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmRestart}
                className="px-4 py-2.5 rounded-lg border-2 border-[#1E352B] bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm min-h-[44px]"
              >
                Ya, Mulai Ulang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST LENCANA BARU */}
      {toastBadge && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 pixel-card bg-[#FEFCE8] rounded-xl px-4 py-3 flex items-center gap-3 max-w-xs animate-pop-in"
        >
          <Award className="w-7 h-7 text-[#CA8A04] shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] font-mono font-bold text-[#854D0E]">Lencana Terbuka!</p>
            <p className="font-display text-sm font-extrabold text-[#172B22] truncate">
              {toastBadge.title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
