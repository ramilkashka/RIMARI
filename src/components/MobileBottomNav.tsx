import React from 'react';
import { Home, Search, ShoppingBag, User } from 'lucide-react';
import { ActivePage } from '../types';

interface MobileBottomNavProps {
  activePage: ActivePage;
  searchOpen: boolean;
  cartOpen: boolean;
  cartCount: number;
  onGoHome: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenProfile: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activePage,
  searchOpen,
  cartOpen,
  cartCount,
  onGoHome,
  onOpenSearch,
  onOpenCart,
  onOpenProfile,
}) => {
  const activeTab: 'home' | 'search' | 'cart' | 'profile' = cartOpen
    ? 'cart'
    : searchOpen
    ? 'search'
    : activePage === 'account' || activePage === 'admin'
    ? 'profile'
    : 'home';

  const navItems = [
    {
      id: 'home' as const,
      label: 'Главная',
      icon: Home,
      onClick: onGoHome,
      badge: 0,
    },
    {
      id: 'search' as const,
      label: 'Поиск',
      icon: Search,
      onClick: onOpenSearch,
      badge: 0,
    },
    {
      id: 'cart' as const,
      label: 'Корзина',
      icon: ShoppingBag,
      onClick: onOpenCart,
      badge: cartCount,
    },
    {
      id: 'profile' as const,
      label: 'Профиль',
      icon: User,
      onClick: onOpenProfile,
      badge: 0,
    },
  ];

  return (
    <nav
      aria-label="Мобильная навигация"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-md border-t border-[#DED4C2] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-[58px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#3B2113]'
                  : 'text-[#7D6352] hover:text-[#3B2113]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-[2px] bg-[#3B2113] rounded-b-full"
                />
              )}

              <span className="relative inline-flex items-center justify-center">
                <Icon
                  className="w-[19px] h-[19px]"
                  strokeWidth={isActive ? 2.2 : 1.75}
                  aria-hidden="true"
                />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#3B2113] text-[#FAF8F3] text-[10px] font-semibold leading-none flex items-center justify-center tabular-nums">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </span>

              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
