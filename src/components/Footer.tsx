import React from 'react';
import { SiteContent } from '../types';

interface FooterProps {
  siteContent: SiteContent;
  onNavigateStore: (sectionId?: string) => void;
  onOpenAccount: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteContent,
  onNavigateStore,
  onOpenAccount,
}) => {
  const { brandName, brandTagline, footer } = siteContent;

  return (
    <footer className="bg-[#3B2113] text-[#D8CEB8] border-t border-[#543422]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10 pb-10 sm:pb-12 border-b border-[#543422]">
          <div className="md:col-span-5">
            <div className="mb-4">
              <div className="font-serif text-[28px] font-medium tracking-[0.2em] text-[#EAE7D1] leading-none">
                {brandName}
              </div>
              <div className="mt-1.5 text-[11px] tracking-[0.14em] uppercase text-[#C8BEA6]">
                {brandTagline}
              </div>
            </div>
            <p className="text-[14px] leading-[1.65] text-[#C8BEA6] max-w-sm">
              {footer.description}
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[13px] font-semibold text-[#FAF8F3] mb-4">Навигация</h4>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateStore('collection')}
                  className="hover:text-[#FAF8F3] transition-colors cursor-pointer"
                >
                  Коллекция ароматов
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateStore('atelier')}
                  className="hover:text-[#FAF8F3] transition-colors cursor-pointer"
                >
                  Парфюмерное ателье
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="hover:text-[#FAF8F3] transition-colors cursor-pointer"
                >
                  Личный кабинет
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-[13px] font-semibold text-[#FAF8F3] mb-4">Доставка и связь</h4>
            <ul className="space-y-2.5 text-[14px] text-[#C8BEA6]">
              {footer.boutiques.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
              {footer.phone && (
                <li className="tabular-nums">
                  <a
                    href={`tel:${footer.phone.replace(/[^\d+]/g, '')}`}
                    className="hover:text-[#FAF8F3] transition-colors"
                  >
                    {footer.phone}
                  </a>
                </li>
              )}
              {footer.secondaryPhone && (
                <li className="tabular-nums">
                  <a
                    href={`tel:${footer.secondaryPhone.replace(/[^\d+]/g, '')}`}
                    className="hover:text-[#FAF8F3] transition-colors"
                  >
                    {footer.secondaryPhone}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-[#A89882]">
          <span>{footer.copyright}</span>
          <span>Доставка по городу Ташкент</span>
        </div>
      </div>
    </footer>
  );
};
