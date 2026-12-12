import React, { useState } from 'react';
import { VisualId } from '../config/gameConfig';

export type MascotMood = 'happy' | 'thinking' | 'celebrate' | 'encourage';

const PROF_AURUM_PHOTO = '/assets/aistudio/Laboratorium_Kimia_180309e2.png';

interface ProfAurumProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/** Ikon Maskot Prof. Aurum menggunakan foto laboratorium kimia yang diunggah pengguna */
export const ProfAurum: React.FC<ProfAurumProps> = ({
  mood = 'happy',
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClass =
    size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';

  const moodFrameClass =
    mood === 'celebrate'
      ? 'border-[#1E352B] ring-3 ring-[#FACC15] shadow-[0_4px_0_#854D0E]'
      : mood === 'encourage'
        ? 'border-[#9A3412] ring-2 ring-[#FDBA74] shadow-[0_3px_0_#9A3412]'
        : mood === 'thinking'
          ? 'border-[#0369A1] ring-2 ring-[#7DD3FC] shadow-[0_3px_0_#0369A1]'
          : 'border-[#1E352B] shadow-[0_3px_0_#1E352B]';

  if (imgFailed) {
    return (
      <div
        className={`${sizeClass} rounded-xl border-2 bg-[#FEF08A] text-[#172B22] font-display font-extrabold flex items-center justify-center shrink-0 ${moodFrameClass} ${className}`}
        role="img"
        aria-label="Ikon Prof. Aurum, ahli kimia SMP Negeri 10 Jember"
      >
        PA
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl border-2 overflow-hidden bg-[#DCFCE7] shrink-0 transition-transform duration-200 ${
        mood === 'celebrate' ? 'scale-105' : ''
      } ${moodFrameClass} ${className}`}
    >
      <img
        src={PROF_AURUM_PHOTO}
        alt="Foto Prof. Aurum di Laboratorium Kimia Modern SMP Negeri 10 Jember"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover object-[44%_29%] scale-[2.8] origin-[41.4%_20.8%] select-none pointer-events-none"
      />
    </div>
  );
};

/** Diorama Hero Tambang Emas & Menara Filtrasi 3D Retro-Pixel */
export const HeroMineDiorama: React.FC = () => {
  return (
    <svg
      viewBox="0 0 520 340"
      className="w-full h-full pixel-crisp block"
      role="img"
      aria-label="Ilustrasi diorama 3D retro tambang emas berundak dengan menara filtrasi empat lapis"
    >
      {/* Langit pagi cerah berlapis */}
      <rect x="0" y="0" width="520" height="190" fill="#BAE6FD" />
      <rect x="0" y="110" width="520" height="80" fill="#E0F2FE" />

      {/* Matahari pixel */}
      <rect x="430" y="28" width="44" height="44" fill="#FEF08A" />
      <rect x="438" y="36" width="28" height="28" fill="#FACC15" />

      {/* Awan pixel */}
      <g fill="#FFFFFF">
        <rect x="44" y="34" width="64" height="16" />
        <rect x="58" y="22" width="36" height="14" />
        <rect x="200" y="48" width="52" height="14" />
        <rect x="212" y="38" width="28" height="12" />
      </g>

      {/* Pegunungan belakang */}
      <polygon points="0,190 95,92 195,190" fill="#86EFAC" />
      <polygon points="95,92 145,190 195,190" fill="#4ADE80" />
      <polygon points="150,190 270,74 395,190" fill="#6EE7B7" />
      <polygon points="270,74 335,190 395,190" fill="#34D399" />
      <polygon points="340,190 455,104 520,164 520,190" fill="#86EFAC" />

      {/* Tanah berundak alam 3D */}
      <rect x="0" y="184" width="520" height="24" fill="#22C55E" />
      <rect x="0" y="208" width="520" height="132" fill="#A16207" />
      <rect x="0" y="208" width="520" height="12" fill="#78350F" />
      {/* Blok batu tambang */}
      <rect x="18" y="242" width="46" height="26" fill="#854D0E" />
      <rect x="78" y="274" width="60" height="30" fill="#854D0E" />
      <rect x="410" y="246" width="56" height="28" fill="#854D0E" />
      <rect x="458" y="290" width="42" height="24" fill="#713F12" />

      {/* Terowongan tambang kayu di kiri */}
      <rect x="28" y="118" width="128" height="90" fill="#57534E" />
      <rect x="40" y="130" width="104" height="78" fill="#1C1917" />
      {/* Balok penyangga kayu */}
      <rect x="26" y="114" width="132" height="16" fill="#92400E" stroke="#1E352B" strokeWidth="2" />
      <rect x="30" y="130" width="14" height="78" fill="#B45309" stroke="#1E352B" strokeWidth="2" />
      <rect x="140" y="130" width="14" height="78" fill="#B45309" stroke="#1E352B" strokeWidth="2" />
      {/* Lentera terowongan */}
      <rect x="86" y="130" width="12" height="14" fill="#FACC15" stroke="#1E352B" strokeWidth="2" />
      {/* Rel & gerobak bijih emas */}
      <rect x="44" y="198" width="118" height="6" fill="#94A3B8" />
      <rect x="58" y="168" width="62" height="26" fill="#475569" stroke="#1E352B" strokeWidth="2" />
      <rect x="64" y="174" width="50" height="14" fill="#64748B" />
      {/* Bongkahan emas (Au) */}
      <rect x="64" y="158" width="16" height="10" fill="#FACC15" stroke="#1E352B" strokeWidth="2" />
      <rect x="82" y="152" width="18" height="16" fill="#EAB308" stroke="#1E352B" strokeWidth="2" />
      <rect x="86" y="156" width="6" height="5" fill="#FEF08A" />
      <rect x="102" y="160" width="12" height="8" fill="#FACC15" stroke="#1E352B" strokeWidth="2" />
      <rect x="66" y="192" width="12" height="12" fill="#1E293B" />
      <rect x="100" y="192" width="12" height="12" fill="#1E293B" />

      {/* Pohon pinus pixel kanan */}
      <g>
        <rect x="448" y="162" width="12" height="28" fill="#78350F" />
        <polygon points="424,166 454,126 484,166" fill="#15803D" />
        <polygon points="430,140 454,106 478,140" fill="#16A34A" />
        <rect x="488" y="172" width="10" height="18" fill="#78350F" />
        <polygon points="470,174 493,144 516,174" fill="#15803D" />
      </g>

      {/* Saluran kayu mengalirkan air tambang keruh ke menara filtrasi */}
      <polygon points="154,132 238,94 238,108 154,146" fill="#B45309" stroke="#1E352B" strokeWidth="2" />
      <polygon points="154,126 238,88 238,94 154,132" fill="#92400E" />
      {/* Aliran air keruh masuk */}
      <rect x="236" y="92" width="38" height="10" fill="#B45309" />
      <rect x="266" y="92" width="10" height="24" fill="#A16207" />

      {/* Menara Filtrasi Kaca 4 Lapis (Pusat Visual) */}
      <g transform="translate(226, 76)">
        {/* Rangka penyangga */}
        <rect x="-8" y="20" width="8" height="218" fill="#334155" stroke="#1E352B" strokeWidth="2" />
        <rect x="132" y="20" width="8" height="218" fill="#334155" stroke="#1E352B" strokeWidth="2" />
        <rect x="-14" y="232" width="160" height="12" fill="#1E293B" />

        {/* Tabung kaca utama */}
        <rect x="0" y="14" width="132" height="148" fill="#F8FAFC" stroke="#1E352B" strokeWidth="3" />
        {/* Air keruh di atas */}
        <rect x="3" y="17" width="126" height="24" fill="#D97706" fillOpacity="0.45" />
        <rect x="18" y="26" width="7" height="5" fill="#78350F" />
        <rect x="54" y="23" width="6" height="6" fill="#FACC15" />
        <rect x="92" y="28" width="8" height="5" fill="#57534E" />

        {/* Lapisan 1: Kerikil Kasar */}
        <rect x="3" y="41" width="126" height="30" fill="#A8A29E" />
        <rect x="12" y="47" width="16" height="10" fill="#78716C" />
        <rect x="38" y="54" width="18" height="11" fill="#57534E" />
        <rect x="68" y="46" width="16" height="11" fill="#78716C" />
        <rect x="98" y="52" width="20" height="12" fill="#57534E" />

        {/* Lapisan 2: Pasir Kuarsa */}
        <rect x="3" y="71" width="126" height="30" fill="#FCD34D" />
        <rect x="14" y="78" width="4" height="4" fill="#B45309" />
        <rect x="42" y="88" width="4" height="4" fill="#B45309" />
        <rect x="66" y="80" width="4" height="4" fill="#D97706" />
        <rect x="94" y="89" width="4" height="4" fill="#B45309" />
        <rect x="112" y="77" width="4" height="4" fill="#D97706" />

        {/* Lapisan 3: Arang Aktif */}
        <rect x="3" y="101" width="126" height="30" fill="#334155" />
        <rect x="16" y="108" width="12" height="8" fill="#0F172A" />
        <rect x="46" y="114" width="14" height="8" fill="#1E293B" />
        <rect x="78" y="107" width="12" height="9" fill="#0F172A" />
        <rect x="104" y="115" width="12" height="8" fill="#0F172A" />

        {/* Lapisan 4: Kapas Halus */}
        <rect x="3" y="131" width="126" height="28" fill="#F1F5F9" />
        <line x1="8" y1="140" x2="124" y2="140" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="6 4" />
        <line x1="12" y1="150" x2="120" y2="150" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="5 5" />

        {/* Kilau kaca 3D */}
        <rect x="10" y="18" width="8" height="140" fill="#FFFFFF" fillOpacity="0.35" />

        {/* Corong keluar */}
        <polygon points="42,162 90,162 74,180 58,180" fill="#CBD5E1" stroke="#1E352B" strokeWidth="2" />
        {/* Tetes air jernih animasi */}
        <rect x="62" y="184" width="8" height="10" fill="#0EA5E9" className="animate-water-fall" />

        {/* Gelas kimia filtrat jernih */}
        <rect x="26" y="192" width="80" height="40" fill="#FFFFFF" fillOpacity="0.9" stroke="#1E352B" strokeWidth="3" />
        <rect x="29" y="206" width="74" height="23" fill="#38BDF8" />
        <rect x="29" y="206" width="74" height="5" fill="#7DD3FC" />
        <text x="66" y="222" textAnchor="middle" fill="#0C4A6E" fontSize="10" fontWeight="700" fontFamily="monospace">
          FILTRAT
        </text>
      </g>

      {/* Label lapisan singkat */}
      <g fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11" fontWeight="700" fill="#172B22">
        <rect x="374" y="121" width="110" height="22" fill="#FFFFFF" stroke="#1E352B" strokeWidth="2" />
        <text x="382" y="136">1. Kerikil Kasar</text>

        <rect x="374" y="151" width="110" height="22" fill="#FFFFFF" stroke="#1E352B" strokeWidth="2" />
        <text x="382" y="166">2. Pasir Kuarsa</text>

        <rect x="374" y="181" width="110" height="22" fill="#FFFFFF" stroke="#1E352B" strokeWidth="2" />
        <text x="382" y="196">3. Arang Aktif</text>

        <rect x="374" y="211" width="110" height="22" fill="#FFFFFF" stroke="#1E352B" strokeWidth="2" />
        <text x="382" y="226">4. Kapas Halus</text>
      </g>
    </svg>
  );
};

/** Diagram Ilmiah Inline SVG untuk Soal-Soal Interaktif */
export const ChallengeVisual: React.FC<{ visual: VisualId }> = ({ visual }) => {
  switch (visual) {
    case 'particles_compare':
      return (
        <svg viewBox="0 0 480 140" className="w-full max-w-xl mx-auto block" role="img" aria-label="Empat wadah model partikel A, B, C, dan D">
          {[
            { x: 10, label: 'A' },
            { x: 128, label: 'B' },
            { x: 246, label: 'C' },
            { x: 364, label: 'D' },
          ].map((box) => (
            <g key={box.label} transform={`translate(${box.x}, 10)`}>
              <rect x="0" y="0" width="106" height="100" rx="6" fill="#F8FAFC" stroke="#1E352B" strokeWidth="2.5" />
              <text x="53" y="122" textAnchor="middle" fontSize="14" fontWeight="800" fill="#172B22">
                Wadah {box.label}
              </text>
            </g>
          ))}
          {/* A: Unsur diatomik O2 (biru-biru identik) */}
          {[
            [38, 40],
            [74, 56],
            [42, 82],
            [78, 88],
          ].map(([cx, cy], i) => (
            <g key={`a-${i}`}>
              <circle cx={cx} cy={cy} r="9" fill="#0284C7" stroke="#0F172A" strokeWidth="1.5" />
              <circle cx={cx + 13} cy={cy} r="9" fill="#0284C7" stroke="#0F172A" strokeWidth="1.5" />
            </g>
          ))}
          {/* B: Senyawa H2O (merah + 2 putih) */}
          {[
            [162, 46],
            [202, 58],
            [176, 86],
          ].map(([cx, cy], i) => (
            <g key={`b-${i}`}>
              <circle cx={cx} cy={cy} r="10" fill="#DC2626" stroke="#0F172A" strokeWidth="1.5" />
              <circle cx={cx - 10} cy={cy - 8} r="5.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
              <circle cx={cx + 10} cy={cy - 8} r="5.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
            </g>
          ))}
          {/* C: Campuran dua unsur tunggal */}
          <circle cx="274" cy="40" r="9" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="314" cy="44" r="9" fill="#DC2626" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="290" cy="70" r="9" fill="#DC2626" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="326" cy="84" r="9" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
          <circle cx="268" cy="88" r="9" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
          {/* D: Campuran senyawa dan unsur diatomik */}
          <g>
            <circle cx="398" cy="42" r="9" fill="#DC2626" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="408" cy="36" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="430" cy="52" r="8" fill="#0284C7" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="442" cy="52" r="8" fill="#0284C7" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="402" cy="84" r="9" fill="#DC2626" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="412" cy="78" r="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
            <circle cx="442" cy="88" r="8" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
          </g>
        </svg>
      );

    case 'conductivity_test':
      return (
        <svg viewBox="0 0 420 135" className="w-full max-w-md mx-auto block" role="img" aria-label="Rangkaian baterai, lampu menyala terang, dan batang unsur X">
          <rect x="10" y="10" width="400" height="115" rx="8" fill="#F8FAFC" stroke="#1E352B" strokeWidth="2" />
          {/* Kabel */}
          <polyline points="85,62 85,32 210,32" fill="none" stroke="#1E352B" strokeWidth="3" />
          <polyline points="236,32 340,32 340,94 272,94" fill="none" stroke="#1E352B" strokeWidth="3" />
          <polyline points="85,84 85,94 150,94" fill="none" stroke="#1E352B" strokeWidth="3" />
          {/* Baterai */}
          <rect x="65" y="54" width="40" height="32" rx="4" fill="#334155" stroke="#1E352B" strokeWidth="2" />
          <rect x="77" y="48" width="16" height="6" fill="#FACC15" stroke="#1E352B" strokeWidth="1.5" />
          <text x="85" y="74" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">1,5V</text>
          {/* Lampu menyala */}
          <circle cx="223" cy="34" r="18" fill="#FEF08A" />
          <circle cx="223" cy="34" r="12" fill="#FACC15" stroke="#1E352B" strokeWidth="2" />
          <text x="223" y="64" textAnchor="middle" fill="#854D0E" fontSize="10" fontWeight="700">LAMPU TERANG</text>
          {/* Batang X */}
          <rect x="150" y="84" width="122" height="20" rx="3" fill="#CBD5E1" stroke="#1E352B" strokeWidth="2" />
          <rect x="158" y="88" width="90" height="4" fill="#FFFFFF" />
          <text x="211" y="99" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="800">Batang Unsur X</text>
        </svg>
      );

    case 'periodic_map':
      return (
        <svg viewBox="0 0 420 135" className="w-full max-w-md mx-auto block" role="img" aria-label="Peta sederhana letak logam, metaloid, dan nonlogam pada tabel periodik">
          <rect x="10" y="8" width="400" height="119" rx="8" fill="#F8FAFC" stroke="#1E352B" strokeWidth="2" />
          {/* Hidrogen nonlogam kiri atas */}
          <rect x="34" y="20" width="18" height="14" fill="#38BDF8" stroke="#1E352B" strokeWidth="1.5" />
          <text x="43" y="30" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0C4A6E">H</text>
          {/* Blok Logam (kiri & tengah) */}
          <rect x="34" y="34" width="38" height="62" fill="#FACC15" stroke="#1E352B" strokeWidth="1.5" />
          <rect x="72" y="54" width="180" height="42" fill="#FACC15" stroke="#1E352B" strokeWidth="1.5" />
          <text x="158" y="79" textAnchor="middle" fontSize="12" fontWeight="800" fill="#172B22">WILAYAH KUNING</text>
          {/* Metaloid tangga */}
          <polygon points="252,34 272,34 312,96 292,96" fill="#34D399" stroke="#1E352B" strokeWidth="1.5" />
          {/* Nonlogam kanan */}
          <polygon points="272,34 380,34 380,96 312,96" fill="#38BDF8" stroke="#1E352B" strokeWidth="1.5" />
          <rect x="362" y="20" width="18" height="14" fill="#38BDF8" stroke="#1E352B" strokeWidth="1.5" />
          {/* Legenda */}
          <rect x="44" y="106" width="12" height="10" fill="#FACC15" stroke="#1E352B" />
          <text x="61" y="115" fontSize="10" fontWeight="700" fill="#172B22">?</text>
          <rect x="148" y="106" width="12" height="10" fill="#34D399" stroke="#1E352B" />
          <text x="165" y="115" fontSize="10" fontWeight="700" fill="#172B22">Metaloid</text>
          <rect x="262" y="106" width="12" height="10" fill="#38BDF8" stroke="#1E352B" />
          <text x="279" y="115" fontSize="10" fontWeight="700" fill="#172B22">Nonlogam</text>
        </svg>
      );

    case 'water_reaction':
      return (
        <svg viewBox="0 0 440 120" className="w-full max-w-lg mx-auto block" role="img" aria-label="Reaksi gas hidrogen dan gas oksigen membentuk air H2O">
          <rect x="8" y="8" width="118" height="104" rx="8" fill="#FEF2F2" stroke="#991B1B" strokeWidth="2" />
          <text x="67" y="42" textAnchor="middle" fontSize="22" fontWeight="800" fill="#991B1B" fontFamily="monospace">2 H₂</text>
          <text x="67" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7F1D1D">Gas mudah</text>
          <text x="67" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#7F1D1D">terbakar</text>

          <text x="144" y="68" textAnchor="middle" fontSize="24" fontWeight="800" fill="#172B22">+</text>

          <rect x="162" y="8" width="118" height="104" rx="8" fill="#FFFBEB" stroke="#92400E" strokeWidth="2" />
          <text x="221" y="42" textAnchor="middle" fontSize="22" fontWeight="800" fill="#92400E" fontFamily="monospace">O₂</text>
          <text x="221" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350F">Gas membantu</text>
          <text x="221" y="83" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350F">pembakaran</text>

          <text x="298" y="68" textAnchor="middle" fontSize="22" fontWeight="800" fill="#172B22">→</text>

          <rect x="316" y="8" width="116" height="104" rx="8" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2" />
          <text x="374" y="46" textAnchor="middle" fontSize="22" fontWeight="800" fill="#0369A1" fontFamily="monospace">2 H₂O</text>
          <text x="374" y="76" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0C4A6E">Sifatnya = ?</text>
        </svg>
      );

    case 'water_molecule':
      return (
        <svg viewBox="0 0 280 120" className="w-full max-w-xs mx-auto block" role="img" aria-label="Model molekul air H2O">
          <rect x="8" y="8" width="264" height="104" rx="8" fill="#E0F2FE" stroke="#1E352B" strokeWidth="2" />
          <line x1="140" y1="62" x2="96" y2="38" stroke="#1E352B" strokeWidth="6" />
          <line x1="140" y1="62" x2="184" y2="38" stroke="#1E352B" strokeWidth="6" />
          <circle cx="140" cy="66" r="24" fill="#DC2626" stroke="#1E352B" strokeWidth="2.5" />
          <text x="140" y="72" textAnchor="middle" fontSize="16" fontWeight="800" fill="#FFFFFF" fontFamily="monospace">O</text>
          <circle cx="94" cy="38" r="15" fill="#FFFFFF" stroke="#1E352B" strokeWidth="2.5" />
          <text x="94" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#172B22" fontFamily="monospace">H</text>
          <circle cx="186" cy="38" r="15" fill="#FFFFFF" stroke="#1E352B" strokeWidth="2.5" />
          <text x="186" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#172B22" fontFamily="monospace">H</text>
        </svg>
      );

    case 'filtration_funnel':
    case 'filtration_residue': {
      const highlightA = visual === 'filtration_residue';
      return (
        <svg viewBox="0 0 360 165" className="w-full max-w-sm mx-auto block" role="img" aria-label="Diagram corong kertas saring dengan label A di atas dan label B di gelas bawah">
          <rect x="8" y="8" width="344" height="149" rx="8" fill="#F8FAFC" stroke="#1E352B" strokeWidth="2" />
          {/* Corong */}
          <polygon points="118,24 222,24 180,82 180,104 160,104 160,82" fill="#E2E8F0" stroke="#1E352B" strokeWidth="2.5" />
          {/* Kertas saring & residu */}
          <polygon points="128,28 212,28 176,76 164,76" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
          <polygon points="146,52 194,52 176,76 164,76" fill="#92400E" />
          {/* Tetes air */}
          <circle cx="170" cy="112" r="3.5" fill="#0EA5E9" />
          {/* Gelas kimia bawah */}
          <rect x="130" y="106" width="80" height="44" fill="#FFFFFF" fillOpacity="0.85" stroke="#1E352B" strokeWidth="2.5" />
          <rect x="133" y="124" width="74" height="23" fill="#38BDF8" />
          {/* Label A */}
          <line x1="184" y1="62" x2="246" y2="48" stroke={highlightA ? '#B45309' : '#334155'} strokeWidth="2.5" />
          <rect x="246" y="34" width="90" height="28" rx="4" fill={highlightA ? '#FEF08A' : '#FFFFFF'} stroke="#1E352B" strokeWidth="2" />
          <text x="291" y="52" textAnchor="middle" fontSize="11" fontWeight="800" fill="#172B22">A: Padatan?</text>
          {/* Label B */}
          <line x1="208" y1="134" x2="246" y2="128" stroke={!highlightA ? '#0284C7' : '#334155'} strokeWidth="2.5" />
          <rect x="246" y="114" width="90" height="28" rx="4" fill={!highlightA ? '#BAE6FD' : '#FFFFFF'} stroke="#1E352B" strokeWidth="2" />
          <text x="291" y="132" textAnchor="middle" fontSize="11" fontWeight="800" fill="#172B22">B: Cairan?</text>
        </svg>
      );
    }

    case 'distillation_kit':
    case 'ethanol_water':
      return (
        <svg viewBox="0 0 420 140" className="w-full max-w-md mx-auto block" role="img" aria-label="Skema alat destilasi sederhana">
          <rect x="8" y="8" width="404" height="124" rx="8" fill="#F8FAFC" stroke="#1E352B" strokeWidth="2" />
          {/* Api pemanas */}
          <polygon points="74,116 86,96 98,116" fill="#F97316" />
          <polygon points="80,116 86,104 92,116" fill="#FACC15" />
          {/* Labu didih */}
          <circle cx="86" cy="76" r="22" fill="#BAE6FD" stroke="#1E352B" strokeWidth="2.5" />
          <rect x="78" y="34" width="16" height="24" fill="#FFFFFF" stroke="#1E352B" strokeWidth="2.5" />
          <text x="86" y="80" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0C4A6E">Campuran</text>
          {/* Kondensor miring */}
          <line x1="94" y1="42" x2="296" y2="78" stroke="#0284C7" strokeWidth="14" strokeLinecap="round" strokeOpacity="0.3" />
          <line x1="94" y1="42" x2="296" y2="78" stroke="#1E352B" strokeWidth="3.5" />
          <text x="198" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">Kondensor (Pendingin)</text>
          {/* Gelas destilat */}
          <rect x="290" y="82" width="56" height="36" fill="#FFFFFF" stroke="#1E352B" strokeWidth="2.5" />
          <rect x="293" y="98" width="50" height="17" fill="#38BDF8" />
          <text x="318" y="110" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0C4A6E">Destilat</text>
          {visual === 'ethanol_water' && (
            <text x="318" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#172B22" fontFamily="monospace">
              Etanol 78°C | Air 100°C
            </text>
          )}
        </svg>
      );

    case 'magnet_gold':
      return (
        <svg viewBox="0 0 360 125" className="w-full max-w-sm mx-auto block" role="img" aria-label="Magnet menarik pasir besi dan meninggalkan emas Au">
          <rect x="8" y="8" width="344" height="109" rx="8" fill="#FFFBEB" stroke="#1E352B" strokeWidth="2" />
          {/* Batang magnet */}
          <rect x="120" y="22" width="60" height="24" fill="#DC2626" stroke="#1E352B" strokeWidth="2" />
          <rect x="180" y="22" width="60" height="24" fill="#2563EB" stroke="#1E352B" strokeWidth="2" />
          <text x="150" y="38" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="12">U</text>
          <text x="210" y="38" textAnchor="middle" fill="#FFFFFF" fontWeight="800" fontSize="12">S</text>
          {/* Partikel besi tertarik */}
          {[142, 162, 184, 206].map((x) => (
            <circle key={x} cx={x} cy="62" r="5" fill="#1E293B" />
          ))}
          {/* Nampan dengan butiran emas */}
          <rect x="64" y="86" width="232" height="18" rx="4" fill="#78716C" stroke="#1E352B" strokeWidth="2" />
          {[96, 132, 174, 218, 256].map((x) => (
            <rect key={x} x={x} y="76" width="12" height="10" fill="#FACC15" stroke="#854D0E" strokeWidth="1.5" />
          ))}
          <text x="180" y="99" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">Serpihan Emas (Au) + Pasir Besi (Fe)</text>
        </svg>
      );

    default: {
      const cardMeta: Record<string, { badge: string; title: string; detail: string; bg: string }> = {
        seawater_beaker: {
          badge: 'H₂O + NaCl',
          title: 'Sampel Air Laut Jernih',
          detail: 'Tampak satu fase & terasa asin merata di seluruh bagian gelas.',
          bg: 'bg-sky-50 border-sky-800',
        },
        river_suspension: {
          badge: 'Air + Kerikil + Au',
          title: 'Sampel Sungai Tambang',
          detail: 'Keruh saat diaduk; tampak endapan padat di dasar setelah didiamkan.',
          bg: 'bg-amber-50 border-amber-900',
        },
        atom_gold: {
          badge: 'No. Atom 79 · Aurum',
          title: 'Logam Mulia Emas',
          detail: 'Kuning mengilap, tahan karat, dan banyak dicari di endapan sungai.',
          bg: 'bg-yellow-50 border-yellow-900',
        },
        mercury_thermometer: {
          badge: 'Hg · Suhu Ruang 25°C',
          title: 'Ingat Termometer Raksa',
          detail: 'Logam unik yang titik lelehnya −38,8°C (sangat rendah untuk logam).',
          bg: 'bg-slate-100 border-slate-800',
        },
        iron_sand: {
          badge: 'No. Atom 26 · Ferrum',
          title: 'Pasir Hitam Magnetik (Fe)',
          detail: 'Sering bercampur dengan butiran emas di sungai pegunungan.',
          bg: 'bg-slate-100 border-slate-800',
        },
        gold_karat: {
          badge: '24K = 100% Au',
          title: 'Perbandingan Kadar Emas 18 Karat',
          detail: 'Aloi (campuran logam) emas + tembaga agar perhiasan tidak terlalu lunak.',
          bg: 'bg-yellow-50 border-yellow-900',
        },
        salt_reaction: {
          badge: '2 Na + Cl₂ → 2 NaCl',
          title: 'Pembentukan Garam Dapur',
          detail: 'Logam natrium reaktif + gas klorin kuning beracun → kristal putih asin.',
          bg: 'bg-sky-50 border-sky-900',
        },
        rusting_nail: {
          badge: 'Fe → Fe₂O₃',
          title: 'Sekop Besi Berkarat',
          detail: 'Abu-abu kuat & magnetik berubah menjadi cokelat rapuh & non-magnetik.',
          bg: 'bg-orange-50 border-orange-900',
        },
        electrolysis: {
          badge: 'H₂O → H₂ + O₂',
          title: 'Ikatan Kimia dalam Molekul Air',
          detail: 'Atom H dan O saling terikat kuat secara kimia.',
          bg: 'bg-sky-50 border-sky-900',
        },
        salt_evaporation: {
          badge: 'Larutan Garam',
          title: 'Tambak Garam & Kertas Saring',
          detail: 'Partikel garam terlarut berukuran kurang dari 1 nanometer.',
          bg: 'bg-sky-50 border-sky-900',
        },
        sieve_pores: {
          badge: 'Lumpur 5 µm · Emas 150 µm',
          title: 'Desain Pori Saringan Mikro',
          detail: 'Target: lumpur keluar terbawa air, emas tertahan di atas saringan.',
          bg: 'bg-amber-50 border-amber-900',
        },
        gold_panning: {
          badge: 'Au 19,3 g/cm³ vs Pasir 2,65 g/cm³',
          title: 'Pendulangan Emas Tradisional',
          detail: 'Digoyang memutar bersama air; emas tenggelam cepat di dasar dulang.',
          bg: 'bg-yellow-50 border-yellow-900',
        },
        clear_water_microscope: {
          badge: 'Air Filtrat Tampak Jernih',
          title: 'Uji Keamanan Air Tambang',
          detail: 'Secara kasatmata jernih tanpa lumpur — bagaimana dengan ion & mikroba?',
          bg: 'bg-emerald-50 border-emerald-900',
        },
      };
      const info = cardMeta[visual];
      if (!info) return null;
      return (
        <div className={`max-w-lg mx-auto rounded-lg border-2 px-4 py-3 text-center ${info.bg}`}>
          <p className="font-mono text-xs font-bold text-[#172B22]">{info.badge}</p>
          <p className="font-display text-base font-bold text-[#172B22] mt-0.5">{info.title}</p>
          <p className="text-sm text-[#2C473B] mt-0.5">{info.detail}</p>
        </div>
      );
    }
  }
};
