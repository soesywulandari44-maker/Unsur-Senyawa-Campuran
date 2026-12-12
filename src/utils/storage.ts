import { BadgeConfig, GAME_CONFIG } from '../config/gameConfig';

export interface AnswerRecord {
  challengeId: string;
  levelId: number;
  conceptCode: 'TP-5.1' | 'TP-5.2' | 'TP-5.3' | 'TP-5.4';
  conceptLabel: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  hintsUsed: number;
  explanation: string;
  timestamp: number;
}

export interface LevelProgress {
  completed: boolean;
  bestScore: number;
  bestCorrect: number;
  totalQuestions: number;
  stars: number; // 0 - 3
  attempts: number;
  flawless: boolean;
}

export interface GameState {
  playerName: string;
  playerClass: string;
  totalScore: number;
  currentStreak: number;
  maxStreak: number;
  unlockedLevel: number;
  muted: boolean;
  timerEnabled: boolean;
  badges: BadgeConfig['id'][];
  levelProgress: Record<number, LevelProgress>;
  history: AnswerRecord[];
  updatedAt: number;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  playerClass: string;
  score: number;
  stars: number;
  levelsCompleted: number;
  dateLabel: string;
}

const STATE_KEY = 'tambang_aurum_state_v1';
const BOARD_KEY = 'tambang_aurum_leaderboard_v1';

export function createInitialGameState(): GameState {
  const levelProgress: Record<number, LevelProgress> = {};
  for (const level of GAME_CONFIG.levels) {
    levelProgress[level.id] = {
      completed: false,
      bestScore: 0,
      bestCorrect: 0,
      totalQuestions: level.challenges.length,
      stars: 0,
      attempts: 0,
      flawless: false,
    };
  }
  return {
    playerName: '',
    playerClass: '8A',
    totalScore: 0,
    currentStreak: 0,
    maxStreak: 0,
    unlockedLevel: 1,
    muted: false,
    timerEnabled: true,
    badges: [],
    levelProgress,
    history: [],
    updatedAt: Date.now(),
  };
}

export function loadGameState(): GameState {
  const fallback = createInitialGameState();
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const mergedProgress: Record<number, LevelProgress> = { ...fallback.levelProgress };
    if (parsed.levelProgress && typeof parsed.levelProgress === 'object') {
      for (const level of GAME_CONFIG.levels) {
        const saved = parsed.levelProgress[level.id];
        if (saved) {
          mergedProgress[level.id] = {
            completed: Boolean(saved.completed),
            bestScore: Number(saved.bestScore) || 0,
            bestCorrect: Number(saved.bestCorrect) || 0,
            totalQuestions: level.challenges.length,
            stars: Math.min(3, Math.max(0, Number(saved.stars) || 0)),
            attempts: Number(saved.attempts) || 0,
            flawless: Boolean(saved.flawless),
          };
        }
      }
    }
    return {
      ...fallback,
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName : '',
      playerClass: typeof parsed.playerClass === 'string' ? parsed.playerClass : '8A',
      totalScore: Number(parsed.totalScore) || 0,
      currentStreak: Number(parsed.currentStreak) || 0,
      maxStreak: Number(parsed.maxStreak) || 0,
      unlockedLevel: Math.min(
        GAME_CONFIG.levels.length,
        Math.max(1, Number(parsed.unlockedLevel) || 1)
      ),
      muted: Boolean(parsed.muted),
      timerEnabled: parsed.timerEnabled === undefined ? true : Boolean(parsed.timerEnabled),
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      levelProgress: mergedProgress,
      history: Array.isArray(parsed.history) ? parsed.history.slice(-150) : [],
      updatedAt: Number(parsed.updatedAt) || Date.now(),
    };
  } catch {
    return fallback;
  }
}

export function saveGameState(state: GameState): void {
  try {
    const payload: GameState = { ...state, updatedAt: Date.now() };
    window.localStorage.setItem(STATE_KEY, JSON.stringify(payload));
  } catch {
    // Abaikan jika penyimpanan lokal penuh atau dibatasi mode privat browser
  }
}

export function clearGameState(): GameState {
  const fresh = createInitialGameState();
  try {
    window.localStorage.removeItem(STATE_KEY);
  } catch {
    // Abaikan
  }
  return fresh;
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = window.localStorage.getItem(BOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, GAME_CONFIG.rules.leaderboardSize);
  } catch {
    return [];
  }
}

export function upsertLeaderboard(state: GameState): LeaderboardEntry[] {
  const cleanName = state.playerName.trim() || 'Peneliti Muda';
  const totalStars = Object.values(state.levelProgress).reduce((sum, lp) => sum + lp.stars, 0);
  const levelsCompleted = Object.values(state.levelProgress).filter((lp) => lp.completed).length;

  const entry: LeaderboardEntry = {
    id: `${cleanName.toLowerCase()}__${state.playerClass.toLowerCase()}`,
    playerName: cleanName,
    playerClass: state.playerClass || '-',
    score: state.totalScore,
    stars: totalStars,
    levelsCompleted,
    dateLabel: new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  };

  const existing = loadLeaderboard().filter((e) => e.id !== entry.id);
  const prevMatch = loadLeaderboard().find((e) => e.id === entry.id);
  const finalEntry = prevMatch && prevMatch.score > entry.score ? prevMatch : entry;

  const updated = [...existing, finalEntry]
    .sort((a, b) => b.score - a.score || b.stars - a.stars)
    .slice(0, GAME_CONFIG.rules.leaderboardSize);

  try {
    window.localStorage.setItem(BOARD_KEY, JSON.stringify(updated));
  } catch {
    // Abaikan
  }
  return updated;
}

export function shuffleArray<T>(input: readonly T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function computeStars(correct: number, total: number): number {
  if (total <= 0) return 0;
  const ratio = correct / total;
  const { one, two, three } = GAME_CONFIG.rules.starThresholds;
  if (ratio >= three) return 3;
  if (ratio >= two) return 2;
  if (ratio >= one) return 1;
  return 0;
}

export function getStreakMultiplier(streak: number): number {
  if (streak >= GAME_CONFIG.rules.streakMultiplierThree) return 3;
  if (streak >= GAME_CONFIG.rules.streakMultiplierTwo) return 2;
  return 1;
}

export function calculateQuestionScore(
  isCorrect: boolean,
  elapsedSeconds: number,
  hintsUsed: number,
  timerEnabled: boolean,
  newStreak: number
): { base: number; speedBonus: number; multiplier: number; total: number } {
  if (!isCorrect) {
    return { base: 0, speedBonus: 0, multiplier: 1, total: 0 };
  }
  const { basePoints, maxSpeedBonus, relaxedTargetSeconds } = GAME_CONFIG.rules;

  let rawSpeedBonus = 0;
  if (timerEnabled) {
    const remainingRatio = Math.max(0, (relaxedTargetSeconds - elapsedSeconds) / relaxedTargetSeconds);
    rawSpeedBonus = Math.ceil(remainingRatio * maxSpeedBonus);
  } else {
    rawSpeedBonus = 2; // Bonus tenang saat timer dimatikan agar adil
  }

  // Petunjuk bertingkat mengurangi bonus kecepatan saja, tidak mengurangi poin dasar +10
  let adjustedBonus = rawSpeedBonus;
  if (hintsUsed === 1) adjustedBonus = Math.floor(rawSpeedBonus / 2);
  if (hintsUsed >= 2) adjustedBonus = 0;

  const multiplier = getStreakMultiplier(newStreak);
  const total = basePoints + adjustedBonus * multiplier;
  return { base: basePoints, speedBonus: adjustedBonus, multiplier, total };
}
