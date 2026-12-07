import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatPriceRub, getMinPerfumePrice } from '../data/perfumes';
import { Perfume } from '../types';
import { SafeImage } from './SafeImage';

interface MobileSearchPanelProps {
  isOpen: boolean;
  searchQuery: string;
  selectedBrands: string[];
  brands: string[];
  perfumes: Perfume[];
  onClose: () => void;
  onChangeSearch: (query: string) => void;
  onSubmitSearchToCatalog: () => void;
  onSelectBrand: (brand: string) => void;
  onClearBrandFilter: () => void;
  onSelectPerfume: (perfume: Perfume) => void;
}

export const MobileSearchPanel: React.FC<MobileSearchPanelProps> = ({
  isOpen,
  searchQuery,
  selectedBrands,
  brands,
  perfumes,
  onClose,
  onChangeSearch,
  onSubmitSearchToCatalog,
  onSelectBrand,
  onClearBrandFilter,
  onSelectPerfume,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const inStockPerfumes = useMemo(
    () => perfumes.filter((p) => p.inStock && p.volumes.some((v) => v.inStock)),
    [perfumes]
  );

  const effectiveBrands = useMemo(() => {
    const merged: string[] = [];
    const seen = new Set<string>();
    const addUnique = (name?: string) => {
      const trimmed = (name || '').trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(trimmed);
      }
    };
    brands.forEach(addUnique);
    inStockPerfumes.forEach((p) => addUnique(p.brand));
    return merged;
  }, [brands, inStockPerfumes]);

  const brandCounts = useMemo(() => {
    const counts = new Map<string, number>();
    inStockPerfumes.forEach((p) => {
      const b = (p.brand || '').trim();
      if (!b) return;
      counts.set(b, (counts.get(b) || 0) + 1);
    });
    return counts;
  }, [inStockPerfumes]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const matchingPerfumes = useMemo(() => {
    if (!trimmedQuery) return [];
    return inStockPerfumes.filter((p) => {
      const haystack = [
        p.name,
        p.brand || '',
        p.subtitle,
        p.family,
        p.description,
        ...p.notes.top,
        ...p.notes.heart,
        ...p.notes.base,
        ...p.keyNotes,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    });
  }, [inStockPerfumes, trimmedQuery]);

  if (!isOpen) return null;

  return (
    <div
      className="md:hidden fixed inset-x-0 top-0 bottom-[calc(58px+env(safe-area-inset-bottom))] z-40 bg-[#F6F2EA] flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Поиск по каталогу и брендам"
    >
      {/* Top: Search Header + Product Search Input */}
      <div className="px-4 pt-3.5 pb-4 bg-[#FAF8F3] border-b border-[#E2D9C8] shrink-0">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="font-serif text-[22px] leading-none font-medium text-[#2D1A10]">
            Поиск
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть поиск"
            className="w-10 h-10 -mr-1.5 flex items-center justify-center rounded-md text-[#3B2113] hover:bg-[#EFE9DC] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearchToCatalog();
          }}
          className="relative"
        >
          <Search
            className="w-4 h-4 text-[#8C7261] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Поиск аромата, ноты или бренда..."
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 text-[15px] bg-[#F6F2EA] border border-[#D8CCB8] rounded-lg text-[#2D1A10] placeholder:text-[#967E6E] focus:border-[#3B2113] focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              aria-label="Очистить строку поиска"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#7D6352] hover:text-[#2D1A10] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>

      {/* Middle Scrollable Product Results */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {trimmedQuery ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] text-[#7D6352] tabular-nums">
                Найдено: {matchingPerfumes.length}
              </span>
              {matchingPerfumes.length > 0 && (
                <button
                  type="button"
                  onClick={onSubmitSearchToCatalog}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#3B2113] underline underline-offset-4 cursor-pointer"
                >
                  <span>Открыть в каталоге</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {matchingPerfumes.length === 0 ? (
              <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-lg p-5 text-center">
                <p className="text-[14px] font-medium text-[#2D1A10]">
                  По запросу «{searchQuery.trim()}» ничего не найдено
                </p>
                <p className="mt-1 text-[12px] text-[#7D6352]">
                  Попробуйте другое название, ноту или выберите бренд ниже.
                </p>
              </div>
            ) : (
              <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-lg divide-y divide-[#EAE2D2]">
                {matchingPerfumes.map((perfume) => {
                  const hasStock =
                    perfume.inStock && perfume.volumes.some((v) => v.inStock);
                  const minPrice = getMinPerfumePrice(perfume);

                  return (
                    <button
                      key={perfume.id}
                      type="button"
                      onClick={() => {
                        onSelectPerfume(perfume);
                      }}
                      className="w-full p-3 flex items-center gap-3 text-left hover:bg-[#EFE9DC]/60 transition-colors cursor-pointer"
                    >
                      <div className="w-14 h-12 rounded-md overflow-hidden bg-[#EDE6D8] shrink-0">
                        <SafeImage
                          src={perfume.image}
                          alt={perfume.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] text-[#7D6352] truncate">
                          {perfume.brand ? `${perfume.brand} · ` : ''}
                          {perfume.family}
                          {perfume.isSale ? ' · Акция' : ''}
                        </div>
                        <div className="font-serif text-[16px] font-semibold text-[#2D1A10] truncate">
                          {perfume.name}
                        </div>
                        <div className="text-[12px] font-medium text-[#4E382B] tabular-nums">
                          {hasStock ? `от ${formatPriceRub(minPrice)}` : 'Нет в наличии'}
                        </div>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-[#8C7261] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="py-2 text-[13px] text-[#7D6352]">
            Введите название аромата, ноту (например, «уд» или «ирис») или выберите бренд духов внизу.
          </div>
        )}
      </div>

      {/* Bottom: Perfume Brands Section */}
      <div className="mt-auto shrink-0 bg-[#EFE9DC]/75 border-t border-[#E0D6C3] px-4 pt-4 pb-5 max-h-[46%] overflow-y-auto">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="font-serif text-[19px] font-medium text-[#2D1A10]">
            Бренды духов
          </h3>
          {selectedBrands.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                onClearBrandFilter();
                onClose();
              }}
              className="text-[12px] font-medium text-[#3B2113] underline underline-offset-4 cursor-pointer"
            >
              Все бренды
            </button>
          ) : (
            <span className="text-[12px] text-[#7D6352] tabular-nums">
              {effectiveBrands.length}
            </span>
          )}
        </div>

        {effectiveBrands.length === 0 ? (
          <p className="text-[13px] text-[#7D6352]">
            Бренды пока не добавлены в админ-панели.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {effectiveBrands.map((brand) => {
              const count = brandCounts.get(brand) || 0;
              const isSelected = selectedBrands.includes(brand);
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => onSelectBrand(brand)}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                      : 'bg-[#FAF8F3] text-[#2D1A10] border-[#DDD3C0] hover:border-[#8C6D58]'
                  }`}
                >
                  <span className="text-[13px] font-medium truncate">
                    {brand}
                  </span>
                  <span
                    className={`text-[11px] tabular-nums shrink-0 ${
                      isSelected ? 'text-[#DFD5BE]' : 'text-[#8C7261]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
