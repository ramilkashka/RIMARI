import React from 'react';
import { SiteContent } from '../types';
import { SafeImage } from './SafeImage';

interface AtelierSectionProps {
  siteContent: SiteContent;
}

export const AtelierSection: React.FC<AtelierSectionProps> = ({
  siteContent,
}) => {
  const { atelier } = siteContent;

  return (
    <section id="atelier" className="bg-[#EFE9DC] border-t border-[#E0D6C4] py-14 lg:py-24">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-10 sm:mb-12">
          <div className="lg:col-span-7">
            <p className="text-[13px] text-[#7B5640] mb-2">{atelier.eyebrow}</p>
            <h2
              className="font-serif text-[clamp(1.85rem,3.2vw,2.85rem)] leading-[1.12] font-medium text-[#2D1A10]"
              style={{ textWrap: 'balance' }}
            >
              {atelier.title}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-[1.65] text-[#5F4637]">
              {atelier.description}
            </p>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-[#DED4C1] bg-[#E5DEC9] aspect-[16/9] max-h-[540px] w-full">
          <SafeImage
            src={atelier.image}
            alt={atelier.eyebrow}
            fallbackTitle={atelier.eyebrow}
            className="w-full h-full object-cover block"
          />
        </div>

        <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 pt-8 border-t border-[#DACFB9]">
          {atelier.pillars.map((pillar, idx) => (
            <div key={idx}>
              <h3 className="font-serif text-[22px] font-medium text-[#2D1A10] mb-2.5">
                {pillar.title}
              </h3>
              <p className="text-[14px] leading-[1.65] text-[#614839]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
