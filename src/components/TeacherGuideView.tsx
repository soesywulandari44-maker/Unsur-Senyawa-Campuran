import React from 'react';
import { GAME_CONFIG } from '../config/gameConfig';

export const TeacherGuideView: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-pop-in">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#3F5C4E]">
          {GAME_CONFIG.school} · {GAME_CONFIG.subject} {GAME_CONFIG.grade} · Estimasi {GAME_CONFIG.estimatedDuration}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#172B22] text-balance">
          Rancangan Pedagogis & Panduan Guru
        </h1>
        <p className="text-base text-[#3F5C4E] max-w-3xl leading-relaxed">
          Ringkasan Langkah 0 (konsep inti, miskonsepsi umum, pemetaan level terhadap Tujuan Pembelajaran),
          mekanik gamifikasi, serta petunjuk penyesuaian bank soal.
        </p>
      </div>

      {/* Konsep Inti */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="pixel-card-soft rounded-xl p-6 space-y-2">
          <h2 className="font-display text-lg font-extrabold text-[#172B22]">
            01. Pengetahuan Konseptual
          </h2>
          <p className="text-sm text-[#2C473B] leading-relaxed">
            {GAME_CONFIG.stepZeroSummary.conceptual}
          </p>
        </div>
        <div className="pixel-card-soft rounded-xl p-6 space-y-2">
          <h2 className="font-display text-lg font-extrabold text-[#172B22]">
            02. Keterampilan Prosedural
          </h2>
          <p className="text-sm text-[#2C473B] leading-relaxed">
            {GAME_CONFIG.stepZeroSummary.procedural}
          </p>
        </div>
      </section>

      {/* Miskonsepsi Umum */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-extrabold text-[#172B22]">
          Miskonsepsi Umum yang Diluruskan
        </h2>
        <div className="bg-white border-2 border-[#1E352B] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F3F7F1] border-b-2 border-[#1E352B] text-xs font-bold text-[#172B22]">
                <th className="py-3 px-4 w-1/2">Miskonsepsi Siswa</th>
                <th className="py-3 px-4 w-1/2">Pelurusan Ilmiah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE0]">
              {GAME_CONFIG.stepZeroSummary.misconceptions.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-4 text-[#7F1D1D] align-top">{row.myth}</td>
                  <td className="py-3 px-4 text-[#064E3B] align-top">{row.fact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Matriks Level */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-extrabold text-[#172B22]">
          Pembagian Konsep & Mekanik per Level
        </h2>
        <div className="bg-white border-2 border-[#1E352B] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F3F7F1] border-b-2 border-[#1E352B] text-xs font-bold text-[#172B22]">
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">TP</th>
                <th className="py-3 px-4">Fokus Materi</th>
                <th className="py-3 px-4">Mekanik Tantangan</th>
                <th className="py-3 px-4 text-right">Soal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2EBE0]">
              {GAME_CONFIG.levels.map((lv) => (
                <tr key={lv.id}>
                  <td className="py-3 px-4 font-bold text-[#172B22] whitespace-nowrap">
                    L{lv.id}. {lv.title}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs font-bold whitespace-nowrap">{lv.tpCode}</td>
                  <td className="py-3 px-4 text-[#2C473B]">{lv.tpSummary}</td>
                  <td className="py-3 px-4 text-xs text-[#3F5C4E]">{lv.mechanicsSummary}</td>
                  <td className="py-3 px-4 font-mono text-right tabular-nums">{lv.challenges.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Cara Penggunaan di Kelas */}
      <section className="pixel-card-soft rounded-xl p-6 space-y-4">
        <h2 className="font-display text-xl font-extrabold text-[#172B22]">
          Saran Alur Pembelajaran (± 120 Menit)
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-[#2C473B] leading-relaxed">
          <li>
            <strong>Eksplorasi Awal (15 menit):</strong> Arahkan siswa menuliskan nama & kelas, lalu membuka menu <em>Lab Filtrasi</em> untuk mencoba langsung menyaring sampel air sungai lumpur & air payau bergaram.
          </li>
          <li>
            <strong>Misi Berjenjang Level 1–3 (45 menit):</strong> Siswa menyelesaikan pengenalan unsur-senyawa-campuran, logam-nonlogam (dengan bantuan Tabel Periodik mini), serta perubahan sifat senyawa. Diskusikan miskonsepsi O₂ dan NaCl secara klasikal.
          </li>
          <li>
            <strong>Misi Berjenjang Level 4–5 (40 menit):</strong> Siswa membedakan larutan-koloid-suspensi, mengatur suhu destilasi etanol-air, menyusun menara filtrasi bertingkat, serta merancang alur pemisahan bijih emas tanpa raksa.
          </li>
          <li>
            <strong>Refleksi & Pengumpulan PDF (20 menit):</strong> Siswa membuka halaman <em>Laporan</em>, meninjau bagian "Konsep yang Perlu Diulang", lalu menekan <strong>Unduh Laporan PDF</strong> (<span className="font-mono text-xs">Hasil_UnsurSenyawaCampuran_[NamaSiswa].pdf</span>) untuk dikumpulkan ke guru.
          </li>
        </ol>
      </section>

      {/* Pengaturan Gamifikasi & Edit Soal */}
      <section className="pixel-card-soft rounded-xl p-6 space-y-2.5 text-sm text-[#2C473B]">
        <h2 className="font-display text-lg font-extrabold text-[#172B22]">
          Mengubah Soal & Pengaturan
        </h2>
        <p className="leading-relaxed">
          Seluruh konfigurasi — identitas sekolah, poin dasar ({GAME_CONFIG.rules.basePoints}), bonus kecepatan maksimal (+{GAME_CONFIG.rules.maxSpeedBonus}), ambang lulus ({Math.round(GAME_CONFIG.rules.passThresholdRatio * 100)}%), jumlah nyawa ({GAME_CONFIG.rules.maxLives} hati), lencana, dan ke-30 bank soal — tersimpan terpusat di dalam objek <span className="font-mono text-xs font-semibold">GAME_CONFIG</span>.
        </p>
        <p className="leading-relaxed">
          Catatan keamanan penyimpanan: progres bermain dan 5 skor tertinggi tersimpan secara lokal di browser masing-masing perangkat (tanpa server atau akun). Siswa yang memakai HP secara bergantian cukup menekan tombol <strong>Mulai Ulang dari Awal</strong> di halaman Laporan setelah mengunduh PDF masing-masing.
        </p>
      </section>
    </div>
  );
};
