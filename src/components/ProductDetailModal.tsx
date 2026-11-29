import React, { useEffect, useState } from 'react';
import { Check, Heart, ShoppingBag, X } from 'lucide-react';
import { formatPriceRub } from '../data/perfumes';
import { Perfume, VolumeMl } from '../types';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  perfume: Perfume | null;
  isWishlisted: boolean;
  sampleNote: string;
  onClose: () => void;
  onAddToCart: (perfumeId: string, volumeMl: VolumeMl) => void;
  onToggleWishlist: (perfumeId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  perfume,
  isWishlisted,
  sampleNote,
  onClose,
  onAddToCart,
  onToggleWishlist,
}) => {
  const [selectedMl, setSelectedMl] = useState<VolumeMl>(50);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!perfume) return;
    const available = perfume.inStock
      ? perfume.volumes.filter((v) => v.inStock)
      : [];
    const preferred = available.find((v) => v.ml === 50) || available[0];
    if (preferred) {
      setSelectedMl(preferred.ml);
    }
    setAddedFeedback(false);
  }, [perfume]);

  if (!perfume) return null;

  const availableVolumes = perfume.inStock
    ? perfume.volumes.filter((v) => v.inStock)
    : [];

  const activeVolume =
    availableVolumes.find((v) => v.ml === selectedMl) ||
    availableVolumes[0] ||
    null;

  const sillagePercent = perfume.sillage === 'Умеренный' ? 62 : 94;

  const longevityPercent = Math.min(100, Math.round((perfume.longevityHours / 16) * 100));

  const handleAdd = () => {
    if (!activeVolume) return;
    onAddToCart(perfume.id, activeVolume.ml);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#24130A]/60 backdrop-blur-[2px] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#F6F2EA] border border-[#DFD5C3] rounded-xl shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Bar inside Modal */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#F6F2EA]/95 backdrop-blur-sm border-b border-[#E4DAC7]">
          <div className="text-[12px] text-[#7D6352]">
            {perfume.brand ? `${perfume.brand} · ` : ''}
            {perfume.family} · {perfume.gender} · {perfume.concentration}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть карточку аромата"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#3B2113] hover:bg-[#EAE2D2] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contiguous Purchase Module Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 p-6 sm:p-8 lg:p-10">
          {/* Left Column: Image + Olfactory Pyramid */}
          <div className="lg:col-span-6 space-y-6">
            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EDE6D8] border border-[#E2D9C8]">
              <SafeImage
                src={perfume.image}
                alt={perfume.name}
                fallbackTitle={perfume.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Olfactory Pyramid */}
            <div className="bg-[#FAF8F3] border border-[#E4DAC7] rounded-lg p-5 space-y-4">
              <h3 className="font-serif text-[20px] font-medium text-[#2D1A10]">
                Ольфакторная пирамида
              </h3>
              <div className="space-y-3 text-[13px]">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-2.5 border-b border-[#EFE9DC]">
                  <span className="text-[#806655] shrink-0">Верхние ноты</span>
                  <span className="text-[#2D1A10] font-medium sm:text-right">
                    {perfume.notes.top.join(' · ')}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-2.5 border-b border-[#EFE9DC]">
                  <span className="text-[#806655] shrink-0">Ноты сердца</span>
                  <span className="text-[#2D1A10] font-medium sm:text-right">
                    {perfume.notes.heart.join(' · ')}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <span className="text-[#806655] shrink-0">Базовые ноты</span>
                  <span className="text-[#2D1A10] font-medium sm:text-right">
                    {perfume.notes.base.join(' · ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Technical Performance Bars */}
            <div className="grid grid-cols-2 gap-4 bg-[#FAF8F3] border border-[#E4DAC7] rounded-lg p-5">
              <div>
                <div className="flex items-baseline justify-between text-[12px] mb-2">
                  <span className="text-[#7D6352]">Стойкость</span>
                  <span className="font-medium text-[#2D1A10] tabular-nums">
                    до {perfume.longevityHours} ч
                  </span>
                </div>
                <div className="h-1.5 bg-[#EAE2D2] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#3B2113]"
                    style={{ width: `${longevityPercent}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between text-[12px] mb-2">
                  <span className="text-[#7D6352]">Шлейф</span>
                  <span className="font-medium text-[#2D1A10]">{perfume.sillage}</span>
                </div>
                <div className="h-1.5 bg-[#EAE2D2] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#7B5640]"
                    style={{ width: `${sillagePercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Stable Purchase Module */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[12px] text-[#7D6352]">
                <span>Сезон: {perfume.season}</span>
                {perfume.isSale && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#8A2E25]">Акция</span>
                  </>
                )}
              </div>

              <h2
                id="pdp-title"
                className="font-serif text-[34px] sm:text-[40px] leading-[1.08] font-medium text-[#2D1A10]"
              >
                {perfume.name}
              </h2>
              <p className="mt-1.5 text-[15px] text-[#6F5545]">{perfume.subtitle}</p>

              <p className="mt-5 text-[15px] leading-[1.68] text-[#412B1E]">
                {perfume.description}
              </p>

              <p className="mt-4 text-[13px] italic text-[#765B4B]">
                {perfume.perfumerNote}
              </p>

              {/* Volume Selector (only in-stock volumes shown) */}
              <div className="mt-7 pt-6 border-t border-[#E4DAC7]">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-[13px] font-semibold text-[#3B2113]">
                    {availableVolumes.length > 0 ? 'Выберите объём' : 'Наличие'}
                  </span>
                  <span className="text-[12px] text-[#7D6352]">
                    {availableVolumes.length > 0 ? 'В наличии' : 'Временно нет в наличии'}
                  </span>
                </div>

                {availableVolumes.length > 0 && activeVolume && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {availableVolumes.map((vol) => {
                      const isSelected = vol.ml === activeVolume.ml;
                      return (
                        <button
                          key={vol.ml}
                          type="button"
                          onClick={() => setSelectedMl(vol.ml)}
                          className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                              : 'bg-[#FAF8F3] text-[#2D1A10] border-[#DDD3C0] hover:border-[#8C6D58]'
                          }`}
                        >
                          <div className="text-[14px] font-semibold tabular-nums">
                            {vol.ml} мл
                          </div>
                          <div
                            className={`text-[12px] mt-0.5 tabular-nums ${
                              isSelected ? 'text-[#DFD5BE]' : 'text-[#7A6050]'
                            }`}
                          >
                            {formatPriceRub(vol.price)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Price & Primary CTAs */}
              <div className="mt-7 pt-6 border-t border-[#E4DAC7]">
                <div className="flex items-baseline justify-between mb-5">
                  <span className="text-[13px] text-[#7A6050]">
                    {activeVolume ? `Итого за ${activeVolume.ml} мл` : 'Статус'}
                  </span>
                  <span className="text-[28px] font-semibold text-[#2D1A10] tabular-nums">
                    {activeVolume
                      ? formatPriceRub(activeVolume.price)
                      : 'Нет в наличии'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={!activeVolume}
                    onClick={handleAdd}
                    className={`flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-[14px] font-medium rounded-md transition-colors whitespace-nowrap ${
                      !activeVolume
                        ? 'bg-[#E3DAC8] text-[#8A7768] cursor-not-allowed'
                        : addedFeedback
                        ? 'bg-[#5A4230] text-[#FAF8F3] cursor-pointer'
                        : 'bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] cursor-pointer'
                    }`}
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Добавлено в корзину</span>
                      </>
                    ) : !activeVolume ? (
                      <span>Нет в наличии</span>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                        <span>Добавить в корзину</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleWishlist(perfume.id)}
                    aria-label={isWishlisted ? 'Убрать из избранного' : 'В избранное'}
                    className={`w-12 h-12 rounded-md border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                      isWishlisted
                        ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                        : 'bg-[#FAF8F3] text-[#3B2113] border-[#DDD3C0] hover:border-[#3B2113]'
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <p className="mt-4 text-[12px] text-[#7D6352]">
                  {sampleNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
