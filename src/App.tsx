import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccountTab, AccountView } from './components/AccountView';
import { AdminView } from './components/AdminView';
import { AtelierSection } from './components/AtelierSection';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileSearchPanel } from './components/MobileSearchPanel';
import { PerfumeIntroAnimation } from './components/PerfumeIntroAnimation';
import { ProductDetailModal } from './components/ProductDetailModal';
import { MAX_CATALOG_PRICE, MIN_CATALOG_PRICE } from './data/perfumes';
import {
  addGuestOrder,
  addOrderToUser,
  ensureDemoUserSeeded,
  getCurrentUser,
  logoutUser,
  updateUserProfile,
} from './services/authService';
import {
  loadPerfumes,
  loadSiteContent,
  savePerfumes,
  saveSiteContent,
} from './services/siteContentService';
import {
  ActivePage,
  AuthMode,
  CartItem,
  FilterState,
  GenderTarget,
  OlfactoryFamily,
  Order,
  Perfume,
  SillageLevel,
  SiteContent,
  UserProfile,
  VolumeMl,
} from './types';

const CART_STORAGE_KEY = 'rimari_cart_v1';
const GUEST_WISHLIST_KEY = 'rimari_guest_wishlist_v1';

const BASE_DEFAULT_FILTERS: FilterState = {
  search: '',
  brands: [],
  gender: 'Все',
  families: [],
  notes: [],
  concentrations: [],
  seasons: [],
  sillages: [],
  volume: null,
  minPrice: MIN_CATALOG_PRICE,
  maxPrice: MAX_CATALOG_PRICE,
  onlyInStock: false,
  onlyNew: false,
  onlySale: false,
  sortBy: 'popular',
};

function computePriceBounds(list: Perfume[]): { min: number; max: number } {
  const prices = list.flatMap((p) => p.volumes.map((v) => v.price));
  if (prices.length === 0) {
    return { min: MIN_CATALOG_PRICE, max: MAX_CATALOG_PRICE };
  }
  return {
    min: Math.min(MIN_CATALOG_PRICE, ...prices),
    max: Math.max(MAX_CATALOG_PRICE, ...prices),
  };
}

export function App() {
  const [perfumes, setPerfumes] = useState<Perfume[]>(() => loadPerfumes());
  const [siteContent, setSiteContent] = useState<SiteContent>(() => loadSiteContent());
  const [activePage, setActivePage] = useState<ActivePage>('store');
  const [accountTab, setAccountTab] = useState<AccountTab>('profile');
  const [user, setUser] = useState<UserProfile | null>(null);

  const catalogBounds = useMemo(() => computePriceBounds(perfumes), [perfumes]);
  const prevBoundsRef = useRef(catalogBounds);

  const [filters, setFilters] = useState<FilterState>(() => {
    const initialBounds = computePriceBounds(loadPerfumes());
    return {
      ...BASE_DEFAULT_FILTERS,
      minPrice: initialBounds.min,
      maxPrice: initialBounds.max,
    };
  });

  const [selectedPerfumeId, setSelectedPerfumeId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [guestWishlist, setGuestWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    let active = true;
    ensureDemoUserSeeded().then(() => {
      if (!active) return;
      const existing = getCurrentUser();
      if (existing) setUser(existing);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    savePerfumes(perfumes);
  }, [perfumes]);

  useEffect(() => {
    const prev = prevBoundsRef.current;
    if (prev.min !== catalogBounds.min || prev.max !== catalogBounds.max) {
      setFilters((curr) => ({
        ...curr,
        minPrice:
          curr.minPrice <= prev.min || curr.minPrice < catalogBounds.min
            ? catalogBounds.min
            : curr.minPrice,
        maxPrice:
          curr.maxPrice >= prev.max || curr.maxPrice > catalogBounds.max
            ? catalogBounds.max
            : curr.maxPrice,
      }));
      prevBoundsRef.current = catalogBounds;
    }
  }, [catalogBounds]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(guestWishlist));
  }, [guestWishlist]);

  const wishlistIds = user ? user.wishlist : guestWishlist;
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const selectedPerfume =
    perfumes.find((p) => p.id === selectedPerfumeId) || null;

  const handleNavigateStore = (sectionId?: string) => {
    setActivePage('store');
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenAccount = (tab: AccountTab = 'profile') => {
    if (!user) {
      setAuthMode('login');
      setAuthModalOpen(true);
      return;
    }
    const fresh = getCurrentUser();
    if (fresh) setUser(fresh);
    setAccountTab(tab);
    setActivePage('account');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    if (user?.role === 'admin') {
      setActivePage('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setAuthMode('login');
    setAuthModalOpen(true);
  };

  const handleOpenAuth = (mode: AuthMode) => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (loggedInUser: UserProfile) => {
    let syncedUser = loggedInUser;
    if (guestWishlist.length > 0) {
      const merged = Array.from(
        new Set([...loggedInUser.wishlist, ...guestWishlist])
      );
      const updated = updateUserProfile(loggedInUser.id, (prev) => ({
        ...prev,
        wishlist: merged,
      }));
      if (updated) syncedUser = updated;
      setGuestWishlist([]);
    }
    setUser(syncedUser);
    setAuthModalOpen(false);
    setActivePage('account');
    setAccountTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setActivePage('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (perfumeId: string, volumeMl: VolumeMl) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.perfumeId === perfumeId && i.volumeMl === volumeMl
      );
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [...prev, { perfumeId, volumeMl, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (
    perfumeId: string,
    volumeMl: VolumeMl,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.perfumeId === perfumeId && item.volumeMl === volumeMl
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (perfumeId: string, volumeMl: VolumeMl) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.perfumeId === perfumeId && item.volumeMl === volumeMl)
      )
    );
  };

  const handleToggleWishlist = (perfumeId: string) => {
    if (user) {
      const exists = user.wishlist.includes(perfumeId);
      const nextList = exists
        ? user.wishlist.filter((id) => id !== perfumeId)
        : [...user.wishlist, perfumeId];
      const updated = updateUserProfile(user.id, (prev) => ({
        ...prev,
        wishlist: nextList,
      }));
      if (updated) setUser(updated);
    } else {
      setGuestWishlist((prev) =>
        prev.includes(perfumeId)
          ? prev.filter((id) => id !== perfumeId)
          : [...prev, perfumeId]
      );
    }
  };

  const handlePlaceOrder = (payload: {
    order: Order;
    bonusUsed: number;
    bonusEarned: number;
  }) => {
    if (user) {
      const updated = addOrderToUser(
        user.id,
        payload.order,
        payload.bonusUsed,
        payload.bonusEarned
      );
      if (updated) setUser(updated);
    } else {
      addGuestOrder(payload.order);
    }
    setCart([]);
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      for (let i = 0; i < item.quantity; i++) {
        handleAddToCart(item.perfumeId, item.volumeMl);
      }
    });
    setCartOpen(true);
  };

  const handleResetFilters = () => {
    setFilters({
      ...BASE_DEFAULT_FILTERS,
      minPrice: catalogBounds.min,
      maxPrice: catalogBounds.max,
    });
  };

  const handleApplyPreferencesToCatalog = (
    families: OlfactoryFamily[],
    sillage: SillageLevel | 'Любой',
    gender: GenderTarget | 'Все'
  ) => {
    setFilters({
      ...BASE_DEFAULT_FILTERS,
      minPrice: catalogBounds.min,
      maxPrice: catalogBounds.max,
      families,
      sillages: sillage === 'Любой' ? [] : [sillage],
      gender,
    });
    handleNavigateStore('collection');
  };

  // Admin handlers
  const handleUpdateSiteContent = (next: SiteContent) => {
    setSiteContent(next);
    saveSiteContent(next);
  };

  const handleSavePerfume = (perfume: Perfume, isNew: boolean) => {
    setPerfumes((prev) => {
      if (!isNew && prev.some((p) => p.id === perfume.id)) {
        return prev.map((p) => (p.id === perfume.id ? perfume : p));
      }
      return [perfume, ...prev];
    });
  };

  const handleDeletePerfume = (perfumeId: string) => {
    setPerfumes((prev) => prev.filter((p) => p.id !== perfumeId));
    setCart((prev) => prev.filter((c) => c.perfumeId !== perfumeId));
    if (selectedPerfumeId === perfumeId) {
      setSelectedPerfumeId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F2EA] text-[#2D1A10] pb-[58px] md:pb-0">
      {showIntro && (
        <PerfumeIntroAnimation
          brandName={siteContent.brandName}
          brandTagline={siteContent.brandTagline}
          onComplete={() => setShowIntro(false)}
        />
      )}

      <Header
        activePage={activePage}
        user={user}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        siteContent={siteContent}
        onNavigateStore={handleNavigateStore}
        onOpenAccount={handleOpenAccount}
        onOpenAdmin={handleOpenAdmin}
        onOpenAuth={handleOpenAuth}
        onOpenCart={() => setCartOpen(true)}
      />

      {activePage === 'admin' && user?.role === 'admin' ? (
        <AdminView
          siteContent={siteContent}
          perfumes={perfumes}
          onUpdateSiteContent={handleUpdateSiteContent}
          onSavePerfume={handleSavePerfume}
          onDeletePerfume={handleDeletePerfume}
          onBackToStore={() => handleNavigateStore('collection')}
          onOpenUserAccount={() => handleOpenAccount('profile')}
          onOrdersUpdated={() => {
            const fresh = getCurrentUser();
            if (fresh) setUser(fresh);
          }}
        />
      ) : activePage === 'account' && user ? (
        <AccountView
          user={user}
          activeTab={accountTab}
          perfumes={perfumes}
          onChangeTab={setAccountTab}
          onUserUpdated={setUser}
          onLogout={handleLogout}
          onBackToStore={() => handleNavigateStore('collection')}
          onOpenAdmin={user.role === 'admin' ? handleOpenAdmin : undefined}
          onApplyPreferencesToCatalog={handleApplyPreferencesToCatalog}
          onSelectPerfume={(p) => setSelectedPerfumeId(p.id)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          onReorder={handleReorder}
        />
      ) : (
        <main className="flex-1">
          <HeroSection
            siteContent={siteContent}
            onExploreCatalog={() => handleNavigateStore('collection')}
            onExploreAtelier={() => handleNavigateStore('atelier')}
          />
          <CatalogSection
            perfumes={perfumes}
            filters={filters}
            wishlistIds={wishlistIds}
            siteContent={siteContent}
            minCatalogPrice={catalogBounds.min}
            maxCatalogPrice={catalogBounds.max}
            onChangeFilters={setFilters}
            onResetFilters={handleResetFilters}
            onSelectPerfume={(p) => setSelectedPerfumeId(p.id)}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
          <AtelierSection siteContent={siteContent} />
        </main>
      )}

      <Footer
        siteContent={siteContent}
        onNavigateStore={handleNavigateStore}
        onOpenAccount={() => handleOpenAccount('profile')}
      />

      <ProductDetailModal
        perfume={selectedPerfume}
        isWishlisted={
          selectedPerfume ? wishlistIds.includes(selectedPerfume.id) : false
        }
        sampleNote={siteContent.catalog.sampleNote}
        onClose={() => setSelectedPerfumeId(null)}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        guestWishlist={guestWishlist}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        perfumes={perfumes}
        user={user}
        commerce={siteContent.commerce}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
        onOpenAuth={handleOpenAuth}
        onOpenAccountOrders={() => handleOpenAccount('orders')}
      />

      <MobileSearchPanel
        isOpen={mobileSearchOpen}
        searchQuery={filters.search}
        selectedBrands={filters.brands}
        brands={siteContent.brands || []}
        perfumes={perfumes}
        onClose={() => setMobileSearchOpen(false)}
        onChangeSearch={(q) => setFilters((curr) => ({ ...curr, search: q }))}
        onSubmitSearchToCatalog={() => {
          setMobileSearchOpen(false);
          handleNavigateStore('collection');
        }}
        onSelectBrand={(brand) => {
          setFilters((curr) => ({ ...curr, brands: [brand] }));
          setMobileSearchOpen(false);
          handleNavigateStore('collection');
        }}
        onClearBrandFilter={() =>
          setFilters((curr) => ({ ...curr, brands: [] }))
        }
        onSelectPerfume={(p) => setSelectedPerfumeId(p.id)}
      />

      <MobileBottomNav
        activePage={activePage}
        searchOpen={mobileSearchOpen}
        cartOpen={cartOpen}
        cartCount={cartCount}
        onGoHome={() => {
          setMobileSearchOpen(false);
          setCartOpen(false);
          handleNavigateStore();
        }}
        onOpenSearch={() => {
          setCartOpen(false);
          setMobileSearchOpen(true);
        }}
        onOpenCart={() => {
          setMobileSearchOpen(false);
          setCartOpen(true);
        }}
        onOpenProfile={() => {
          setMobileSearchOpen(false);
          setCartOpen(false);
          if (!user) {
            handleOpenAuth('login');
          } else {
            handleOpenAccount('profile');
          }
        }}
      />
    </div>
  );
}

export default App;

