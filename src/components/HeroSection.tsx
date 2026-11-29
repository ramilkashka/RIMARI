import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SiteContent } from '../types';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  siteContent: SiteContent;
  onExploreCatalog: () => void;
  onExploreAtelier: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  siteContent,
  onExploreCatalog,
  onExploreAtelier,
}) => {
  const { brandName, brandTagline, hero } = siteContent;

  return (
    <section className="bg-[#F6F2EA] border-b border-[#E2D9C8]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 pt-5 pb-8 lg:pt-12 lg:pb-14">
        {/* Split Editorial Campaign */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#3B2113] rounded-xl overflow-hidden shadow-sm">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-14 flex flex-col justify-between text-[#EAE7D1]">
            <div>
              <div className="mb-5 sm:mb-7 flex items-center gap-3 text-[12px] sm:text-[13px] tracking-[0.14em] uppercase text-[#D8CEB8]">
                <span className="font-serif text-[16px] sm:text-[18px] tracking-[0.2em] text-[#FAF8F3] font-medium">
                  {brandName}
                </span>
                <span className="text-[#8C6C54]" aria-hidden="true">·</span>
                <span>{brandTagline}</span>
              </div>

              <h1
                className="font-serif text-[clamp(1.85rem,3.8vw,3.5rem)] leading-[1.08] font-medium text-[#F7F3E6] tracking-[-0.01em] max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                {hero.title}
              </h1>

              <p className="mt-4 sm:mt-5 text-[14px] sm:text-[16px] leading-[1.6] sm:leading-[1.65] text-[#D8CEB8] max-w-lg">
                {hero.description}
              </p>
            </div>

            <div className="mt-7 sm:mt-10 flex flex-wrap items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center justify-center gap-2.5 px-5 sm:px-6 py-3 text-[13px] sm:text-[14px] font-medium bg-[#EAE7D1] text-[#2D1A10] hover:bg-[#FAF8F3] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{hero.primaryCta}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onExploreAtelier}
                className="text-[13px] sm:text-[14px] font-medium text-[#E3DCC6] hover:text-white border-b border-[#8C6C54] hover:border-[#EAE7D1] pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {hero.secondaryCta}
              </button>
            </div>
          </div>

          {/* Right Campaign Photography */}
          <div className="lg:col-span-6 relative h-[220px] sm:h-[340px] lg:h-auto lg:min-h-0">
            <SafeImage
              src={hero.image}
              alt={`Флакон парфюма ${brandName}`}
              loading="eager"
              fallbackTitle={`${brandName} ${brandTagline}`}
              className="w-full h-full object-cover block"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
