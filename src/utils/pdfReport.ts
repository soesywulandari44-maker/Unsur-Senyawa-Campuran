import { jsPDF } from 'jspdf';
import { GAME_CONFIG } from '../config/gameConfig';
import { AnswerRecord, GameState } from './storage';

/** Mengubah simbol subscript/matematika Unicode agar selalu rapi pada font standar PDF Helvetica */
function pdfSafeText(input: string): string {
  return input
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/₄/g, '4')
    .replace(/₅/g, '5')
    .replace(/³ /g, '3 ')
    .replace(/³/g, '^3')
    .replace(/µ/g, 'u')
    .replace(/°/g, ' derajat ')
    .replace(/→/g, '->')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/÷/g, '/')
    .replace(/×/g, 'x')
    .replace(/±/g, '+/-')
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/—/g, '-')
    .replace(/·/g, '|')
    .replace(/ρ/g, 'rho');
}

function getLatestAnswersByChallenge(history: AnswerRecord[]): AnswerRecord[] {
  const map = new Map<string, AnswerRecord>();
  for (const record of history) {
    map.set(record.challengeId, record);
  }
  return Array.from(map.values());
}

export function downloadStudentPdfReport(state: GameState): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 16;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // Header Banner
  doc.setFillColor(23, 43, 34);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(250, 204, 21);
  doc.rect(0, 34, pageWidth, 2.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('LAPORAN HASIL PEMBELAJARAN INTERAKTIF', margin, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    pdfSafeText(`${GAME_CONFIG.appName}: ${GAME_CONFIG.subtitle} | ${GAME_CONFIG.school}`),
    margin,
    21
  );
  doc.text(
    pdfSafeText(`${GAME_CONFIG.subject} - ${GAME_CONFIG.grade} | Topik: ${GAME_CONFIG.topic}`),
    margin,
    27
  );

  y = 44;

  // Identitas Siswa & Skor Total
  const studentName = state.playerName.trim() || 'Peneliti Muda';
  const dateText = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const totalStars = Object.values(state.levelProgress).reduce((s, lp) => s + lp.stars, 0);
  const maxStars = GAME_CONFIG.levels.length * 3;
  const completedCount = Object.values(state.levelProgress).filter((lp) => lp.completed).length;

  doc.setDrawColor(30, 53, 43);
  doc.setFillColor(243, 247, 241);
  doc.rect(margin, y, contentWidth, 26, 'FD');

  doc.setTextColor(23, 43, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Nama Siswa', margin + 4, y + 7);
  doc.text('Kelas', margin + 4, y + 14);
  doc.text('Tanggal', margin + 4, y + 21);

  doc.setFont('helvetica', 'normal');
  doc.text(`: ${pdfSafeText(studentName)}`, margin + 30, y + 7);
  doc.text(`: ${pdfSafeText(state.playerClass || '-')}`, margin + 30, y + 14);
  doc.text(`: ${pdfSafeText(dateText)}`, margin + 30, y + 21);

  doc.setFont('helvetica', 'bold');
  doc.text('Skor Total', margin + 115, y + 7);
  doc.text('Bintang', margin + 115, y + 14);
  doc.text('Level Tuntas', margin + 115, y + 21);

  doc.setFont('helvetica', 'normal');
  doc.text(`: ${state.totalScore} poin`, margin + 142, y + 7);
  doc.text(`: ${totalStars} / ${maxStars}`, margin + 142, y + 14);
  doc.text(`: ${completedCount} / ${GAME_CONFIG.levels.length}`, margin + 142, y + 21);

  y += 34;

  // Lencana
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Lencana yang Diperoleh', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const badgeNames =
    state.badges.length > 0
      ? state.badges
          .map((id) => GAME_CONFIG.badges.find((b) => b.id === id)?.title || id)
          .join(', ')
      : 'Belum ada lencana yang terbuka.';
  const badgeLines = doc.splitTextToSize(pdfSafeText(badgeNames), contentWidth);
  doc.text(badgeLines, margin, y);
  y += badgeLines.length * 5 + 5;

  // Ringkasan Per Level
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Ringkasan Hasil per Level', margin, y);
  y += 5;

  doc.setFillColor(220, 232, 217);
  doc.rect(margin, y, contentWidth, 7, 'FD');
  doc.setFontSize(9);
  doc.text('Level', margin + 3, y + 4.8);
  doc.text('Status', margin + 88, y + 4.8);
  doc.text('Benar Terbaik', margin + 116, y + 4.8);
  doc.text('Bintang', margin + 145, y + 4.8);
  doc.text('Skor', margin + 166, y + 4.8);
  y += 7;

  doc.setFont('helvetica', 'normal');
  for (const level of GAME_CONFIG.levels) {
    const lp = state.levelProgress[level.id];
    ensureSpace(8);
    doc.rect(margin, y, contentWidth, 7, 'D');
    doc.text(pdfSafeText(`L${level.id}. ${level.title}`), margin + 3, y + 4.8);
    doc.text(lp.completed ? 'Tuntas' : lp.attempts > 0 ? 'Belum Lulus' : 'Belum Dicoba', margin + 88, y + 4.8);
    doc.text(`${lp.bestCorrect} / ${lp.totalQuestions}`, margin + 119, y + 4.8);
    doc.text(`${lp.stars} / 3`, margin + 146, y + 4.8);
    doc.text(`${lp.bestScore}`, margin + 166, y + 4.8);
    y += 7;
  }

  y += 8;

  // Ringkasan per Tujuan Pembelajaran (Konsep)
  ensureSpace(32);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Penguasaan per Tujuan Pembelajaran', margin, y);
  y += 6;

  const latest = getLatestAnswersByChallenge(state.history);
  const weakConcepts: string[] = [];

  doc.setFontSize(9.2);
  for (const tp of GAME_CONFIG.learningObjectives) {
    const items = latest.filter((r) => r.conceptCode === tp.code);
    const right = items.filter((r) => r.isCorrect).length;
    const wrong = items.length - right;
    const pct = items.length > 0 ? Math.round((right / items.length) * 100) : null;
    if (pct !== null && pct < 75) {
      weakConcepts.push(`${tp.code}: ${tp.text}`);
    }
    ensureSpace(10);
    doc.setFont('helvetica', 'bold');
    const statusStr = items.length > 0 ? `Benar ${right}, Salah ${wrong} (${pct}%)` : 'Belum dikerjakan';
    doc.text(`${tp.code} - ${statusStr}`, margin, y);
    y += 4.3;
    doc.setFont('helvetica', 'normal');
    const descLines = doc.splitTextToSize(pdfSafeText(tp.text), contentWidth);
    doc.text(descLines, margin + 2, y);
    y += descLines.length * 4.2 + 2;
  }

  y += 3;
  ensureSpace(18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Saran Konsep yang Perlu Diulang', margin, y);
  y += 5.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  const advice =
    weakConcepts.length > 0
      ? weakConcepts.map((c, idx) => `${idx + 1}. ${c}`).join('\n')
      : latest.length > 0
        ? 'Penguasaan konsep sangat baik di seluruh tujuan pembelajaran yang telah dikerjakan. Pertahankan!'
        : 'Kerjakan minimal satu level terlebih dahulu untuk melihat rekomendasi materi.';
  const adviceLines = doc.splitTextToSize(pdfSafeText(advice), contentWidth);
  doc.text(adviceLines, margin, y);
  y += adviceLines.length * 4.5 + 6;

  // Daftar Soal yang Pernah Salah Beserta Pembahasannya
  const wrongRecords = state.history.filter((r) => !r.isCorrect);
  ensureSpace(18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Daftar Jawaban Salah & Pembahasan (${wrongRecords.length})`, margin, y);
  y += 6;

  if (wrongRecords.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text('Tidak ada catatan jawaban salah. Luar biasa!', margin, y);
  } else {
    wrongRecords.forEach((rec, index) => {
      const qLines = doc.splitTextToSize(
        pdfSafeText(`${index + 1}. [L${rec.levelId} | ${rec.conceptLabel}] ${rec.prompt}`),
        contentWidth - 4
      );
      const ansLines = doc.splitTextToSize(
        pdfSafeText(`Jawaban kamu: ${rec.userAnswer}  |  Kunci: ${rec.correctAnswer}`),
        contentWidth - 4
      );
      const expLines = doc.splitTextToSize(
        pdfSafeText(`Pembahasan: ${rec.explanation}`),
        contentWidth - 4
      );
      const blockHeight = (qLines.length + ansLines.length + expLines.length) * 4.2 + 6;
      ensureSpace(blockHeight);

      doc.setDrawColor(200, 214, 197);
      doc.setFillColor(255, 255, 255);
      doc.rect(margin, y - 3.2, contentWidth, blockHeight - 1, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(23, 43, 34);
      doc.text(qLines, margin + 2, y);
      y += qLines.length * 4.2 + 0.5;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 40, 40);
      doc.text(ansLines, margin + 2, y);
      y += ansLines.length * 4.2 + 0.5;

      doc.setTextColor(30, 53, 43);
      doc.text(expLines, margin + 2, y);
      y += expLines.length * 4.2 + 5;
    });
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 108);
    doc.text(
      pdfSafeText(`${GAME_CONFIG.school} | ${GAME_CONFIG.appName}`),
      margin,
      pageHeight - 8
    );
    doc.text(`Halaman ${p} / ${totalPages}`, pageWidth - margin - 22, pageHeight - 8);
  }

  const safeSlugName = studentName
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'Siswa';
  doc.save(`Hasil_${GAME_CONFIG.topicFileSlug}_${safeSlugName}.pdf`);
}
