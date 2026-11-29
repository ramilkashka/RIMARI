import React, { useState } from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { ActivePage, SiteContent, UserProfile } from '../types';

interface HeaderProps {
  activePage: ActivePage;
  user: UserProfile | null;
  cartCount: number;
  wishlistCount: number;
  siteContent: SiteContent;
  onNavigateStore: (sectionId?: string) => void;
  onOpenAccount: (tab?: 'profile' | 'orders' | 'wishlist' | 'addresses') => void;
  onOpenAdmin: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activePage,
  user,
  cartCount,
  wishlistCount,
  siteContent,
  onNavigateStore,
  onOpenAccount,
  onOpenAdmin,
  onOpenAuth,
  onOpenCart,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleProfileClick = () => {
    setMobileMenuOpen(false);
    if (!user) {
      onOpenAuth('login');
      return;
    }
    onOpenAccount('profile');
  };

  const handleWishlistClick = () => {
    setMobileMenuOpen(false);
    if (user) {
      onOpenAccount('wishlist');
    } else {
      onOpenAuth('login');
    }
  };

  const handleStoreLink = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateStore(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#3B2113] text-[#EAE7D1] border-b border-[#543422]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-[52px] sm:h-16 flex items-center justify-between gap-2 sm:gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleStoreLink()}
          className="font-serif text-[20px] sm:text-[26px] font-medium tracking-[0.16em] sm:tracking-[0.18em] text-[#EAE7D1] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label={`${siteContent.brandName} — На главную`}
        >
          {siteContent.brandName}
        </button>

        {/* Zone 2: Primary navigation links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-8 text-[14px] font-medium tracking-[0.01em] text-[#E3DCC6]"
        >
          <button
            type="button"
            onClick={() => handleStoreLink('collection')}
            className={`py-1 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'store'
                ? 'border-[#EAE7D1] text-[#FAF8F3]'
                : 'border-transparent hover:text-[#FAF8F3] hover:border-[#96735C]'
            }`}
          >
            {siteContent.navLabels.collection}
          </button>
          <button
            type="button"
            onClick={() => handleStoreLink('atelier')}
            className="py-1 border-b border-transparent hover:text-[#FAF8F3] hover:border-[#96735C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {siteContent.navLabels.atelier}
          </button>
          <button
            type="button"
            onClick={handleWishlistClick}
            className="py-1 border-b border-transparent hover:text-[#FAF8F3] hover:border-[#96735C] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            {siteContent.navLabels.wishlist}
            {wishlistCount > 0 ? ` (${wishlistCount})` : ''}
          </button>
        </nav>

        {/* Zone 3: Desktop Profile + Cart, Mobile Drawer Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleProfileClick}
            aria-label={user ? 'Профиль — Личный кабинет' : 'Профиль и вход'}
            className={`hidden md:inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'account' || activePage === 'admin'
                ? 'bg-[#543422] border-[#C8BEA6] text-[#FAF8F3]'
                : 'bg-[#462919] border-[#6A4530] text-[#EAE7D1] hover:bg-[#543422] hover:text-white'
            }`}
          >
            <User className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Профиль</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#EAE7D1] text-[#2D1A10] hover:bg-[#FAF8F3] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Корзина{cartCount > 0 ? ` · ${cartCount}` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 -mr-1.5 text-[#EAE7D1] hover:bg-[#4A2B1A] rounded-md transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#311A0E] border-t border-[#543422] px-5 py-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleStoreLink('collection')}
            className="text-left py-2.5 px-2 text-sm text-[#EAE7D1] hover:bg-[#4A2B1A] rounded transition-colors cursor-pointer"
          >
            {siteContent.navLabels.collection}
          </button>
          <button
            type="button"
            onClick={() => handleStoreLink('atelier')}
            className="text-left py-2.5 px-2 text-sm text-[#EAE7D1] hover:bg-[#4A2B1A] rounded transition-colors cursor-pointer"
          >
            {siteContent.navLabels.atelier}
          </button>
          <button
            type="button"
            onClick={handleWishlistClick}
            className="text-left py-2.5 px-2 text-sm text-[#EAE7D1] hover:bg-[#4A2B1A] rounded transition-colors cursor-pointer tabular-nums"
          >
            {siteContent.navLabels.wishlist}
            {wishlistCount > 0 ? ` (${wishlistCount})` : ''}
          </button>
        </div>
      )}
    </header>
  );
};
