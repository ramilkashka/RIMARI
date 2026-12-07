import React, { useMemo, useState } from 'react';
import { Check, Gift, Minus, Plus, Search, X } from 'lucide-react';
import { GiftVialItem, Perfume } from '../types';
import { SafeImage } from './SafeImage';

interface GiftPickerModalProps {
  isOpen: boolean;
  perfumes: Perfume[];
  requiredVialsCount?: number; // default 2 (2 x 10 ml = 20 ml)
  initialSelection?: GiftVialItem[];
  onClose: () => void;
  onConfirm: (selectedVials: GiftVialItem[]) => void;
}

export const GiftPickerModal: React.FC<GiftPickerModalProps> = ({
  isOpen,
  perfumes,
  requiredVialsCount = 2,
  initialSelection = [],
  onClose,
  onConfirm,
}) => {
  const [search, setSearch] = useState('');
  const [selectedVials, setSelectedVials] = useState<GiftVialItem[]>(() =>
    initialSelection.slice(0, requiredVialsCount)
  );

  const filteredPerfumes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = perfumes.filter((p) => p.inStock);
    const source = list.length > 0 ? list : perfumes;
    if (!q) return source;
    return source.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q)
    );
  }, [perfumes, search]);

  if (!isOpen) return null;

  const countForPerfume = (perfumeId: string) =>
    selectedVials.filter((v) => v.perfumeId === perfumeId).length;

  const addVial = (perfume: Perfume) => {
    if (selectedVials.length >= requiredVialsCount) return;
    setSelectedVials((prev) => [
      ...prev,
      {
        perfumeId: perfume.id,
        name: perfume.name,
        volumeMl: 10,
        image: perfume.image,
      },
    ]);
  };

  const removeOneVial = (perfumeId: string) => {
    setSelectedVials((prev) => {
      const idx = prev.findIndex((v) => v.perfumeId === perfumeId);
      if (idx === -1) return prev;
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
  };

  const handleConfirm = () => {
    if (selectedVials.length !== requiredVialsCount) return;
    onConfirm(selectedVials);
  };

  const targetMl = requiredVialsCount * 10;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#24130A]/65 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gift-picker-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#F6F2EA] border border-[#DFD5C3] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#3B2113] text-[#EAE7D1] flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="text-[11px] text-[#CBBFA8]">Подарок за 6 колб</div>
            <h2
              id="gift-picker-title"
              className="font-serif text-[22px] sm:text-[24px] font-medium text-[#FAF8F3] leading-tight"
            >
              Выберите {requiredVialsCount} колбы по 10 мл ({targetMl} мл в подарок)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть выбор подарка"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#EAE7D1] hover:bg-[#543422] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Slots Preview */}
        <div className="px-6 py-4 bg-[#EFE9DC] border-b border-[#E0D6C3] space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <span className="font-medium text-[#2D1A10]">
              Выбрано колб: <span className="tabular-nums">{selectedVials.length} из {requiredVialsCount}</span>
            </span>
            <span className="text-[#6D5445] text-[12px]">
              Можно выбрать разные ароматы или два одинаковых по 10 мл
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {Array.from({ length: requiredVialsCount }, (_, idx) => {
              const item = selectedVials[idx];
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg border text-[13px] ${
                    item
                      ? 'bg-[#FAF8F3] border-[#3B2113]/40 text-[#2D1A10]'
                      : 'bg-[#F6F2EA]/70 border-dashed border-[#CBBFA8] text-[#8A705F]'
                  }`}
                >
                  {item ? (
                    <>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded overflow-hidden bg-[#EDE6D8] shrink-0">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-[#2D1A10] truncate">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-[#7D6352] tabular-nums">
                            Колба {idx + 1} · 10 мл
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeOneVial(item.perfumeId)}
                        aria-label={`Убрать ${item.name}`}
                        className="p-1 text-[#8A3B35] hover:bg-[#F4E6E2] rounded cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <span className="py-1.5 text-[12px]">
                      Колба {idx + 1} (10 мл) — не выбрана
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="relative">
            <Search
              className="w-4 h-4 text-[#8C7261] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск аромата или бренда..."
              className="w-full pl-9 pr-3 py-2 text-[13px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] placeholder:text-[#967E6E] focus:border-[#3B2113] focus:outline-none"
            />
          </div>
        </div>

        {/* Perfume List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredPerfumes.length === 0 ? (
            <div className="py-10 text-center text-[14px] text-[#6D5445]">
              Ароматы по вашему запросу не найдены.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredPerfumes.map((perfume) => {
                const qty = countForPerfume(perfume.id);
                const full = selectedVials.length >= requiredVialsCount;
                return (
                  <div
                    key={perfume.id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-lg border transition-colors ${
                      qty > 0
                        ? 'bg-[#FAF8F3] border-[#3B2113]'
                        : 'bg-[#FAF8F3] border-[#E2D9C8]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-md overflow-hidden bg-[#EDE6D8] shrink-0">
                        <SafeImage
                          src={perfume.image}
                          alt={perfume.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        {perfume.brand && (
                          <div className="text-[11px] uppercase tracking-[0.06em] text-[#7D6352] truncate">
                            {perfume.brand}
                          </div>
                        )}
                        <div className="font-serif text-[17px] font-medium text-[#2D1A10] truncate">
                          {perfume.name}
                        </div>
                        <div className="text-[11px] text-[#7D6352] truncate">
                          {perfume.family} · 10 мл
                        </div>
                      </div>
                    </div>

                    {qty > 0 ? (
                      <div className="inline-flex items-center border border-[#3B2113] rounded-md bg-[#EFE9DC] shrink-0">
                        <button
                          type="button"
                          onClick={() => removeOneVial(perfume.id)}
                          aria-label={`Уменьшить ${perfume.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#3B2113] hover:bg-[#E4DAC7] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-[13px] font-semibold text-[#2D1A10] tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          disabled={full}
                          onClick={() => addVial(perfume)}
                          aria-label={`Добавить ещё ${perfume.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#3B2113] hover:bg-[#E4DAC7] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={full}
                        onClick={() => addVial(perfume)}
                        className="px-3 py-1.5 text-[12px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] disabled:bg-[#E4DAC7] disabled:text-[#8A7768] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Выбрать 10 мл
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-[#FAF8F3] border-t border-[#E2D9C8] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="inline-flex items-center gap-2 text-[13px] text-[#5D4435] tabular-nums">
            <Gift className="w-4 h-4 text-[#3B2113]" aria-hidden="true" />
            <span>
              {selectedVials.length === requiredVialsCount
                ? `Готово: ${targetMl} мл в подарок`
                : `Выберите ещё ${requiredVialsCount - selectedVials.length} колб`}
            </span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="button"
              disabled={selectedVials.length !== requiredVialsCount}
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] disabled:bg-[#D8CEB8] disabled:text-[#7D6352] rounded-md transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Подтвердить подарок ({targetMl} мл)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
