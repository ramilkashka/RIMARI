import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CONCENTRATION_OPTIONS,
  formatPriceRub,
  GENDER_OPTIONS,
  getMinPerfumePrice,
  MAX_CATALOG_PRICE,
  MIN_CATALOG_PRICE,
  OLFACTORY_FAMILIES,
  POPULAR_NOTES,
  SEASON_OPTIONS,
  SILLAGE_OPTIONS,
  VOLUME_OPTIONS,
} from '../data/perfumes';
import {
  Concentration,
  FilterState,
  OlfactoryFamily,
  Perfume,
  Season,
  SillageLevel,
  SiteContent,
  SortOption,
  VolumeMl,
} from '../types';
import { SafeImage } from './SafeImage';

interface CatalogSectionProps {
  perfumes: Perfume[];
  filters: FilterState;
  wishlistIds: string[];
  siteContent: SiteContent;
  minCatalogPrice?: number;
  maxCatalogPrice?: number;
  onChangeFilters: (next: FilterState) => void;
  onResetFilters: () => void;
  onSelectPerfume: (perfume: Perfume) => void;
  onAddToCart: (perfumeId: string, volumeMl: VolumeMl) => void;
  onToggleWishlist: (perfumeId: string) => void;
}

const ITEMS_PER_PAGE = 10;

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  perfumes,
  filters,
  wishlistIds,
  siteContent,
  minCatalogPrice = MIN_CATALOG_PRICE,
  maxCatalogPrice = MAX_CATALOG_PRICE,
  onChangeFilters,
  onResetFilters,
  onSelectPerfume,
  onAddToCart,
  onToggleWishlist,
}) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedVolumes, setSelectedVolumes] = useState<Record<string, VolumeMl>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const collectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const inStockPerfumes = useMemo(
    () => perfumes.filter((p) => p.inStock && p.volumes.some((v) => v.inStock)),
    [perfumes]
  );

  const toggleArrayValue = <T,>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

  const getAvailableVolumes = (perfume: Perfume) =>
    perfume.inStock ? perfume.volumes.filter((v) => v.inStock) : [];

  const getActiveVolume = (perfume: Perfume): VolumeMl | null => {
    const available = getAvailableVolumes(perfume);
    if (available.length === 0) return null;
    const selected = selectedVolumes[perfume.id];
    if (selected && available.some((v) => v.ml === selected)) {
      return selected;
    }
    if (filters.volume && available.some((v) => v.ml === filters.volume)) {
      return filters.volume;
    }
    const defaultVol = available.find((v) => v.ml === 50) || available[0];
    return defaultVol.ml;
  };

  const getPerfumeDisplayPrice = (perfume: Perfume): number => {
    const available = getAvailableVolumes(perfume);
    const activeVol = getActiveVolume(perfume);
    const found = available.find((v) => v.ml === activeVol);
    return found ? found.price : getMinPerfumePrice(perfume);
  };

  const filteredPerfumes = useMemo(() => {
    const q = filters.search.trim().toLowerCase();

    const list = inStockPerfumes.filter((p) => {
      if (q) {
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
        if (!haystack.includes(q)) return false;
      }

      if (filters.brands.length > 0 && !filters.brands.includes((p.brand || '').trim())) {
        return false;
      }

      if (filters.gender !== 'Все' && p.gender !== filters.gender) {
        return false;
      }

      if (filters.families.length > 0 && !filters.families.includes(p.family)) {
        return false;
      }

      if (filters.notes.length > 0) {
        const hasAllOrAny = filters.notes.every((note) =>
          p.keyNotes.some((kn) => kn.toLowerCase() === note.toLowerCase())
        );
        if (!hasAllOrAny) return false;
      }

      if (
        filters.concentrations.length > 0 &&
        !filters.concentrations.includes(p.concentration)
      ) {
        return false;
      }

      if (filters.seasons.length > 0 && !filters.seasons.includes(p.season)) {
        return false;
      }

      if (filters.sillages.length > 0 && !filters.sillages.includes(p.sillage)) {
        return false;
      }

      if (filters.volume !== null) {
        const volEntry = p.volumes.find((v) => v.ml === filters.volume);
        if (!p.inStock || !volEntry || !volEntry.inStock) return false;
        if (volEntry.price < filters.minPrice || volEntry.price > filters.maxPrice) {
          return false;
        }
      } else {
        const inStockVols = p.inStock ? p.volumes.filter((v) => v.inStock) : [];
        const pricePool = inStockVols.length > 0 ? inStockVols : p.volumes;
        const minP = Math.min(...pricePool.map((v) => v.price));
        const maxP = Math.max(...pricePool.map((v) => v.price));
        if (maxP < filters.minPrice || minP > filters.maxPrice) {
          return false;
        }
      }

      if (filters.onlyNew && !p.isNew) {
        return false;
      }

      if (filters.onlySale && !p.isSale) {
        return false;
      }

      return true;
    });

    const sorted = [...list];
    switch (filters.sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => getMinPerfumePrice(a) - getMinPerfumePrice(b));
        break;
      case 'price-desc':
        sorted.sort((a, b) => getMinPerfumePrice(b) - getMinPerfumePrice(a));
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'newest':
        sorted.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)) || b.popularityScore - a.popularityScore);
        break;
      case 'popular':
      default:
        sorted.sort((a, b) => b.popularityScore - a.popularityScore);
        break;
    }

    return sorted;
  }, [inStockPerfumes, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredPerfumes.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedPerfumes = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredPerfumes.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPerfumes, safePage]);

  const pageNumbers = useMemo<(number | 'ellipsis')[]>(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis')[] = [1];
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    if (start > 2) pages.push('ellipsis');
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (end < totalPages - 1) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  const handlePageChange = (page: number) => {
    const clamped = Math.max(1, Math.min(page, totalPages));
    if (clamped === safePage) return;
    setCurrentPage(clamped);
    const target = collectionRef.current || document.getElementById('collection');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeFilterTags = useMemo(() => {
    const tags: { key: string; label: string; onRemove: () => void }[] = [];
    if (filters.search.trim()) {
      tags.push({
        key: 'search',
        label: `Поиск: «${filters.search.trim()}»`,
        onRemove: () => onChangeFilters({ ...filters, search: '' }),
      });
    }
    filters.brands.forEach((brand) => {
      tags.push({
        key: `brand-${brand}`,
        label: `Бренд: ${brand}`,
        onRemove: () =>
          onChangeFilters({
            ...filters,
            brands: filters.brands.filter((b) => b !== brand),
          }),
      });
    });
    if (filters.gender !== 'Все') {
      tags.push({
        key: 'gender',
        label: filters.gender,
        onRemove: () => onChangeFilters({ ...filters, gender: 'Все' }),
      });
    }
    filters.families.forEach((fam) => {
      tags.push({
        key: `fam-${fam}`,
        label: fam,
        onRemove: () =>
          onChangeFilters({
            ...filters,
            families: filters.families.filter((f) => f !== fam),
          }),
      });
    });
    filters.notes.forEach((note) => {
      tags.push({
        key: `note-${note}`,
        label: `Нота: ${note}`,
        onRemove: () =>
          onChangeFilters({
            ...filters,
            notes: filters.notes.filter((n) => n !== note),
          }),
      });
    });
    filters.concentrations.forEach((conc) => {
      tags.push({
        key: `conc-${conc}`,
        label: conc,
        onRemove: () =>
          onChangeFilters({
            ...filters,
            concentrations: filters.concentrations.filter((c) => c !== conc),
          }),
      });
    });
    filters.seasons.forEach((season) => {
      tags.push({
        key: `season-${season}`,
        label: season,
        onRemove: () =>
          onChangeFilters({
            ...filters,
            seasons: filters.seasons.filter((s) => s !== season),
          }),
      });
    });
    filters.sillages.forEach((sillage) => {
      tags.push({
        key: `sillage-${sillage}`,
        label: `Шлейф: ${sillage}`,
        onRemove: () =>
          onChangeFilters({
            ...filters,
            sillages: filters.sillages.filter((s) => s !== sillage),
          }),
      });
    });
    if (filters.volume !== null) {
      tags.push({
        key: 'volume',
        label: `Объём: ${filters.volume} мл`,
        onRemove: () => onChangeFilters({ ...filters, volume: null }),
      });
    }
    if (
      filters.minPrice > minCatalogPrice ||
      filters.maxPrice < maxCatalogPrice
    ) {
      tags.push({
        key: 'price',
        label: `Цена: ${formatPriceRub(filters.minPrice)} — ${formatPriceRub(filters.maxPrice)}`,
        onRemove: () =>
          onChangeFilters({
            ...filters,
            minPrice: minCatalogPrice,
            maxPrice: maxCatalogPrice,
          }),
      });
    }
    if (filters.onlyNew) {
      tags.push({
        key: 'new',
        label: 'Новинки',
        onRemove: () => onChangeFilters({ ...filters, onlyNew: false }),
      });
    }
    if (filters.onlySale) {
      tags.push({
        key: 'sale',
        label: 'Акция',
        onRemove: () => onChangeFilters({ ...filters, onlySale: false }),
      });
    }
    return tags;
  }, [filters, onChangeFilters, minCatalogPrice, maxCatalogPrice]);

  const handleQuickAdd = (perfume: Perfume) => {
    const ml = getActiveVolume(perfume);
    if (!ml) return;
    const vol = perfume.volumes.find((v) => v.ml === ml);
    if (!vol || !vol.inStock || !perfume.inStock) return;
    onAddToCart(perfume.id, ml);
    setJustAddedId(perfume.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === perfume.id ? null : curr));
    }, 1300);
  };

  const renderFilterSidebarContent = () => (
    <div className="space-y-7">
      {/* Search inside filters */}
      <div>
        <label
          htmlFor="perfume-search"
          className="block text-[12px] font-semibold text-[#3B2113] mb-2"
        >
          Поиск по названию или ноте
        </label>
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#8C7261] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="perfume-search"
            type="text"
            value={filters.search}
            onChange={(e) =>
              onChangeFilters({ ...filters, search: e.target.value })
            }
            placeholder="Например: уд, ирис, мёд..."
            className="w-full pl-9 pr-8 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] placeholder:text-[#967E6E] focus:border-[#3B2113] focus:outline-none transition-colors"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChangeFilters({ ...filters, search: '' })}
              aria-label="Очистить поиск"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7261] hover:text-[#3B2113] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-5 border-t border-[#E4DAC7]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[12px] font-semibold text-[#3B2113]">
            Стоимость
          </span>
          <span className="text-[12px] text-[#7B5E4D] tabular-nums">
            до {formatPriceRub(filters.maxPrice)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Цена от
            </label>
            <input
              id="min-price"
              type="text"
              inputMode="numeric"
              value={filters.minPrice === 0 ? '' : String(filters.minPrice)}
              placeholder="0"
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '');
                const val = digits ? Number(digits) : 0;
                onChangeFilters({
                  ...filters,
                  minPrice: Math.min(val, filters.maxPrice),
                });
              }}
              className="w-full px-2.5 py-2 text-[13px] tabular-nums bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] focus:border-[#3B2113] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Цена до
            </label>
            <input
              id="max-price"
              type="text"
              inputMode="numeric"
              value={filters.maxPrice === 0 ? '' : String(filters.maxPrice)}
              placeholder="0"
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '');
                const val = digits ? Number(digits) : maxCatalogPrice;
                onChangeFilters({
                  ...filters,
                  maxPrice: val,
                });
              }}
              className="w-full px-2.5 py-2 text-[13px] tabular-nums bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] focus:border-[#3B2113] focus:outline-none"
            />
          </div>
        </div>

        <input
          type="range"
          aria-label="Максимальная цена"
          min={minCatalogPrice}
          max={maxCatalogPrice}
          step={50000}
          value={filters.maxPrice}
          onChange={(e) =>
            onChangeFilters({
              ...filters,
              maxPrice: Math.max(Number(e.target.value), filters.minPrice),
            })
          }
          className="w-full rimari-range"
        />
      </div>

      {/* Perfume Brands Filter */}
      {(() => {
        const brandList = Array.from(
          new Set([
            ...(siteContent.brands || []),
            ...inStockPerfumes.map((p) => (p.brand || '').trim()).filter(Boolean),
          ])
        );
        if (brandList.length === 0) return null;
        return (
          <div className="pt-5 border-t border-[#E4DAC7]">
            <span className="block text-[12px] font-semibold text-[#3B2113] mb-3">
              Бренд
            </span>
            <div className="space-y-2">
              {brandList.map((brand) => {
                const active = filters.brands.includes(brand);
                const count = inStockPerfumes.filter(
                  (p) => (p.brand || '').trim() === brand
                ).length;
                return (
                  <label
                    key={brand}
                    className="flex items-center justify-between gap-3 py-1 cursor-pointer group"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() =>
                          onChangeFilters({
                            ...filters,
                            brands: toggleArrayValue(filters.brands, brand),
                          })
                        }
                        className="w-4 h-4 rounded-sm accent-[#3B2113] border-[#C8BAA2] cursor-pointer shrink-0"
                      />
                      <span
                        className={`text-[14px] truncate transition-colors ${
                          active
                            ? 'text-[#2D1A10] font-medium'
                            : 'text-[#5C4436] group-hover:text-[#2D1A10]'
                        }`}
                      >
                        {brand}
                      </span>
                    </span>
                    <span className="text-[12px] text-[#8E7666] tabular-nums shrink-0">
                      {count}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Olfactory Families */}
      <div className="pt-5 border-t border-[#E4DAC7]">
        <span className="block text-[12px] font-semibold text-[#3B2113] mb-3">
          Ольфакторное семейство
        </span>
        <div className="space-y-2">
          {OLFACTORY_FAMILIES.map((family: OlfactoryFamily) => {
            const active = filters.families.includes(family);
            const count = inStockPerfumes.filter((p) => p.family === family).length;
            return (
              <label
                key={family}
                className="flex items-center justify-between gap-3 py-1 cursor-pointer group"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() =>
                      onChangeFilters({
                        ...filters,
                        families: toggleArrayValue(filters.families, family),
                      })
                    }
                    className="w-4 h-4 rounded-sm accent-[#3B2113] border-[#C8BAA2] cursor-pointer"
                  />
                  <span
                    className={`text-[14px] transition-colors ${
                      active
                        ? 'text-[#2D1A10] font-medium'
                        : 'text-[#5C4436] group-hover:text-[#2D1A10]'
                    }`}
                  >
                    {family}
                  </span>
                </span>
                <span className="text-[12px] text-[#8E7666] tabular-nums">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Key Notes Selector */}
      <div className="pt-5 border-t border-[#E4DAC7]">
        <span className="block text-[12px] font-semibold text-[#3B2113] mb-3">
          Ключевые ноты
        </span>
        <div className="flex flex-wrap gap-1.5">
          {POPULAR_NOTES.map((note) => {
            const active = filters.notes.includes(note);
            return (
              <button
                key={note}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    notes: toggleArrayValue(filters.notes, note),
                  })
                }
                className={`px-2.5 py-1.5 text-[12px] rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                    : 'bg-[#FAF8F3] text-[#4E382B] border-[#DDD3C0] hover:border-[#8C6D58]'
                }`}
              >
                {note}
              </button>
            );
          })}
        </div>
      </div>

      {/* Concentration */}
      <div className="pt-5 border-t border-[#E4DAC7]">
        <span className="block text-[12px] font-semibold text-[#3B2113] mb-3">
          Концентрация
        </span>
        <div className="space-y-2">
          {CONCENTRATION_OPTIONS.map((conc: Concentration) => {
            const active = filters.concentrations.includes(conc);
            return (
              <label
                key={conc}
                className="flex items-center gap-2.5 py-1 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    onChangeFilters({
                      ...filters,
                      concentrations: toggleArrayValue(filters.concentrations, conc),
                    })
                  }
                  className="w-4 h-4 rounded-sm accent-[#3B2113] cursor-pointer"
                />
                <span
                  className={`text-[14px] transition-colors ${
                    active
                      ? 'text-[#2D1A10] font-medium'
                      : 'text-[#5C4436] group-hover:text-[#2D1A10]'
                  }`}
                >
                  {conc}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Season */}
      <div className="pt-5 border-t border-[#E4DAC7]">
        <span className="block text-[12px] font-semibold text-[#3B2113] mb-3">
          Сезонность
        </span>
        <div className="space-y-2">
          {SEASON_OPTIONS.map((season: Season) => {
            const active = filters.seasons.includes(season);
            return (
              <label
                key={season}
                className="flex items-center gap-2.5 py-1 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    onChangeFilters({
                      ...filters,
                      seasons: toggleArrayValue(filters.seasons, season),
                    })
                  }
                  className="w-4 h-4 rounded-sm accent-[#3B2113] cursor-pointer"
                />
                <span
                  className={`text-[14px] transition-colors ${
                    active
                      ? 'text-[#2D1A10] font-medium'
                      : 'text-[#5C4436] group-hover:text-[#2D1A10]'
                  }`}
                >
                  {season}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Sillage */}
      <div className="pt-5 border-t border-[#E4DAC7]">
        <span className="block text-[12px] font-semibold text-[#3B2113] mb-3">
          Интенсивность шлейфа
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {SILLAGE_OPTIONS.map((sillage: SillageLevel) => {
            const active = filters.sillages.includes(sillage);
            return (
              <button
                key={sillage}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    sillages: toggleArrayValue(filters.sillages, sillage),
                  })
                }
                className={`px-2 py-2 text-[12px] rounded-md border text-center transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                    : 'bg-[#FAF8F3] text-[#4E382B] border-[#DDD3C0] hover:border-[#8C6D58]'
                }`}
              >
                {sillage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Volume */}
      <div className="pt-5 border-t border-[#E4DAC7]">
        <span className="block text-[12px] font-semibold text-[#3B2113] mb-3">
          Объём флакона
        </span>
        <div className="grid grid-cols-4 gap-1.5">
          {VOLUME_OPTIONS.map((ml: VolumeMl) => {
            const active = filters.volume === ml;
            return (
              <button
                key={ml}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    volume: active ? null : ml,
                  })
                }
                className={`px-1.5 py-2 text-[12px] rounded-md border text-center transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                    : 'bg-[#FAF8F3] text-[#4E382B] border-[#DDD3C0] hover:border-[#8C6D58]'
                }`}
              >
                {ml} мл
              </button>
            );
          })}
        </div>
      </div>

      {/* Toggles */}
      <div className="pt-5 border-t border-[#E4DAC7] space-y-2.5">
        <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
          <span className="text-[14px] text-[#4E382B]">Только новинки</span>
          <input
            type="checkbox"
            checked={filters.onlyNew}
            onChange={(e) =>
              onChangeFilters({ ...filters, onlyNew: e.target.checked })
            }
            className="w-4 h-4 rounded-sm accent-[#3B2113] cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
          <span className="text-[14px] text-[#4E382B]">Только по акции</span>
          <input
            type="checkbox"
            checked={Boolean(filters.onlySale)}
            onChange={(e) =>
              onChangeFilters({ ...filters, onlySale: e.target.checked })
            }
            className="w-4 h-4 rounded-sm accent-[#3B2113] cursor-pointer"
          />
        </label>
      </div>

      {activeFilterTags.length > 0 && (
        <div className="pt-4 border-t border-[#E4DAC7]">
          <button
            type="button"
            onClick={onResetFilters}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] font-medium text-[#3B2113] bg-[#EFE9DC] hover:bg-[#E5DEC9] rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Сбросить все фильтры</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <section
      id="collection"
      ref={collectionRef}
      className="py-10 sm:py-14 lg:py-20 bg-[#F6F2EA]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        {/* Section Header + Top Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 sm:pb-8 border-b border-[#E2D9C8]">
          <div>
            <p className="text-[12px] sm:text-[13px] text-[#7B5640] mb-1">
              {siteContent.catalog.eyebrow}
            </p>
            <h2
              className="font-serif text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.12] font-medium text-[#2D1A10]"
              style={{ textWrap: 'balance' }}
            >
              {siteContent.catalog.title}
            </h2>
          </div>

          {/* Gender Segmented Control + Sort */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 w-full lg:w-auto">
            <div
              role="group"
              aria-label="Фильтр по направлению аромата"
              className="grid grid-cols-4 sm:inline-flex items-center p-1 bg-[#EFE9DC] border border-[#E0D6C3] rounded-lg w-full sm:w-auto"
            >
              {GENDER_OPTIONS.map((g) => {
                const active = filters.gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeFilters({ ...filters, gender: g })}
                    className={`px-2 sm:px-3.5 py-1.5 text-[12px] sm:text-[13px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 text-center cursor-pointer ${
                      active
                        ? 'bg-[#3B2113] text-[#FAF8F3]'
                        : 'text-[#5D4435] hover:text-[#2D1A10]'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <label htmlFor="sort-perfumes" className="sr-only">
                Сортировка
              </label>
              <select
                id="sort-perfumes"
                value={filters.sortBy}
                onChange={(e) =>
                  onChangeFilters({
                    ...filters,
                    sortBy: e.target.value as SortOption,
                  })
                }
                className="flex-1 sm:flex-none px-3 sm:px-3.5 py-2 text-[13px] font-medium bg-[#FAF8F3] border border-[#DDD3C0] rounded-lg text-[#2D1A10] focus:border-[#3B2113] focus:outline-none cursor-pointer"
              >
                <option value="popular">По популярности</option>
                <option value="price-asc">Сначала дешевле</option>
                <option value="price-desc">Сначала дороже</option>
                <option value="newest">Сначала новинки</option>
              </select>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center justify-center gap-2 px-3.5 py-2 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>
                  Фильтры
                  {activeFilterTags.length > 0 ? ` (${activeFilterTags.length})` : ''}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Main 2-Column Catalog Layout */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop Sticky Filter Sidebar */}
          <aside
            aria-label="Фильтры каталога"
            className="hidden lg:block lg:col-span-3 bg-[#EFE9DC]/60 border border-[#E2D9C8] rounded-xl p-6 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif text-[21px] font-medium text-[#2D1A10]">
                Параметры подбора
              </h3>
              <span className="text-[12px] text-[#7B5E4D] tabular-nums">
                {filteredPerfumes.length} из {inStockPerfumes.length}
              </span>
            </div>
            {renderFilterSidebarContent()}
          </aside>

          {/* Right Product Area */}
          <div className="lg:col-span-9">
            {/* Active Filters Bar */}
            {activeFilterTags.length > 0 && (
              <div className="mb-6 flex flex-wrap items-center gap-2 pb-5 border-b border-[#E5DEC9]">
                <span className="text-[12px] text-[#7B5E4D] mr-1 tabular-nums">
                  Найдено {filteredPerfumes.length}:
                </span>
                {activeFilterTags.map((tag) => (
                  <button
                    key={tag.key}
                    type="button"
                    onClick={tag.onRemove}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{tag.label}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="text-[12px] font-medium text-[#7B5640] hover:text-[#2D1A10] underline underline-offset-4 ml-1 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Сбросить все
                </button>
              </div>
            )}

            {/* Empty State */}
            {filteredPerfumes.length === 0 ? (
              <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-12 text-center">
                <h3 className="font-serif text-[26px] font-medium text-[#2D1A10] mb-2">
                  Ароматы по заданным параметрам не найдены
                </h3>
                <p className="text-[14px] text-[#6D5445] max-w-md mx-auto mb-6">
                  Попробуйте смягчить сочетание нот, расширить ценовой диапазон или сбросить
                  часть активных фильтров.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4A2B1A] rounded-md transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Показать всю коллекцию</span>
                </button>
              </div>
            ) : (
              <>
                {/* 2-Column Mobile, 2-Column Tablet, 3-Column Desktop Product Grid (max 10 per page) */}
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5 lg:gap-7">
                  {paginatedPerfumes.map((perfume) => {
                  const isWishlisted = wishlistIds.includes(perfume.id);
                  const availableVolumes = getAvailableVolumes(perfume);
                  const activeMl = getActiveVolume(perfume);
                  const activeVolObj =
                    availableVolumes.find((v) => v.ml === activeMl) || null;
                  const hasAvailableStock =
                    perfume.inStock && availableVolumes.length > 0 && activeVolObj !== null;
                  const displayPrice = getPerfumeDisplayPrice(perfume);
                  const isJustAdded = justAddedId === perfume.id;

                  return (
                    <article
                      key={perfume.id}
                      className="group bg-[#FAF8F3] border border-[#E3DAC8] rounded-lg sm:rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                    >
                      {/* Product Studio Image */}
                      <div className="relative aspect-[4/3] bg-[#EDE6D8] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onSelectPerfume(perfume)}
                          className="block w-full h-full text-left cursor-pointer focus:outline-none"
                          aria-label={`Подробнее об аромате ${perfume.name}`}
                        >
                          <SafeImage
                            src={perfume.image}
                            alt={`${perfume.name} — ${perfume.subtitle}`}
                            fallbackTitle={perfume.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>

                        {/* Wishlist Heart Affordance */}
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(perfume.id)}
                          aria-label={
                            isWishlisted
                              ? `Удалить ${perfume.name} из избранного`
                              : `Добавить ${perfume.name} в избранное`
                          }
                          className={`absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            isWishlisted
                              ? 'bg-[#3B2113] text-[#FAF8F3]'
                              : 'bg-[#FAF8F3]/90 text-[#3B2113] hover:bg-[#FAF8F3]'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {/* Card Content */}
                      <div className="p-3 sm:p-5 flex-1 flex flex-col">
                        {/* Quiet Unboxed Metadata */}
                        <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[12px] text-[#7D6352] mb-1">
                          <span className="truncate">
                            {perfume.brand ? `${perfume.brand} · ` : ''}
                            {perfume.family}
                            <span className="hidden sm:inline"> · {perfume.gender}</span>
                          </span>
                          {!hasAvailableStock ? (
                            <span className="shrink-0 hidden sm:inline">
                              Нет в наличии
                            </span>
                          ) : perfume.isSale ? (
                            <span className="shrink-0 font-semibold text-[#8A2E25]">
                              Акция
                            </span>
                          ) : perfume.isLimited ? (
                            <span className="shrink-0 hidden sm:inline">
                              Лимитированный
                            </span>
                          ) : perfume.isNew ? (
                            <span className="shrink-0 hidden sm:inline">
                              Новинка
                            </span>
                          ) : null}
                        </div>

                        {/* Product Title */}
                        <button
                          type="button"
                          onClick={() => onSelectPerfume(perfume)}
                          className="text-left cursor-pointer"
                        >
                          <h3 className="font-serif text-[17px] sm:text-[23px] leading-[1.15] font-semibold text-[#2D1A10] group-hover:text-[#613C27] transition-colors truncate">
                            {perfume.name}
                          </h3>
                        </button>

                        {/* Subtitle / Key Notes */}
                        <p className="mt-1 sm:mt-1.5 text-[11px] sm:text-[13px] leading-[1.35] sm:leading-[1.45] text-[#6A5243] line-clamp-2 min-h-[1.9rem] sm:min-h-[2.4rem]">
                          {perfume.subtitle}
                        </p>

                        <p className="hidden sm:block mt-2.5 text-[12px] text-[#8B7160] truncate">
                          {perfume.notes.top[0]} · {perfume.notes.heart[0]} ·{' '}
                          {perfume.notes.base[0]}
                        </p>

                        {/* Volume Quick Selector (only volumes currently in stock) */}
                        {hasAvailableStock && (
                          <div className="mt-2.5 sm:mt-4 pt-2.5 sm:pt-4 border-t border-[#EAE2D2]">
                            <div className="flex flex-wrap items-center gap-1">
                              {availableVolumes.map((v) => {
                                const selected = v.ml === activeMl;
                                return (
                                  <button
                                    key={v.ml}
                                    type="button"
                                    onClick={() =>
                                      setSelectedVolumes((prev) => ({
                                        ...prev,
                                        [perfume.id]: v.ml,
                                      }))
                                    }
                                    className={`px-1.5 sm:px-2 py-0.5 sm:py-1 text-[10px] sm:text-[11px] rounded transition-colors tabular-nums cursor-pointer ${
                                      selected
                                        ? 'bg-[#3B2113] text-[#FAF8F3] font-medium'
                                        : 'bg-[#EFE9DC] text-[#5C4436] hover:bg-[#E5DEC9]'
                                    }`}
                                  >
                                    {v.ml}<span className="hidden sm:inline"> мл</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Price & Action Row */}
                        <div className="mt-auto pt-3 sm:pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
                          <div className="min-w-0">
                            <div className="text-[14px] sm:text-[17px] font-semibold text-[#2D1A10] tabular-nums">
                              {hasAvailableStock
                                ? formatPriceRub(displayPrice)
                                : 'Нет в наличии'}
                            </div>
                            <div className="text-[10px] sm:text-[11px] text-[#8A705F] truncate">
                              {perfume.concentration}
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={!hasAvailableStock}
                            onClick={() => handleQuickAdd(perfume)}
                            className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 text-[12px] sm:text-[13px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                              !hasAvailableStock
                                ? 'bg-[#E6DEC9] text-[#8A7768] cursor-not-allowed'
                                : isJustAdded
                                ? 'bg-[#5A4230] text-[#FAF8F3] cursor-pointer'
                                : 'bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] cursor-pointer'
                            }`}
                          >
                            {isJustAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Добавлено</span>
                              </>
                            ) : !hasAvailableStock ? (
                              <span>Ожидается</span>
                            ) : (
                              <span>В корзину</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
                </div>

                {/* Pagination under product cards */}
                {totalPages > 1 && (
                  <nav
                    aria-label="Страницы каталога"
                    className="mt-8 sm:mt-10 pt-6 border-t border-[#E2D9C8] flex flex-col sm:flex-row items-center justify-between gap-4"
                  >
                    <p className="text-[12px] sm:text-[13px] text-[#7B5E4D] tabular-nums order-2 sm:order-1">
                      Показано {(safePage - 1) * ITEMS_PER_PAGE + 1}–
                      {Math.min(safePage * ITEMS_PER_PAGE, filteredPerfumes.length)} из{' '}
                      {filteredPerfumes.length}
                    </p>

                    <div className="flex items-center flex-wrap justify-center gap-1.5 order-1 sm:order-2">
                      <button
                        type="button"
                        onClick={() => handlePageChange(safePage - 1)}
                        disabled={safePage <= 1}
                        aria-label="Предыдущая страница"
                        className="min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] inline-flex items-center justify-center rounded-md border border-[#DDD3C0] bg-[#FAF8F3] text-[#3B2113] hover:border-[#8C6D58] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>

                      {pageNumbers.map((item, idx) =>
                        item === 'ellipsis' ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="px-2 text-[13px] text-[#8E7666] select-none"
                            aria-hidden="true"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => handlePageChange(item)}
                            aria-current={item === safePage ? 'page' : undefined}
                            aria-label={`Страница ${item}`}
                            className={`min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] px-3 inline-flex items-center justify-center text-[13px] font-medium tabular-nums rounded-md border transition-colors cursor-pointer ${
                              item === safePage
                                ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                                : 'bg-[#FAF8F3] text-[#3B2113] border-[#DDD3C0] hover:bg-[#EFE9DC] hover:border-[#8C6D58]'
                            }`}
                          >
                            {item}
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        onClick={() => handlePageChange(safePage + 1)}
                        disabled={safePage >= totalPages}
                        aria-label="Следующая страница"
                        className="min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] inline-flex items-center justify-center rounded-md border border-[#DDD3C0] bg-[#FAF8F3] text-[#3B2113] hover:border-[#8C6D58] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-[#24130A]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Фильтры каталога"
        >
          <div className="w-full max-w-sm bg-[#F6F2EA] h-full flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-[#E2D9C8] flex items-center justify-between bg-[#EFE9DC]">
              <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                Фильтры ({filteredPerfumes.length})
              </h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Закрыть фильтры"
                className="w-9 h-9 flex items-center justify-center text-[#3B2113] hover:bg-[#E2D8C4] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {renderFilterSidebarContent()}
            </div>
            <div className="p-4 border-t border-[#E2D9C8] bg-[#FAF8F3]">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-3 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] rounded-md cursor-pointer"
              >
                Показать ароматы ({filteredPerfumes.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
