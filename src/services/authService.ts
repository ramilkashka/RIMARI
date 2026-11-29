import {
  IMG_AMBER_SAFFRON,
  IMG_IVORY_IRIS,
  IMG_OUD_VELVET,
} from '../data/perfumes';
import {
  OlfactoryPreferences,
  Order,
  OrderStatus,
  ReferralPurchaseRecord,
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

const PROMO_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function createCandidatePromoCode(): string {
  let suffix = '';
  for (let i = 0; i < 5; i++) {
    suffix += PROMO_ALPHABET[Math.floor(Math.random() * PROMO_ALPHABET.length)];
  }
  return `RIMARI-${suffix}`;
}

function generateUniquePromoCode(existingUsers: StoredUserRecord[]): string {
  const taken = new Set(
    existingUsers
      .map((u) => (u.profile.referralPromoCode || '').trim().toUpperCase())
      .filter(Boolean)
  );
  taken.add('RIMARI10');
  for (let attempt = 0; attempt < 100; attempt++) {
    const candidate = createCandidatePromoCode();
    if (!taken.has(candidate)) return candidate;
  }
  return `RIMARI-${Date.now().toString(36).slice(-5).toUpperCase()}`;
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
      if (!nextProfile.referralPromoCode) {
        nextProfile = {
          ...nextProfile,
          referralPromoCode: generateUniquePromoCode([...validParsed, ...normalized]),
          referralEarnings: nextProfile.referralEarnings ?? 0,
          referralCount: nextProfile.referralCount ?? 0,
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
        bonusPoints: 150000,
        referralPromoCode: generateUniquePromoCode(nextUsers),
        referralEarnings: 0,
        referralCount: 0,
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
          bonusUsed: 0,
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
          bonusUsed: 0,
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
        bonusPoints: 0,
        referralPromoCode: generateUniquePromoCode(filteredUsers),
        referralEarnings: 0,
        referralCount: 0,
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
    const ensuredPromo =
      existingRec.profile.referralPromoCode ||
      generateUniquePromoCode(filteredUsers);
    if (
      existingRec.profile.role !== 'admin' ||
      existingRec.passwordHash !== adminHash ||
      !existingRec.profile.referralPromoCode
    ) {
      filteredUsers[existingTargetAdminIdx] = {
        ...existingRec,
        passwordHash: adminHash,
        profile: {
          ...existingRec.profile,
          role: 'admin',
          referralPromoCode: ensuredPromo,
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
    bonusPoints: 50000, // Приветственные бонусы
    referralPromoCode: generateUniquePromoCode(users),
    referralEarnings: 0,
    referralCount: 0,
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

export function addOrderToUser(
  userId: string,
  order: Order,
  bonusUsed: number,
  bonusEarned: number
): UserProfile | null {
  const orderWithPending: Order = {
    ...order,
    pendingBonus: bonusEarned,
    bonusCredited: false,
    referralRewardCredited: false,
  };
  return updateUserProfile(userId, (profile) => ({
    ...profile,
    bonusPoints: Math.max(0, profile.bonusPoints - bonusUsed),
    orders: [orderWithPending, ...profile.orders],
  }));
}

export function findUserByReferralPromoCode(code: string): UserProfile | null {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const users = readUsers();
  const match = users.find(
    (u) => (u.profile.referralPromoCode || '').trim().toUpperCase() === normalized
  );
  return match ? match.profile : null;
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

function applyReferralRewardOnDelivery(
  users: StoredUserRecord[],
  order: Order,
  buyer: { id: string | null; name: string; email: string }
): boolean {
  const code = (order.referralPromoCodeUsed || '').trim().toUpperCase();
  if (!code || order.referralRewardCredited) return false;

  const ownerIdx = users.findIndex(
    (u) => (u.profile.referralPromoCode || '').trim().toUpperCase() === code
  );
  if (ownerIdx === -1) return false;

  const owner = users[ownerIdx].profile;
  if (buyer.id && owner.id === buyer.id) return false;

  const purchaseAmount = Math.max(
    0,
    order.subtotal - order.discount - order.bonusUsed
  );
  const reward = Math.round(purchaseAmount * 0.1);
  if (reward <= 0) return false;

  const newReferralRecord: ReferralPurchaseRecord = {
    id: `ref-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    orderId: order.id,
    buyerUserId: buyer.id,
    buyerName: buyer.name,
    buyerEmail: buyer.email,
    orderDate: order.createdAt,
    purchaseAmount,
    rewardAmount: reward,
    promoCode: code,
  };

  users[ownerIdx] = {
    ...users[ownerIdx],
    profile: {
      ...owner,
      bonusPoints: (owner.bonusPoints || 0) + reward,
      referralEarnings: (owner.referralEarnings || 0) + reward,
      referralCount: (owner.referralCount || 0) + 1,
      referrals: [newReferralRecord, ...(owner.referrals || [])],
    },
  };
  return true;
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
    let nextOrder: Order = { ...existingOrder, status };
    let nextBonusPoints = buyerRecord.profile.bonusPoints;

    if (status === 'Доставлен') {
      if (!existingOrder.bonusCredited && (existingOrder.pendingBonus || 0) > 0) {
        nextBonusPoints += existingOrder.pendingBonus || 0;
        nextOrder = { ...nextOrder, bonusCredited: true };
      }
      const referralApplied = applyReferralRewardOnDelivery(users, nextOrder, {
        id: buyerRecord.profile.id,
        name: buyerRecord.profile.name || existingOrder.recipientName,
        email: buyerRecord.profile.email,
      });
      if (referralApplied) {
        nextOrder = { ...nextOrder, referralRewardCredited: true };
      }
    }

    const nextOrders = [...buyerRecord.profile.orders];
    nextOrders[orderIdx] = nextOrder;
    users[uIdx] = {
      ...buyerRecord,
      profile: {
        ...buyerRecord.profile,
        bonusPoints: nextBonusPoints,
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
        let nextOrder: Order = { ...o, status };
        if (status === 'Доставлен') {
          const referralApplied = applyReferralRewardOnDelivery(users, nextOrder, {
            id: null,
            name: o.recipientName || 'Гость',
            email: 'Гостевой заказ',
          });
          if (referralApplied) {
            updatedUsers = true;
            nextOrder = { ...nextOrder, referralRewardCredited: true };
          }
        }
        return nextOrder;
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
