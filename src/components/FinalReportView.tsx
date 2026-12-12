import React from 'react';
import { Award, Download, Map as MapIcon, RotateCcw, Star } from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';
import { downloadStudentPdfReport } from '../utils/pdfReport';
import { AnswerRecord, GameState } from '../utils/storage';
import { ProfAurum } from './MascotAndVisuals';

interface FinalReportViewProps {
  state: GameState;
  onGoMap: () => void;
  onRequestRestart: () => void;
}

function latestByChallenge(history: AnswerRecord[]): AnswerRecord[] {
  const map = new Map<string, AnswerRecord>();
  for (const r of history) {
    map.set(r.challengeId, r);
  }
  return Array.from(map.values());
}

export const FinalReportView: React.FC<FinalReportViewProps> = ({
  state,
  onGoMap,
  onRequestRestart,
}) => {
  const totalStars = Object.values(state.levelProgress).reduce((s, lp) => s + lp.stars, 0);
  const maxStars = GAME_CONFIG.levels.length * 3;
  const completedLevels = Object.values(state.levelProgress).filter((lp) => lp.completed).length;

  const latest = latestByChallenge(state.history);
  const tpStats = GAME_CONFIG.learningObjectives.map((tp) => {
    const items = latest.filter((r) => r.conceptCode === tp.code);
    const correct = items.filter((r) => r.isCorrect).length;
    const wrong = items.length - correct;
    const pct = items.length > 0 ? Math.round((correct / items.length) * 100) : null;
    return { ...tp, attempted: items.length, correct, wrong, pct };
  });

  const needReview = tpStats.filter((t) => t.pct !== null && t.pct < 75);
  const wrongHistory = state.history.filter((r) => !r.isCorrect);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-pop-in">
      {/* Header laporan */}
      <div className="pixel-card rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <ProfAurum mood={completedLevels === GAME_CONFIG.levels.length ? 'celebrate' : 'happy'} size="md" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#3F5C4E]">
              {GAME_CONFIG.school} · {GAME_CONFIG.subject} {GAME_CONFIG.grade}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172B22]">
              Laporan Belajar {state.playerName.trim() || 'Peneliti Muda'}
            </h1>
            <p className="text-sm text-[#3F5C4E]">
              Kelas {state.playerClass || '-'} · Topik {GAME_CONFIG.topic}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => downloadStudentPdfReport(state)}
            className="pixel-btn-gold px-5 py-3 rounded-lg font-display font-extrabold text-sm flex items-center gap-2 min-h-[46px] whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Unduh Laporan PDF
          </button>
          <button
            type="button"
            onClick={onGoMap}
            className="pixel-btn bg-white px-4 py-3 rounded-lg font-semibold text-sm text-[#172B22] flex items-center gap-2 min-h-[46px] whitespace-nowrap"
          >
            <MapIcon className="w-4 h-4" />
            Peta Level
          </button>
        </div>
      </div>

      {/* Ringkasan angka (4 kolom) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Skor Total', value: `${state.totalScore}` },
          { label: 'Bintang Terkumpul', value: `${totalStars} / ${maxStars}` },
          { label: 'Level Tuntas', value: `${completedLevels} / ${GAME_CONFIG.levels.length}` },
          { label: 'Streak Tertinggi', value: `${state.maxStreak}×` },
        ].map((metric) => (
          <div key={metric.label} className="pixel-card-soft rounded-xl p-4 sm:p-5">
            <p className="text-xs font-medium text-[#3F5C4E]">{metric.label}</p>
            <p className="font-mono text-2xl sm:text-3xl font-bold text-[#172B22] mt-1 tabular-nums">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      {/* Bintang per level */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-extrabold text-[#172B22]">
          Capaian per Level
        </h2>
        <div className="overflow-x-auto bg-white border-2 border-[#1E352B] rounded-xl">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F3F7F1] border-b-2 border-[#1E352B] text-xs font-bold text-[#172B22]">
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Benar Terbaik</th>
                <th className="py-3 px-4">Bintang</th>
                <th className="py-3 px-4 text-right">Skor Terbaik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE0]">
              {GAME_CONFIG.levels.map((level) => {
                const lp = state.levelProgress[level.id];
                return (
                  <tr key={level.id}>
                    <td className="py-3 px-4 font-semibold text-[#172B22]">
                      <span className="font-mono text-xs text-[#3F5C4E] mr-2">L{level.id}</span>
                      {level.title}
                    </td>
                    <td className="py-3 px-4 text-xs font-bold">
                      {lp.completed ? (
                        <span className="text-[#047857]">✓ Tuntas</span>
                      ) : lp.attempts > 0 ? (
                        <span className="text-[#B45309]">Belum lulus</span>
                      ) : (
                        <span className="text-[#64746C]">Belum dicoba</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums">
                      {lp.bestCorrect}/{lp.totalQuestions}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-0.5" aria-label={`${lp.stars} dari 3 bintang`}>
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              n <= lp.stars
                                ? 'fill-[#FACC15] text-[#854D0E]'
                                : 'text-[#CBD5E1]'
                            }`}
                          />
                        ))}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-right tabular-nums">
                      {lp.bestScore}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lencana */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-extrabold text-[#172B22]">
          Lencana ({state.badges.length}/{GAME_CONFIG.badges.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {GAME_CONFIG.badges.map((badge) => {
            const earned = state.badges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border-2 p-4 space-y-2 ${
                  earned
                    ? 'bg-[#FEFCE8] border-[#1E352B]'
                    : 'bg-[#F8FAFC] border-[#CBD5E1] opacity-60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-extrabold px-2 py-1 rounded border-2 border-[#1E352B] bg-white">
                    {badge.symbol}
                  </span>
                  <Award className={`w-5 h-5 ${earned ? 'text-[#CA8A04]' : 'text-[#94A3B8]'}`} />
                </div>
                <p className="font-display text-sm font-bold text-[#172B22]">{badge.title}</p>
                <p className="text-xs text-[#3F5C4E] leading-snug">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Penguasaan per konsep / TP */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-xl font-extrabold text-[#172B22]">
            Akurasi per Tujuan Pembelajaran
          </h2>
          <div className="bg-white border-2 border-[#1E352B] rounded-xl divide-y divide-[#E2EBE0]">
            {tpStats.map((tp) => (
              <div key={tp.code} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-mono font-bold text-[#172B22]">{tp.code}</span>
                  <span className="font-mono text-xs font-semibold text-[#2C473B] tabular-nums">
                    {tp.attempted > 0
                      ? `Benar ${tp.correct} · Salah ${tp.wrong} · ${tp.pct}%`
                      : 'Belum dikerjakan'}
                  </span>
                </div>
                <p className="text-xs text-[#3F5C4E]">{tp.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-xl font-extrabold text-[#172B22]">
            Konsep yang Perlu Diulang
          </h2>
          <div className="bg-white border-2 border-[#1E352B] rounded-xl p-5 space-y-3">
            {needReview.length > 0 ? (
              needReview.map((item) => (
                <div key={item.code} className="pb-3 last:pb-0 border-b last:border-b-0 border-[#E2EBE0]">
                  <p className="font-mono text-xs font-bold text-[#B45309]">
                    {item.code} ({item.pct}% benar)
                  </p>
                  <p className="text-sm text-[#172B22] mt-0.5">{item.text}</p>
                </div>
              ))
            ) : latest.length > 0 ? (
              <p className="text-sm font-medium text-[#047857] leading-relaxed">
                ✓ Semua tujuan pembelajaran yang kamu kerjakan sudah mencapai minimal 75%.
                Lanjutkan tantangan berikutnya atau coba variasi sampel di Lab Filtrasi!
              </p>
            ) : (
              <p className="text-sm text-[#3F5C4E] leading-relaxed">
                Belum ada soal yang tercatat. Mulai dari Level 1 untuk melihat analisis pemahamanmu.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onRequestRestart}
            className="w-full px-4 py-3 rounded-lg border-2 border-[#DC2626] bg-white hover:bg-[#FEF2F2] text-sm font-bold text-[#991B1B] flex items-center justify-center gap-2 min-h-[46px]"
          >
            <RotateCcw className="w-4 h-4" />
            Mulai Ulang dari Awal
          </button>
        </div>
      </section>

      {/* Riwayat soal salah untuk refleksi */}
      {wrongHistory.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-extrabold text-[#172B22]">
            Catatan Evaluasi & Pembahasan ({wrongHistory.length})
          </h2>
          <div className="space-y-3">
            {wrongHistory.map((rec, idx) => (
              <div
                key={`${rec.challengeId}-${rec.timestamp}-${idx}`}
                className="bg-white border-2 border-[#C8D6C5] rounded-xl p-4 space-y-1.5"
              >
                <p className="text-xs font-mono font-semibold text-[#3F5C4E]">
                  Level {rec.levelId} · {rec.conceptLabel}
                </p>
                <p className="text-sm font-bold text-[#172B22]">{rec.prompt}</p>
                <p className="text-xs text-[#991B1B]">
                  Jawabanmu: <span className="font-semibold">{rec.userAnswer}</span> · Kunci:{' '}
                  <span className="font-semibold text-[#065F46]">{rec.correctAnswer}</span>
                </p>
                <p className="text-xs text-[#2C473B] leading-relaxed">{rec.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
