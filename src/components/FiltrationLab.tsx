import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Play, RotateCcw } from 'lucide-react';
import { FILTER_LAYERS, FilterLayerDef } from '../config/gameConfig';
import { soundFX } from '../utils/audio';

type LayerId = FilterLayerDef['id'];

interface WaterSample {
  id: 'mud_gold' | 'iron_odor' | 'brackish';
  name: string;
  description: string;
  particles: { label: string; color: string; trappedBy: 'sieve' | 'magnet' | LayerId | 'none' }[];
}

const WATER_SAMPLES: WaterSample[] = [
  {
    id: 'mud_gold',
    name: 'Sungai Lumpur & Emas',
    description: 'Kerikil, pasir kuarsa, serpihan emas halus, dan lumpur keruh.',
    particles: [
      { label: 'Kerikil kasar (5 mm)', color: '#78716C', trappedBy: 'gravel' },
      { label: 'Pasir & serpihan emas (Au)', color: '#EAB308', trappedBy: 'sand' },
      { label: 'Warna organik keruh', color: '#92400E', trappedBy: 'charcoal' },
      { label: 'Lumpur sangat halus', color: '#B45309', trappedBy: 'cotton' },
    ],
  },
  {
    id: 'iron_odor',
    name: 'Limbah Pasir Besi & Bau',
    description: 'Kerikil, pasir besi (Fe), lumpur, dan zat penyebab bau.',
    particles: [
      { label: 'Pasir besi magnetik (Fe)', color: '#1E293B', trappedBy: 'magnet' },
      { label: 'Kerikil kasar', color: '#78716C', trappedBy: 'gravel' },
      { label: 'Zat bau & pewarna', color: '#475569', trappedBy: 'charcoal' },
      { label: 'Lumpur halus', color: '#B45309', trappedBy: 'cotton' },
    ],
  },
  {
    id: 'brackish',
    name: 'Air Payau Bergaram',
    description: 'Pasir, lumpur halus, dan garam dapur terlarut (NaCl).',
    particles: [
      { label: 'Pasir kuarsa', color: '#D97706', trappedBy: 'sand' },
      { label: 'Lumpur halus', color: '#92400E', trappedBy: 'cotton' },
      { label: 'Ion garam terlarut (NaCl)', color: '#0284C7', trappedBy: 'none' },
    ],
  },
];

const IDEAL_ORDER: LayerId[] = ['gravel', 'sand', 'charcoal', 'cotton'];

interface FiltrationLabProps {
  mode: 'sandbox' | 'challenge';
  locked?: boolean;
  initialLayers?: LayerId[];
  onChallengeSubmit?: (layers: LayerId[]) => void;
}

export const FiltrationLab: React.FC<FiltrationLabProps> = ({
  mode,
  locked = false,
  initialLayers = ['cotton', 'gravel', 'charcoal', 'sand'],
  onChallengeSubmit,
}) => {
  const [layers, setLayers] = useState<LayerId[]>(initialLayers);
  const [sampleId, setSampleId] = useState<WaterSample['id']>('mud_gold');
  const [useSieve, setUseSieve] = useState(true);
  const [useMagnet, setUseMagnet] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const sample = WATER_SAMPLES.find((s) => s.id === sampleId) || WATER_SAMPLES[0];

  const moveLayer = (index: number, delta: -1 | 1) => {
    if (locked || isRunning) return;
    const target = index + delta;
    if (target < 0 || target >= layers.length) return;
    soundFX.click();
    const next = [...layers];
    [next[index], next[target]] = [next[target], next[index]];
    setLayers(next);
    setHasRun(false);
  };

  const handleReset = () => {
    if (locked || isRunning) return;
    soundFX.click();
    setLayers(['cotton', 'gravel', 'charcoal', 'sand']);
    setHasRun(false);
  };

  const handleRun = () => {
    if (locked || isRunning) return;
    soundFX.waterPour();
    setIsRunning(true);
    setHasRun(false);
    window.setTimeout(() => {
      setIsRunning(false);
      setHasRun(true);
      if (mode === 'challenge' && onChallengeSubmit) {
        onChallengeSubmit(layers);
      }
    }, 950);
  };

  // Hitung evaluasi ilmiah susunan lapisan (dari atas ke bawah: gravel -> sand -> charcoal -> cotton)
  const correctPositions = layers.filter((id, idx) => id === IDEAL_ORDER[idx]).length;
  const isIdealOrder = correctPositions === 4;
  const cloggedEarly = layers[0] === 'cotton' || layers[0] === 'charcoal';

  const ironLeftUnmagnetized = sample.id === 'iron_odor' && !useMagnet;
  const clarityPercent = !hasRun
    ? 18
    : isIdealOrder
      ? ironLeftUnmagnetized
        ? 82
        : sample.id === 'brackish'
          ? 94
          : 96
      : cloggedEarly
        ? 48
        : 68;

  const filtrateColor = !hasRun
    ? '#E2E8F0'
    : clarityPercent >= 90
      ? '#38BDF8'
      : clarityPercent >= 75
        ? '#7DD3FC'
        : '#D97706';

  const getSandboxNote = (): string => {
    if (!hasRun) {
      return 'Susun 4 lapisan dari atas (pori terbesar) ke bawah (serat terhalus), lalu klik "Jalankan Filtrasi".';
    }
    if (cloggedEarly) {
      return `Aliran melambat dan cepat tersumbat! ${FILTER_LAYERS[layers[0]].name} memiliki pori terlalu rapat untuk ditaruh di lapisan paling atas. Mulai dari Kerikil Kasar.`;
    }
    if (!isIdealOrder) {
      return `Air cukup berkurang keruhnya (${clarityPercent}%), tetapi urutan belum optimal. Susunan ideal dari atas ke bawah: Kerikil Kasar → Pasir Kuarsa → Arang Aktif → Kapas Halus.`;
    }
    if (sample.id === 'brackish') {
      return 'Air tampak sangat jernih (94%) karena pasir & lumpur tertahan! Namun perhatikan: ion garam (NaCl) TETAP LOLOS melewati filter karena terlarut sempurna. Diperlukan evaporasi untuk memisahkannya.';
    }
    if (sample.id === 'iron_odor' && !useMagnet) {
      return 'Susunan menara filtrasi sudah ideal! Tips: aktifkan Batang Magnet di tahap awal agar pasir besi (Fe) terpisah lebih bersih sebelum masuk menara.';
    }
    if (sample.id === 'mud_gold' && !useSieve) {
      return 'Susunan menara sudah sangat baik (96% jernih)! Mengaktifkan Pengayak Kasar di awal juga membantu mengurangi beban lapisan kerikil.';
    }
    return 'Sempurna! Susunan bertingkat dari pori besar ke halus menjernihkan air tanpa cepat tersumbat dan memisahkan partikel padat secara efektif.';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Zona Kiri: Menara Filtrasi Visual Interaktif */}
      <div className="lg:col-span-6 bg-[#F3F7F1] border-2 border-[#1E352B] rounded-xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="font-display font-bold text-base text-[#172B22]">
            Menara Filtrasi Bertingkat
          </p>
          <span className="font-mono text-xs font-semibold text-[#2C473B] tabular-nums">
            Kejernihan: {hasRun ? `${clarityPercent}%` : 'Siap uji'}
          </span>
        </div>

        <svg
          viewBox="0 0 320 350"
          className="w-full max-w-[300px] mx-auto block pixel-crisp"
          role="img"
          aria-label="Visualisasi kolom filtrasi dengan empat lapisan yang dapat diubah urutannya"
        >
          {/* Penyangga */}
          <rect x="46" y="42" width="10" height="288" fill="#334155" stroke="#1E352B" strokeWidth="2" />
          <rect x="264" y="42" width="10" height="288" fill="#334155" stroke="#1E352B" strokeWidth="2" />
          <rect x="34" y="326" width="252" height="12" fill="#1E293B" />

          {/* Indikator pra-perlakuan (khusus sandbox) */}
          {mode === 'sandbox' && (
            <g>
              <rect
                x="88"
                y="6"
                width="68"
                height="20"
                rx="3"
                fill={useSieve ? '#FEF08A' : '#E2E8F0'}
                stroke="#1E352B"
                strokeWidth="1.8"
              />
              <text x="122" y="19" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#172B22">
                Ayakan: {useSieve ? 'YA' : 'TIDAK'}
              </text>
              <rect
                x="164"
                y="6"
                width="68"
                height="20"
                rx="3"
                fill={useMagnet ? '#BAE6FD' : '#E2E8F0'}
                stroke="#1E352B"
                strokeWidth="1.8"
              />
              <text x="198" y="19" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#172B22">
                Magnet: {useMagnet ? 'YA' : 'TIDAK'}
              </text>
            </g>
          )}

          {/* Air keruh masuk */}
          <rect x="64" y="36" width="192" height="36" fill="#D97706" fillOpacity="0.48" stroke="#1E352B" strokeWidth="3" />
          <text x="160" y="57" textAnchor="middle" fontSize="11" fontWeight="800" fill="#78350F">
            AIR TAMBANG KERUH
          </text>

          {isRunning && (
            <g className="animate-water-fall">
              <rect x="112" y="54" width="6" height="16" fill="#0284C7" />
              <rect x="157" y="48" width="6" height="18" fill="#0EA5E9" />
              <rect x="204" y="56" width="6" height="14" fill="#0284C7" />
            </g>
          )}

          {/* 4 Lapisan Dinamis */}
          {layers.map((layerId, idx) => {
            const def = FILTER_LAYERS[layerId];
            const y = 72 + idx * 42;
            return (
              <g key={`${layerId}-${idx}`}>
                <rect
                  x="64"
                  y={y}
                  width="192"
                  height="42"
                  fill={def.fillHex}
                  stroke="#1E352B"
                  strokeWidth="2.5"
                />
                {/* Tekstur pixel sederhana */}
                {layerId === 'gravel' && (
                  <>
                    <rect x="76" y={y + 8} width="18" height="10" fill={def.detailHex} fillOpacity="0.45" />
                    <rect x="122" y={y + 20} width="22" height="12" fill={def.detailHex} fillOpacity="0.45" />
                    <rect x="210" y={y + 10} width="20" height="11" fill={def.detailHex} fillOpacity="0.45" />
                  </>
                )}
                {layerId === 'sand' && (
                  <>
                    <rect x="82" y={y + 10} width="5" height="5" fill={def.detailHex} fillOpacity="0.55" />
                    <rect x="136" y={y + 28} width="5" height="5" fill={def.detailHex} fillOpacity="0.55" />
                    <rect x="192" y={y + 12} width="5" height="5" fill={def.detailHex} fillOpacity="0.55" />
                    <rect x="234" y={y + 26} width="5" height="5" fill={def.detailHex} fillOpacity="0.55" />
                  </>
                )}
                {layerId === 'charcoal' && (
                  <>
                    <rect x="80" y={y + 9} width="14" height="9" fill={def.detailHex} fillOpacity="0.6" />
                    <rect x="218" y={y + 12} width="16" height="10" fill={def.detailHex} fillOpacity="0.6" />
                  </>
                )}
                {layerId === 'cotton' && (
                  <line
                    x1="72"
                    y1={y + 28}
                    x2="248"
                    y2={y + 28}
                    stroke="#94A3B8"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                )}
                {/* Label jelas kontras tinggi */}
                <rect x="92" y={y + 10} width="136" height="22" rx="3" fill="#FFFFFF" fillOpacity="0.92" stroke="#1E352B" strokeWidth="1.5" />
                <text x="160" y={y + 25} textAnchor="middle" fontSize="11" fontWeight="800" fill="#172B22">
                  {idx + 1}. {def.name}
                </text>
              </g>
            );
          })}

          {/* Corong */}
          <polygon points="124,240 196,240 174,262 146,262" fill="#CBD5E1" stroke="#1E352B" strokeWidth="2.5" />

          {/* Tetesan keluar */}
          {(isRunning || hasRun) && (
            <rect
              x="156"
              y="265"
              width="8"
              height="12"
              fill={isRunning ? '#0EA5E9' : filtrateColor}
              className={isRunning ? 'animate-water-fall' : ''}
            />
          )}

          {/* Gelas kimia penampung */}
          <rect x="104" y="274" width="112" height="52" fill="#FFFFFF" stroke="#1E352B" strokeWidth="3" />
          <rect
            x="107"
            y={hasRun ? '290' : '312'}
            width="106"
            height={hasRun ? '33' : '11'}
            fill={filtrateColor}
          />
          {hasRun && sample.id === 'brackish' && mode === 'sandbox' && (
            <>
              <circle cx="128" cy="306" r="2.5" fill="#0C4A6E" />
              <circle cx="152" cy="312" r="2.5" fill="#0C4A6E" />
              <circle cx="178" cy="304" r="2.5" fill="#0C4A6E" />
              <circle cx="196" cy="314" r="2.5" fill="#0C4A6E" />
            </>
          )}
          <text x="160" y="311" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0F172A" fontFamily="monospace">
            {isRunning
              ? 'MENYARING...'
              : hasRun
                ? cloggedEarly
                  ? 'KERUH / MACET'
                  : 'FILTRAT'
                : 'GELAS KIMIA'}
          </text>
        </svg>

        {/* Bilah kejernihan */}
        <div className="mt-3">
          <div className="h-3.5 w-full bg-white border-2 border-[#1E352B] rounded overflow-hidden">
            <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="w-full h-full block">
              <rect
                x="0"
                y="0"
                width={hasRun ? clarityPercent : 0}
                height="10"
                fill={clarityPercent >= 85 ? '#059669' : clarityPercent >= 65 ? '#D97706' : '#DC2626'}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Zona Kanan: Panel Kontrol */}
      <div className="lg:col-span-6 space-y-4">
        {mode === 'sandbox' && (
          <div className="space-y-3">
            <div>
              <p className="text-sm font-bold text-[#172B22] mb-2">1. Pilih sampel air tambang</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {WATER_SAMPLES.map((item) => {
                  const active = item.id === sampleId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        soundFX.click();
                        setSampleId(item.id);
                        setHasRun(false);
                      }}
                      className={`text-left rounded-lg border-2 p-2.5 text-xs font-semibold transition-colors min-h-[44px] ${
                        active
                          ? 'bg-[#FEF08A] border-[#1E352B] text-[#172B22]'
                          : 'bg-white border-[#C8D6C5] text-[#2C473B] hover:border-[#1E352B]'
                      }`}
                    >
                      <span className="block font-bold">{item.name}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#3F5C4E] mt-1.5">{sample.description}</p>
            </div>

            <div>
              <p className="text-sm font-bold text-[#172B22] mb-2">2. Tahap pra-perlakuan (opsional)</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setUseSieve((v) => !v);
                    setHasRun(false);
                  }}
                  aria-pressed={useSieve}
                  className={`px-3.5 py-2 rounded-lg border-2 text-xs font-bold min-h-[42px] whitespace-nowrap ${
                    useSieve
                      ? 'bg-[#059669] text-white border-[#1E352B]'
                      : 'bg-white text-[#172B22] border-[#C8D6C5]'
                  }`}
                >
                  {useSieve ? '✓ ' : ''}Pengayak Kasar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click();
                    setUseMagnet((v) => !v);
                    setHasRun(false);
                  }}
                  aria-pressed={useMagnet}
                  className={`px-3.5 py-2 rounded-lg border-2 text-xs font-bold min-h-[42px] whitespace-nowrap ${
                    useMagnet
                      ? 'bg-[#0284C7] text-white border-[#1E352B]'
                      : 'bg-white text-[#172B22] border-[#C8D6C5]'
                  }`}
                >
                  {useMagnet ? '✓ ' : ''}Batang Magnet (Fe)
                </button>
              </div>
            </div>
          </div>
        )}

        <div>
          <p className="text-sm font-bold text-[#172B22] mb-2">
            {mode === 'sandbox'
              ? '3. Atur urutan lapisan (atas = air masuk → bawah = air keluar)'
              : 'Urutan lapisan dari ATAS (1) ke BAWAH (4):'}
          </p>
          <div className="space-y-2">
            {layers.map((layerId, idx) => {
              const def = FILTER_LAYERS[layerId];
              return (
                <div
                  key={layerId}
                  className="flex items-center justify-between gap-3 bg-white border-2 border-[#1E352B] rounded-lg px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#172B22]">
                      <span className="font-mono mr-2">{idx + 1}.</span>
                      {def.name}
                    </p>
                    <p className="text-xs text-[#3F5C4E]">
                      {def.poreLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={locked || isRunning || idx === 0}
                      onClick={() => moveLayer(idx, -1)}
                      aria-label={`Naikkan ${def.name}`}
                      className="w-10 h-10 flex items-center justify-center rounded-md border-2 border-[#1E352B] bg-[#F3F7F1] hover:bg-[#FEF08A] disabled:opacity-40"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={locked || isRunning || idx === layers.length - 1}
                      onClick={() => moveLayer(idx, 1)}
                      aria-label={`Turunkan ${def.name}`}
                      className="w-10 h-10 flex items-center justify-center rounded-md border-2 border-[#1E352B] bg-[#F3F7F1] hover:bg-[#FEF08A] disabled:opacity-40"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Aksi jalankan / reset */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={locked || isRunning}
            onClick={handleRun}
            className="pixel-btn-gold px-5 py-3 rounded-lg font-display font-bold text-sm flex items-center gap-2 min-h-[46px] whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            {isRunning
              ? 'Menuang Air...'
              : mode === 'challenge'
                ? 'Jalankan & Kunci Jawaban'
                : 'Jalankan Filtrasi'}
          </button>
          {!locked && (
            <button
              type="button"
              disabled={isRunning}
              onClick={handleReset}
              className="pixel-btn bg-white px-4 py-3 rounded-lg font-semibold text-sm text-[#172B22] flex items-center gap-2 min-h-[46px] whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Atur Ulang
            </button>
          )}
        </div>

        {/* Catatan hasil khusus mode sandbox */}
        {mode === 'sandbox' && (
          <div className="rounded-lg border-2 border-[#C8D6C5] bg-white p-4 space-y-2.5">
            <p className="text-sm font-semibold text-[#172B22] leading-relaxed">
              {getSandboxNote()}
            </p>
            {hasRun && (
              <div className="pt-2 border-t border-[#E2EBE0] space-y-1.5">
                <p className="text-xs font-bold text-[#3F5C4E]">
                  Status partikel sampel {sample.name}:
                </p>
                {sample.particles.map((p) => {
                  const isDissolved = p.trappedBy === 'none';
                  let caughtLabel = '';
                  if (p.trappedBy === 'none') {
                    caughtLabel = 'Lolos ke filtrat (butuh evaporasi)';
                  } else if (p.trappedBy === 'magnet') {
                    caughtLabel = useMagnet
                      ? 'Tertarik Batang Magnet'
                      : 'Sebagian tertahan pasir (aktifkan magnet agar bersih)';
                  } else if (p.trappedBy === 'sieve') {
                    caughtLabel = useSieve ? 'Tertahan Pengayak Kasar' : 'Masuk ke lapisan kerikil';
                  } else {
                    caughtLabel = `Tertahan di ${FILTER_LAYERS[p.trappedBy].name}`;
                  }
                  return (
                    <div key={p.label} className="flex items-start justify-between gap-3 text-xs">
                      <span className="font-semibold text-[#172B22]">{p.label}</span>
                      <span className={isDissolved ? 'text-[#0369A1] font-bold text-right' : 'text-[#047857] font-semibold text-right'}>
                        {caughtLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
