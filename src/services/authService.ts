import {
  IMG_AMBER_SAFFRON,
  IMG_IVORY_IRIS,
  IMG_OUD_VELVET,
} from '../data/perfumes';
import {
  GiftClaim,
  GiftVialItem,
  OlfactoryPreferences,
  Order,
  OrderStatus,
  SavedAddress,
  UserProfile,
} from '../types';

interface StoredUserRecord {
  profile: UserProfile;
  passwordHash: string;
}

const USERS_KEY = 'rimari_users_v3';
const SESSION_KEY = 'rimari_session_uid_v1';
const GUEST_ORDERS_KEY = 'rimari_guest_orders_v2';

export const DEMO_CREDENTIALS = {
  email: 'elena@rimari.ru',
  password: 'rimari2026',
};

export const ADMIN_CREDENTIALS = {
  email: 'ramilkashka@gmail.com',
  password: 'roma2004',
};

async function hashPassword(password: string): Promise<string> {
  const salted = `rimari-edp-salt::${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(salted);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback deterministic hash for environments without subtle crypto
  let hash = 5381;
  for (let i = 0; i < salted.length; i++) {
    hash = (hash * 33) ^ salted.charCodeAt(i);
  }
  return `fb-${(hash >>> 0).toString(16)}`;
}

function readUsers(): StoredUserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    let needsSave = false;
    const validParsed = (parsed as StoredUserRecord[]).filter((r) => Boolean(r?.profile));
    const normalized: StoredUserRecord[] = [];
    for (const record of validParsed) {
      let nextProfile = record.profile;
      if ((nextProfile.preferences?.preferredSillage as string) === 'Интимный') {
        nextProfile = {
          ...nextProfile,
          preferences: {
            ...nextProfile.preferences,
            preferredSillage: 'Умеренный',
          },
        };
        needsSave = true;
      }
      normalized.push({ ...record, profile: nextProfile });
    }
    if (needsSave) {
      writeUsers(normalized);
    }
    return normalized;
  } catch {
    return [];
  }
}

function writeUsers(records: StoredUserRecord[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(records));
}

let seedPromise: Promise<void> | null = null;

export function ensureDemoUserSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = runEnsureDemoUserSeeded().finally(() => {
    seedPromise = null;
  });
  return seedPromise;
}

async function runEnsureDemoUserSeeded(): Promise<void> {
  const existing = readUsers();
  const nextUsers = [...existing];
  let changed = false;

  const hasDemo = nextUsers.some(
    (u) => u.profile.email.toLowerCase() === DEMO_CREDENTIALS.email
  );
  if (!hasDemo) {
    const passwordHash = await hashPassword(DEMO_CREDENTIALS.password);
    const demoRecord: StoredUserRecord = {
      passwordHash,
      profile: {
        id: 'usr-demo-elena',
        email: DEMO_CREDENTIALS.email,
        name: 'Елена Морозова',
        role: 'customer',
        phone: '+998 90 920-91-92',
        birthday: '1992-05-14',
        createdAt: '12 марта 2026',
        giftClaims: [],
        wishlist: ['velours-doud', 'miele-dor'],
      preferences: {
        favoriteFamilies: ['Восточные', 'Древесные'],
        preferredSillage: 'Насыщенный',
        preferredGender: 'Унисекс',
      },
      addresses: [
        {
          id: 'addr-1',
          label: 'Дом — Центр Ташкента',
          city: 'Ташкент',
          street: 'ул. Амира Темура, д. 48',
          apartment: 'кв. 18',
          postalCode: '100000',
          comment: 'Позвонить курьеру за 30 минут',
          isDefault: true,
        },
        {
          id: 'addr-2',
          label: 'Офис — Мирабад',
          city: 'Ташкент',
          street: 'ул. Нукусская, д. 14',
          apartment: 'офис 405',
          postalCode: '100015',
          isDefault: false,
        },
      ],
      orders: [
        {
          id: 'RM-2041',
          createdAt: '18 октября 2026',
          status: 'Доставлен',
          items: [
            {
              perfumeId: 'velours-doud',
              name: 'Velours d’Oud',
              volumeMl: 50,
              price: 2150000,
              quantity: 1,
              image: IMG_OUD_VELVET,
            },
          ],
          subtotal: 2150000,
          discount: 0,
          shippingCost: 0,
          total: 2150000,
          deliveryMethod: 'Курьером до двери',
          paymentMethod: 'Банковской картой онлайн',
          shippingAddress: 'Ташкент, ул. Амира Темура, д. 48, кв. 18',
          recipientName: 'Елена Морозова',
          recipientPhone: '+998 90 920-91-92',
        },
        {
          id: 'RM-1988',
          createdAt: '4 сентября 2026',
          status: 'Доставлен',
          items: [
            {
              perfumeId: 'lumiere-diris',
              name: 'Lumière d’Iris',
              volumeMl: 30,
              price: 960000,
              quantity: 1,
              image: IMG_IVORY_IRIS,
            },
            {
              perfumeId: 'santal-silencieux',
              name: 'Santal Silencieux',
              volumeMl: 50,
              price: 1690000,
              quantity: 1,
              image: IMG_AMBER_SAFFRON,
            },
          ],
          subtotal: 2650000,
          discount: 265000,
          shippingCost: 0,
          total: 2385000,
          deliveryMethod: 'Доставка по городу Ташкент',
          paymentMethod: 'Банковской картой онлайн',
          shippingAddress: 'Ташкент, ул. Нукусская, д. 14, офис 405',
          recipientName: 'Елена Морозова',
          recipientPhone: '+998 90 920-91-92',
        },
      ],
    },
  };
    nextUsers.push(demoRecord);
    changed = true;
  }

  const adminHash = await hashPassword(ADMIN_CREDENTIALS.password);
  const filteredUsers = nextUsers.filter(
    (u) => u.profile.email.toLowerCase() !== 'admin@rimari.ru'
  );
  if (filteredUsers.length !== nextUsers.length) {
    changed = true;
  }

  const existingTargetAdminIdx = filteredUsers.findIndex(
    (u) => u.profile.email.toLowerCase() === ADMIN_CREDENTIALS.email
  );

  if (existingTargetAdminIdx === -1) {
    const adminRecord: StoredUserRecord = {
      passwordHash: adminHash,
      profile: {
        id: 'usr-admin-rimari',
        email: ADMIN_CREDENTIALS.email,
        name: 'Администратор RIMARI',
        role: 'admin',
        phone: '+998 90 920-91-92',
        birthday: '',
        createdAt: '1 января 2026',
        giftClaims: [],
        wishlist: [],
        addresses: [],
        orders: [],
        preferences: {
          favoriteFamilies: ['Восточные', 'Древесные'],
          preferredSillage: 'Насыщенный',
          preferredGender: 'Унисекс',
        },
      },
    };
    filteredUsers.push(adminRecord);
    changed = true;
  } else {
    const existingRec = filteredUsers[existingTargetAdminIdx];
    if (
      existingRec.profile.role !== 'admin' ||
      existingRec.passwordHash !== adminHash
    ) {
      filteredUsers[existingTargetAdminIdx] = {
        ...existingRec,
        passwordHash: adminHash,
        profile: {
          ...existingRec.profile,
          role: 'admin',
        },
      };
      changed = true;
    }
  }

  if (changed) {
    writeUsers(filteredUsers);
  }
}

export function getCurrentUser(): UserProfile | null {
  const uid = localStorage.getItem(SESSION_KEY);
  if (!uid) return null;
  const users = readUsers();
  const found = users.find((u) => u.profile.id === uid);
  return found ? found.profile : null;
}

export function logoutUser(): void {
  localStorage.removeItem(SESSION_KEY);
}

export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
  guestWishlist?: string[];
}): Promise<{ user?: UserProfile; error?: string }> {
  const emailNormalized = params.email.trim().toLowerCase();
  const nameClean = params.name.trim();

  if (nameClean.length < 2) {
    return { error: 'Укажите ваше имя (не менее 2 символов).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalized)) {
    return { error: 'Введите корректный адрес электронной почты.' };
  }
  if (params.password.length < 6) {
    return { error: 'Пароль должен содержать не менее 6 символов.' };
  }

  const users = readUsers();
  if (users.some((u) => u.profile.email.toLowerCase() === emailNormalized)) {
    return { error: 'Аккаунт с этой почтой уже зарегистрирован. Попробуйте войти.' };
  }

  const passwordHash = await hashPassword(params.password);
  const nowStr = new Date().toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const newProfile: UserProfile = {
    id: `usr-${Date.now().toString(36)}`,
    email: emailNormalized,
    name: nameClean,
    role: 'customer',
    phone: '',
    birthday: '',
    createdAt: nowStr,
    giftClaims: [],
    wishlist: params.guestWishlist ? Array.from(new Set(params.guestWishlist)) : [],
    addresses: [],
    orders: [],
    preferences: {
      favoriteFamilies: [],
      preferredSillage: 'Любой',
      preferredGender: 'Все',
    },
  };

  writeUsers([...users, { profile: newProfile, passwordHash }]);
  localStorage.setItem(SESSION_KEY, newProfile.id);
  return { user: newProfile };
}

export async function loginUser(params: {
  email: string;
  password: string;
}): Promise<{ user?: UserProfile; error?: string }> {
  const emailNormalized = params.email.trim().toLowerCase();
  if (!emailNormalized || !params.password) {
    return { error: 'Заполните электронную почту и пароль.' };
  }

  if (
    emailNormalized === ADMIN_CREDENTIALS.email ||
    emailNormalized === DEMO_CREDENTIALS.email
  ) {
    await ensureDemoUserSeeded();
  }

  const users = readUsers();
  const record = users.find(
    (u) => u.profile.email.toLowerCase() === emailNormalized
  );
  if (!record) {
    return { error: 'Неверная электронная почта или пароль.' };
  }

  const inputHash = await hashPassword(params.password);
  if (record.passwordHash !== inputHash) {
    return { error: 'Неверная электронная почта или пароль.' };
  }

  localStorage.setItem(SESSION_KEY, record.profile.id);
  return { user: record.profile };
}

export function updateUserProfile(
  userId: string,
  updater: (profile: UserProfile) => UserProfile
): UserProfile | null {
  const users = readUsers();
  const idx = users.findIndex((u) => u.profile.id === userId);
  if (idx === -1) return null;

  const updated = updater(users[idx].profile);
  users[idx] = { ...users[idx], profile: updated };
  writeUsers(users);
  return updated;
}

export async function changeUserPassword(params: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (params.newPassword.length < 6) {
    return { ok: false, error: 'Новый пароль должен содержать минимум 6 символов.' };
  }

  const users = readUsers();
  const idx = users.findIndex((u) => u.profile.id === params.userId);
  if (idx === -1) {
    return { ok: false, error: 'Пользователь не найден.' };
  }

  const currentHash = await hashPassword(params.currentPassword);
  if (users[idx].passwordHash !== currentHash) {
    return { ok: false, error: 'Текущий пароль указан неверно.' };
  }

  const nextHash = await hashPassword(params.newPassword);
  users[idx] = { ...users[idx], passwordHash: nextHash };
  writeUsers(users);
  return { ok: true };
}

export interface FlaconProgress {
  totalBottles: number;
  filledFlacons: number;
  remainingToGift: number;
  totalGiftsEarned: number;
  totalGiftMl: number;
  claimedGiftsCount: number;
  unclaimedGiftsCount: number;
}

export function countPurchasedBottles(orders: Order[]): number {
  return orders
    .filter((o) => o.status !== 'Отменён')
    .reduce(
      (sum, o) => sum + o.items.reduce((itemSum, i) => itemSum + i.quantity, 0),
      0
    );
}

export function getFlaconProgress(
  totalBottles: number,
  orders: Order[] = [],
  giftClaims: GiftClaim[] = []
): FlaconProgress {
  const safeTotal = Math.max(0, Math.floor(totalBottles));
  const totalGiftsEarned = Math.floor(safeTotal / 6);
  const remainder = safeTotal % 6;
  const filledFlacons = safeTotal === 0 ? 0 : remainder === 0 ? 6 : remainder;
  const remainingToGift = safeTotal === 0 ? 6 : remainder === 0 ? 0 : 6 - remainder;

  const claimedInOrders = orders
    .filter((o) => o.status !== 'Отменён' && (o.giftVialsChosen?.length || 0) >= 2)
    .reduce((sum, o) => sum + Math.floor((o.giftVialsChosen?.length || 0) / 2), 0);
  const claimedGiftsCount = claimedInOrders + giftClaims.length;
  const unclaimedGiftsCount = Math.max(0, totalGiftsEarned - claimedGiftsCount);

  return {
    totalBottles: safeTotal,
    filledFlacons,
    remainingToGift,
    totalGiftsEarned,
    totalGiftMl: totalGiftsEarned * 20,
    claimedGiftsCount,
    unclaimedGiftsCount,
  };
}

export function addOrderToUser(
  userId: string,
  order: Order
): UserProfile | null {
  return updateUserProfile(userId, (profile) => ({
    ...profile,
    orders: [order, ...profile.orders],
  }));
}

export function claimGiftForUser(
  userId: string,
  vials: [GiftVialItem, GiftVialItem]
): UserProfile | null {
  const nowStr = new Date().toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const newClaim: GiftClaim = {
    id: `gift-${Date.now().toString(36)}`,
    createdAt: nowStr,
    vials,
    status: 'Ожидает отправки',
  };
  return updateUserProfile(userId, (profile) => ({
    ...profile,
    giftClaims: [newClaim, ...(profile.giftClaims || [])],
  }));
}

export function toggleGiftClaimStatusAdmin(
  userId: string,
  claimId: string
): void {
  updateUserProfile(userId, (profile) => ({
    ...profile,
    giftClaims: (profile.giftClaims || []).map((c) =>
      c.id === claimId
        ? {
            ...c,
            status: c.status === 'Выдан' ? 'Ожидает отправки' : 'Выдан',
          }
        : c
    ),
  }));
}

export function saveUserAddress(
  userId: string,
  address: Omit<SavedAddress, 'id'>
): UserProfile | null {
  return updateUserProfile(userId, (profile) => {
    const newId = `addr-${Date.now().toString(36)}`;
    const shouldBeDefault = address.isDefault || profile.addresses.length === 0;
    const updatedExisting = profile.addresses.map((a) =>
      shouldBeDefault ? { ...a, isDefault: false } : a
    );
    return {
      ...profile,
      addresses: [
        ...updatedExisting,
        { ...address, id: newId, isDefault: shouldBeDefault },
      ],
    };
  });
}

export function deleteUserAddress(
  userId: string,
  addressId: string
): UserProfile | null {
  return updateUserProfile(userId, (profile) => {
    const filtered = profile.addresses.filter((a) => a.id !== addressId);
    if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
      filtered[0] = { ...filtered[0], isDefault: true };
    }
    return { ...profile, addresses: filtered };
  });
}

export function setDefaultUserAddress(
  userId: string,
  addressId: string
): UserProfile | null {
  return updateUserProfile(userId, (profile) => ({
    ...profile,
    addresses: profile.addresses.map((a) => ({
      ...a,
      isDefault: a.id === addressId,
    })),
  }));
}

export function updateUserPreferences(
  userId: string,
  preferences: OlfactoryPreferences
): UserProfile | null {
  return updateUserProfile(userId, (profile) => ({
    ...profile,
    preferences,
  }));
}

export function addGuestOrder(order: Order): void {
  try {
    const raw = localStorage.getItem(GUEST_ORDERS_KEY);
    const list: Order[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify([order, ...list]));
  } catch {
    // ignore storage errors
  }
}

export interface AdminOrderRow {
  order: Order;
  customerEmail: string;
  userId: string | null;
}

export function getAllOrdersForAdmin(): AdminOrderRow[] {
  const rows: AdminOrderRow[] = [];
  const users = readUsers();
  users.forEach((u) => {
    u.profile.orders.forEach((order) => {
      rows.push({
        order,
        customerEmail: u.profile.email,
        userId: u.profile.id,
      });
    });
  });

  try {
    const raw = localStorage.getItem(GUEST_ORDERS_KEY);
    const guestList: Order[] = raw ? JSON.parse(raw) : [];
    guestList.forEach((order) => {
      rows.push({
        order,
        customerEmail: 'Гостевой заказ',
        userId: null,
      });
    });
  } catch {
    // ignore
  }

  return rows;
}

export function updateOrderStatusAdmin(
  orderId: string,
  status: OrderStatus
): void {
  const users = readUsers();
  let updatedUsers = false;

  for (let uIdx = 0; uIdx < users.length; uIdx++) {
    const buyerRecord = users[uIdx];
    const orderIdx = buyerRecord.profile.orders.findIndex((o) => o.id === orderId);
    if (orderIdx === -1) continue;

    const existingOrder = buyerRecord.profile.orders[orderIdx];
    const nextOrder: Order = { ...existingOrder, status };
    const nextOrders = [...buyerRecord.profile.orders];
    nextOrders[orderIdx] = nextOrder;
    users[uIdx] = {
      ...buyerRecord,
      profile: {
        ...buyerRecord.profile,
        orders: nextOrders,
      },
    };
    updatedUsers = true;
    break;
  }

  try {
    const raw = localStorage.getItem(GUEST_ORDERS_KEY);
    if (raw) {
      const guestList: Order[] = JSON.parse(raw);
      let updatedGuests = false;
      const nextGuests = guestList.map((o) => {
        if (o.id !== orderId) return o;
        updatedGuests = true;
        return { ...o, status };
      });
      if (updatedGuests) {
        localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(nextGuests));
      }
    }
  } catch {
    // ignore
  }

  if (updatedUsers) {
    writeUsers(users);
  }
}

export function getAllRegisteredUsersForAdmin(): UserProfile[] {
  return readUsers()
    .filter((u) => u.profile.role !== 'admin')
    .map((u) => u.profile)
    .reverse();
}
