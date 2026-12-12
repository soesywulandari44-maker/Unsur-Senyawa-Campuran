import React, { useState } from 'react';
import { X } from 'lucide-react';
import { GAME_CONFIG, PeriodicElement } from '../config/gameConfig';

interface PeriodicTableModalProps {
  open: boolean;
  onClose: () => void;
}

export const PeriodicTableModal: React.FC<PeriodicTableModalProps> = ({ open, onClose }) => {
  const [filter, setFilter] = useState<'semua' | 'logam' | 'metaloid' | 'nonlogam'>('semua');
  const [selected, setSelected] = useState<PeriodicElement>(
    GAME_CONFIG.periodicTable.find((el) => el.symbol === 'Au') || GAME_CONFIG.periodicTable[0]
  );

  if (!open) return null;

  const visible =
    filter === 'semua'
      ? GAME_CONFIG.periodicTable
      : GAME_CONFIG.periodicTable.filter((el) => el.category === filter);

  const cardStyle = (cat: PeriodicElement['category'], active: boolean) => {
    const base =
      cat === 'logam'
        ? 'bg-[#FEF9C3] border-[#854D0E]'
        : cat === 'metaloid'
          ? 'bg-[#D1FAE5] border-[#065F46]'
          : 'bg-[#E0F2FE] border-[#075985]';
    return `${base} ${active ? 'ring-3 ring-[#1E352B] -translate-y-0.5' : ''}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="periodic-title"
    >
      <div className="pixel-card rounded-xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden animate-pop-in">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b-2 border-[#1E352B] bg-[#F3F7F1]">
          <div>
            <h2 id="periodic-title" className="font-display text-lg font-extrabold text-[#172B22]">
              Tabel Periodik Mini
            </h2>
            <p className="text-xs text-[#3F5C4E]">
              Klik kotak unsur untuk membaca golongan, wujud pada suhu ruang, dan contohnya.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tabel periodik"
            className="w-10 h-10 rounded-lg border-2 border-[#1E352B] bg-white flex items-center justify-center hover:bg-[#FEF08A]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-[#E9F0E6] p-1 rounded-lg w-fit">
            {(
              [
                ['semua', 'Semua (18)'],
                ['logam', 'Logam'],
                ['metaloid', 'Metaloid'],
                ['nonlogam', 'Nonlogam'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                  filter === key
                    ? 'bg-white text-[#172B22] shadow-sm'
                    : 'text-[#3F5C4E] hover:text-[#172B22]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {visible.map((el) => {
              const isSelected = selected.symbol === el.symbol;
              return (
                <button
                  key={el.symbol}
                  type="button"
                  onClick={() => setSelected(el)}
                  className={`rounded-lg border-2 p-2.5 text-left transition-transform min-h-[76px] ${cardStyle(
                    el.category,
                    isSelected
                  )}`}
                >
                  <span className="block font-mono text-[11px] font-semibold text-[#2C473B] tabular-nums">
                    {el.number}
                  </span>
                  <span className="block font-mono text-xl font-bold text-[#172B22] leading-tight">
                    {el.symbol}
                  </span>
                  <span className="block text-[11px] font-semibold text-[#172B22] truncate">
                    {el.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border-2 border-[#1E352B] bg-[#F3F7F1] p-4">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-[#172B22]">{selected.symbol}</span>
              <span className="font-display text-lg font-extrabold text-[#172B22]">
                {selected.name}
              </span>
              <span className="text-xs font-medium text-[#3F5C4E]">
                No. atom {selected.number} · {selected.category.charAt(0).toUpperCase() + selected.category.slice(1)} · Wujud 25°C: {selected.state25C}
              </span>
            </div>
            <p className="text-sm text-[#2C473B] mt-1.5 leading-relaxed">{selected.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
