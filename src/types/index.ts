export type OlfactoryFamily =
  | 'Древесные'
  | 'Восточные'
  | 'Цветочные'
  | 'Пряные'
  | 'Гурманские'
  | 'Цитрусовые';

export type GenderTarget = 'Унисекс' | 'Женские' | 'Мужские';

export type Concentration = 'Eau de Parfum' | 'Extrait de Parfum' | 'Eau de Toilette';

export type Season = 'Осень — Зима' | 'Весна — Лето' | 'Всесезонный';

export type SillageLevel = 'Умеренный' | 'Насыщенный';

export type VolumeMl = 10 | 15 | 20 | 25 | 30 | 50 | 100;

export interface PerfumeVolume {
  ml: VolumeMl;
  price: number;
  inStock: boolean;
}

export interface PerfumeNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface PerfumeReview {
  id: string;
  authorName: string;
  date: string;
  rating: number;
  text: string;
}

export interface Perfume {
  id: string;
  name: string;
  brand?: string;
  subtitle: string;
  family: OlfactoryFamily;
  gender: GenderTarget;
  concentration: Concentration;
  season: Season;
  sillage: SillageLevel;
  longevityHours: number;
  rating: number;
  reviewCount: number;
  isNew?: boolean;
  isLimited?: boolean;
  isSale?: boolean;
  inStock: boolean;
  popularityScore: number;
  image: string;
  description: string;
  perfumerNote: string;
  notes: PerfumeNotes;
  keyNotes: string[];
  volumes: PerfumeVolume[];
  reviews: PerfumeReview[];
}

export type SortOption =
  | 'popular'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'newest';

export interface FilterState {
  search: string;
  brands: string[];
  gender: GenderTarget | 'Все';
  families: OlfactoryFamily[];
  notes: string[];
  concentrations: Concentration[];
  seasons: Season[];
  sillages: SillageLevel[];
  volume: VolumeMl | null;
  minPrice: number;
  maxPrice: number;
  onlyInStock: boolean;
  onlyNew: boolean;
  onlySale?: boolean;
  sortBy: SortOption;
}

export interface CartItem {
  perfumeId: string;
  volumeMl: VolumeMl;
  quantity: number;
}

export interface SavedAddress {
  id: string;
  label: string;
  city: string;
  street: string;
  apartment: string;
  postalCode: string;
  comment?: string;
  isDefault: boolean;
}

export type OrderStatus =
  | 'Подтверждён — сборка в ателье'
  | 'В пути'
  | 'Доставлен'
  | 'Отменён';

export interface OrderItem {
  perfumeId: string;
  name: string;
  volumeMl: VolumeMl;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  bonusUsed: number;
  shippingCost: number;
  total: number;
  deliveryMethod: string;
  paymentMethod: string;
  shippingAddress: string;
  recipientName: string;
  recipientPhone: string;
  pendingBonus?: number;
  bonusCredited?: boolean;
  referralPromoCodeUsed?: string;
  referralRewardCredited?: boolean;
}

export interface OlfactoryPreferences {
  favoriteFamilies: OlfactoryFamily[];
  preferredSillage: SillageLevel | 'Любой';
  preferredGender: GenderTarget | 'Все';
}

export type UserRole = 'customer' | 'admin';

export interface ReferralPurchaseRecord {
  id: string;
  orderId: string;
  buyerUserId: string | null;
  buyerName: string;
  buyerEmail: string;
  orderDate: string;
  purchaseAmount: number;
  rewardAmount: number;
  promoCode: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role?: UserRole;
  phone: string;
  birthday: string;
  createdAt: string;
  bonusPoints: number;
  referralPromoCode?: string;
  referralEarnings?: number;
  referralCount?: number;
  referrals?: ReferralPurchaseRecord[];
  wishlist: string[];
  addresses: SavedAddress[];
  orders: Order[];
  preferences: OlfactoryPreferences;
}

export interface CraftFact {
  title: string;
  detail: string;
}

export interface AtelierPillar {
  title: string;
  description: string;
}

export interface SiteContent {
  brandName: string;
  brandTagline: string;
  brands: string[];
  navLabels: {
    collection: string;
    atelier: string;
    wishlist: string;
    account: string;
  };
  hero: {
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    image: string;
    facts: CraftFact[];
  };
  catalog: {
    eyebrow: string;
    title: string;
    sampleNote: string;
  };
  atelier: {
    eyebrow: string;
    title: string;
    description: string;
    image: string;
    pillars: AtelierPillar[];
  };
  footer: {
    description: string;
    boutiques: string[];
    phone: string;
    email: string;
    copyright: string;
    promoHint: string;
  };
  commerce: {
    freeShippingThreshold: number;
    standardShippingCost: number;
    promoCode: string;
    promoDiscountPercent: number;
  };
}

export type AuthMode = 'login' | 'register';

export type ActivePage = 'store' | 'account' | 'admin';
