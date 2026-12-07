import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Gift,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  formatPriceRub,
  GENDER_OPTIONS,
  getMinPerfumePrice,
  OLFACTORY_FAMILIES,
  SILLAGE_OPTIONS,
} from '../data/perfumes';
import {
  changeUserPassword,
  claimGiftForUser,
  countPurchasedBottles,
  deleteUserAddress,
  getFlaconProgress,
  saveUserAddress,
  setDefaultUserAddress,
  updateUserPreferences,
  updateUserProfile,
} from '../services/authService';
import {
  GenderTarget,
  OlfactoryFamily,
  Order,
  Perfume,
  SillageLevel,
  UserProfile,
  VolumeMl,
} from '../types';
import { FlaconRow } from './FlaconRow';
import { GiftPickerModal } from './GiftPickerModal';
import { SafeImage } from './SafeImage';

export type AccountTab = 'profile' | 'orders' | 'wishlist' | 'addresses';

interface AccountViewProps {
  user: UserProfile;
  activeTab: AccountTab;
  perfumes: Perfume[];
  onChangeTab: (tab: AccountTab) => void;
  onUserUpdated: (user: UserProfile) => void;
  onLogout: () => void;
  onBackToStore: () => void;
  onOpenAdmin?: () => void;
  onApplyPreferencesToCatalog: (
    families: OlfactoryFamily[],
    sillage: SillageLevel | 'Любой',
    gender: GenderTarget | 'Все'
  ) => void;
  onSelectPerfume: (perfume: Perfume) => void;
  onAddToCart: (perfumeId: string, volumeMl: VolumeMl) => void;
  onToggleWishlist: (perfumeId: string) => void;
  onReorder: (order: Order) => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  activeTab,
  perfumes,
  onChangeTab,
  onUserUpdated,
  onLogout,
  onBackToStore,
  onOpenAdmin,
  onApplyPreferencesToCatalog,
  onSelectPerfume,
  onAddToCart,
  onToggleWishlist,
  onReorder,
}) => {
  // Profile edit state
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [birthday, setBirthday] = useState(user.birthday);
  const [profileSaved, setProfileSaved] = useState(false);

  // Preferences state
  const [favFamilies, setFavFamilies] = useState<OlfactoryFamily[]>(
    user.preferences.favoriteFamilies
  );
  const [prefSillage, setPrefSillage] = useState<SillageLevel | 'Любой'>(
    user.preferences.preferredSillage
  );
  const [prefGender, setPrefGender] = useState<GenderTarget | 'Все'>(
    user.preferences.preferredGender
  );
  const [prefsSaved, setPrefsSaved] = useState(false);

  // Password change state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState(false);

  // New Address form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrCity, setAddrCity] = useState('Ташкент');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrApartment, setAddrApartment] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrComment, setAddrComment] = useState('');
  const [addrDefault, setAddrDefault] = useState(true);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [giftPickerOpen, setGiftPickerOpen] = useState(false);

  useEffect(() => {
    setName(user.name);
    setPhone(user.phone);
    setBirthday(user.birthday);
    setFavFamilies(user.preferences.favoriteFamilies);
    setPrefSillage(user.preferences.preferredSillage);
    setPrefGender(user.preferences.preferredGender);
  }, [user.id]);

  const wishlistPerfumes = perfumes.filter((p) => user.wishlist.includes(p.id));
  const flaconProgress = getFlaconProgress(
    countPurchasedBottles(user.orders),
    user.orders,
    user.giftClaims || []
  );
  const formatVialWord = (n: number) => {
    if (n === 1) return 'колба';
    if (n >= 2 && n <= 4) return 'колбы';
    return 'колб';
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = updateUserProfile(user.id, (prev) => ({
      ...prev,
      name: name.trim() || prev.name,
      phone: phone.trim(),
      birthday,
    }));
    if (updated) {
      onUserUpdated(updated);
      setProfileSaved(true);
      window.setTimeout(() => setProfileSaved(false), 2200);
    }
  };

  const handleSavePreferences = () => {
    const updated = updateUserPreferences(user.id, {
      favoriteFamilies: favFamilies,
      preferredSillage: prefSillage,
      preferredGender: prefGender,
    });
    if (updated) {
      onUserUpdated(updated);
      setPrefsSaved(true);
      window.setTimeout(() => setPrefsSaved(false), 2200);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess(false);
    if (newPass !== confirmPass) {
      setPassError('Новые пароли не совпадают.');
      return;
    }
    const res = await changeUserPassword({
      userId: user.id,
      currentPassword: currPass,
      newPassword: newPass,
    });
    if (!res.ok) {
      setPassError(res.error || 'Не удалось обновить пароль.');
    } else {
      setCurrPass('');
      setNewPass('');
      setConfirmPass('');
      setPassSuccess(true);
      window.setTimeout(() => setPassSuccess(false), 2500);
    }
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrCity.trim() || !addrStreet.trim()) return;
    const updated = saveUserAddress(user.id, {
      label: addrLabel.trim() || `${addrCity.trim()}, ${addrStreet.trim()}`,
      city: addrCity.trim(),
      street: addrStreet.trim(),
      apartment: addrApartment.trim(),
      postalCode: addrPostal.trim(),
      comment: addrComment.trim() || undefined,
      isDefault: addrDefault,
    });
    if (updated) {
      onUserUpdated(updated);
      setShowAddressForm(false);
      setAddrLabel('');
      setAddrStreet('');
      setAddrApartment('');
      setAddrPostal('');
      setAddrComment('');
    }
  };

  const handleDeleteAddress = (id: string) => {
    const updated = deleteUserAddress(user.id, id);
    if (updated) onUserUpdated(updated);
  };

  const handleSetDefaultAddress = (id: string) => {
    const updated = setDefaultUserAddress(user.id, id);
    if (updated) onUserUpdated(updated);
  };

  const toggleFamilyPref = (family: OlfactoryFamily) => {
    setFavFamilies((prev) =>
      prev.includes(family)
        ? prev.filter((f) => f !== family)
        : [...prev, family]
    );
  };

  const navItems: {
    id: AccountTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: 'profile',
      label: 'Профиль и вкусы',
      icon: <User className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'orders',
      label: 'Мои заказы',
      icon: <Package className="w-4 h-4 shrink-0" aria-hidden="true" />,
      count: user.orders.length,
    },
    {
      id: 'wishlist',
      label: 'Избранное',
      icon: <Heart className="w-4 h-4 shrink-0" aria-hidden="true" />,
      count: wishlistPerfumes.length,
    },
    {
      id: 'addresses',
      label: 'Адреса доставки',
      icon: <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />,
      count: user.addresses.length,
    },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F6F2EA] py-7 sm:py-10 lg:py-14">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        {/* Top Breadcrumb + Account Summary Banner */}
        <div className="mb-6 sm:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 sm:pb-8 border-b border-[#E2D9C8]">
          <div>
            <div className="flex flex-wrap items-center gap-4 mb-3 sm:mb-4">
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex items-center gap-2 text-[13px] font-medium text-[#7B5640] hover:text-[#2D1A10] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Вернуться к коллекции</span>
              </button>
              {user.role === 'admin' && onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[12px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                >
                  <span>Открыть админ-панель</span>
                </button>
              )}
            </div>
            <h1 className="font-serif text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.1] font-medium text-[#2D1A10]">
              Личный кабинет
            </h1>
            <p className="mt-1.5 text-[13px] sm:text-[14px] text-[#6D5445] break-words">
              {user.name} · {user.email} · в клубе с {user.createdAt}
            </p>
          </div>

          {/* Loyalty 6-Flacon Strip */}
          <div className="bg-[#3B2113] text-[#EAE7D1] rounded-xl px-4 py-4 sm:px-6 sm:py-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
              <div>
                <div className="text-[11px] sm:text-[12px] text-[#CBBFA8]">Клуб RIMARI</div>
                <div className="font-serif text-[18px] sm:text-[20px] font-medium text-[#FAF8F3]">
                  Коллекция 6 колб
                </div>
                <p className="mt-1 text-[12px] text-[#DFD5BE] tabular-nums">
                  {flaconProgress.unclaimedGiftsCount > 0
                    ? 'Все 6 колб закрашены — выберите 2 аромата по 10 мл!'
                    : flaconProgress.filledFlacons === 6
                      ? 'Все 6 колб заполнены — подарок 20 мл оформлен'
                      : `Ещё ${flaconProgress.remainingToGift} ${formatVialWord(flaconProgress.remainingToGift)} до подарка 20 мл`}
                </p>
              </div>
              <div className="sm:pl-5 sm:border-l sm:border-[#593724] shrink-0">
                <FlaconRow
                  filledCount={flaconProgress.filledFlacons}
                  variant="dark"
                  size="md"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[#593724] flex flex-wrap items-center justify-between gap-3">
              <span className="text-[12px] text-[#CBBFA8] tabular-nums">
                {flaconProgress.totalGiftsEarned > 0
                  ? `Подарков по 20 мл: ${flaconProgress.totalGiftsEarned} · Флаконов куплено: ${flaconProgress.totalBottles}`
                  : 'В подарок 20 мл духов (2 колбы по 10 мл на выбор)'}
              </span>
              <div className="flex items-center gap-2 ml-auto">
                {flaconProgress.unclaimedGiftsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setGiftPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-semibold bg-[#D9B166] text-[#2D1A10] hover:bg-[#E7C37E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Выбрать подарок (20 мл)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(true)}
                  className="px-3.5 py-1.5 text-[12px] font-medium bg-[#EAE7D1] text-[#2D1A10] hover:bg-[#FAF8F3] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Подробнее
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Navigation Rail */}
          <aside className="lg:col-span-3 bg-[#EFE9DC]/70 border border-[#E2D9C8] rounded-xl p-4 space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-[14px] font-medium rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3B2113] text-[#FAF8F3]'
                      : 'text-[#4E382B] hover:bg-[#E6DEC9] hover:text-[#2D1A10]'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`text-[12px] tabular-nums ${
                        active ? 'text-[#DFD5BE]' : 'text-[#876E5D]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-[#E0D6C3]">
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-[#7F2E28] hover:bg-[#F4E6E2] rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Выйти из аккаунта</span>
              </button>
            </div>
          </aside>

          {/* Right Content Panel */}
          <div className="lg:col-span-9 space-y-8">
            {/* TAB 1: PROFILE & PREFERENCES */}
            {activeTab === 'profile' && (
              <>
                <section className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 sm:p-8">
                  <h2 className="font-serif text-[26px] font-medium text-[#2D1A10] mb-1">
                    Личные данные
                  </h2>
                  <p className="text-[13px] text-[#7A6050] mb-6">
                    Эти данные автоматически подставляются при оформлении заказа.
                  </p>

                  <form onSubmit={handleSaveProfile} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="prof-name"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                        >
                          Имя и фамилия
                        </label>
                        <input
                          id="prof-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md text-[#2D1A10] focus:border-[#3B2113] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="prof-email"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                        >
                          Электронная почта
                        </label>
                        <input
                          id="prof-email"
                          type="email"
                          disabled
                          value={user.email}
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#EFE9DC] border border-[#E2D9C8] rounded-md text-[#7B6252] cursor-not-allowed"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="prof-phone"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                        >
                          Номер телефона
                        </label>
                        <input
                          id="prof-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+998 90 920-91-92"
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md text-[#2D1A10] placeholder:text-[#9C8473] focus:border-[#3B2113] focus:outline-none tabular-nums"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="prof-birthday"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                        >
                          Дата рождения
                        </label>
                        <input
                          id="prof-birthday"
                          type="date"
                          value={birthday}
                          onChange={(e) => setBirthday(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md text-[#2D1A10] focus:border-[#3B2113] focus:outline-none tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 pt-2">
                      <button
                        type="submit"
                        className="px-5 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                      >
                        Сохранить изменения
                      </button>
                      {profileSaved && (
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3B2113]">
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Данные обновлены</span>
                        </span>
                      )}
                    </div>
                  </form>
                </section>

                {/* Olfactory Preferences Card */}
                <section className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <h2 className="font-serif text-[26px] font-medium text-[#2D1A10] mb-1">
                        Ольфакторный профиль
                      </h2>
                      <p className="text-[13px] text-[#7A6050]">
                        Отметьте любимые направления — мы применим их к фильтру каталога в один клик.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyPreferencesToCatalog(favFamilies, prefSillage, prefGender)
                      }
                      className="px-4 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Подобрать ароматы в каталоге
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <span className="block text-[12px] font-semibold text-[#3B2113] mb-2.5">
                        Любимые семейства
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {OLFACTORY_FAMILIES.map((fam) => {
                          const active = favFamilies.includes(fam);
                          return (
                            <button
                              key={fam}
                              type="button"
                              onClick={() => toggleFamilyPref(fam)}
                              className={`px-3.5 py-2 text-[13px] rounded-md border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                                  : 'bg-[#F6F2EA] text-[#4E382B] border-[#DDD3C0] hover:border-[#8C6D58]'
                              }`}
                            >
                              {fam}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <span className="block text-[12px] font-semibold text-[#3B2113] mb-2.5">
                          Предпочтительный шлейф
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(['Любой', ...SILLAGE_OPTIONS] as const).map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setPrefSillage(s)}
                              className={`px-3 py-1.5 text-[13px] rounded-md border transition-colors cursor-pointer ${
                                prefSillage === s
                                  ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                                  : 'bg-[#F6F2EA] text-[#4E382B] border-[#DDD3C0] hover:border-[#8C6D58]'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[12px] font-semibold text-[#3B2113] mb-2.5">
                          Направление
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {GENDER_OPTIONS.map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setPrefGender(g)}
                              className={`px-3 py-1.5 text-[13px] rounded-md border transition-colors cursor-pointer ${
                                prefGender === g
                                  ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                                  : 'bg-[#F6F2EA] text-[#4E382B] border-[#DDD3C0] hover:border-[#8C6D58]'
                              }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pt-2">
                      <button
                        type="button"
                        onClick={handleSavePreferences}
                        className="px-5 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                      >
                        Сохранить предпочтения
                      </button>
                      {prefsSaved && (
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3B2113]">
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Профиль сохранён</span>
                        </span>
                      )}
                    </div>
                  </div>
                </section>

                {/* Change Password */}
                <section className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 sm:p-8">
                  <div className="flex items-center gap-2.5 mb-1">
                    <ShieldCheck className="w-5 h-5 text-[#3B2113]" aria-hidden="true" />
                    <h2 className="font-serif text-[26px] font-medium text-[#2D1A10]">
                      Безопасность и пароль
                    </h2>
                  </div>
                  <p className="text-[13px] text-[#7A6050] mb-6">
                    Измените пароль для входа в ваш аккаунт.
                  </p>

                  {passError && (
                    <div
                      role="alert"
                      className="mb-4 flex items-start gap-2 p-3 bg-[#F9ECEA] border border-[#DFB9B4] rounded-md text-[13px] text-[#7F2320]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{passError}</span>
                    </div>
                  )}

                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="curr-pass"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                        >
                          Текущий пароль
                        </label>
                        <input
                          id="curr-pass"
                          type="password"
                          required
                          value={currPass}
                          onChange={(e) => setCurrPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md text-[#2D1A10] focus:border-[#3B2113] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="new-pass"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                        >
                          Новый пароль
                        </label>
                        <input
                          id="new-pass"
                          type="password"
                          required
                          minLength={6}
                          value={newPass}
                          onChange={(e) => setNewPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md text-[#2D1A10] focus:border-[#3B2113] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="confirm-new-pass"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                        >
                          Подтвердите новый
                        </label>
                        <input
                          id="confirm-new-pass"
                          type="password"
                          required
                          minLength={6}
                          value={confirmPass}
                          onChange={(e) => setConfirmPass(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md text-[#2D1A10] focus:border-[#3B2113] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pt-1">
                      <button
                        type="submit"
                        className="px-5 py-2.5 text-[14px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors cursor-pointer"
                      >
                        Обновить пароль
                      </button>
                      {passSuccess && (
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3B2113]">
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Пароль успешно изменён</span>
                        </span>
                      )}
                    </div>
                  </form>
                </section>
              </>
            )}

            {/* TAB 2: ORDERS */}
            {activeTab === 'orders' && (
              <section className="space-y-5">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-serif text-[28px] font-medium text-[#2D1A10]">
                    История заказов
                  </h2>
                  <span className="text-[13px] text-[#7A6050] tabular-nums">
                    Всего заказов: {user.orders.length}
                  </span>
                </div>

                {user.orders.length === 0 ? (
                  <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-10 text-center">
                    <h3 className="font-serif text-[24px] font-medium text-[#2D1A10] mb-2">
                      У вас пока нет оформленных заказов
                    </h3>
                    <p className="text-[14px] text-[#6D5445] mb-6">
                      Выберите свой первый аромат в коллекции — к заказу мы приложим два пробника.
                    </p>
                    <button
                      type="button"
                      onClick={onBackToStore}
                      className="px-5 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                    >
                      Перейти в каталог
                    </button>
                  </div>
                ) : (
                  user.orders.map((order) => (
                    <article
                      key={order.id}
                      className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl overflow-hidden"
                    >
                      <div className="px-6 py-4 bg-[#EFE9DC]/70 border-b border-[#E2D9C8] flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
                          <span className="font-semibold text-[#2D1A10] tabular-nums">
                            Заказ #{order.id}
                          </span>
                          <span className="text-[#8A705F]" aria-hidden="true">·</span>
                          <span className="text-[#6D5445]">{order.createdAt}</span>
                          <span className="text-[#8A705F]" aria-hidden="true">·</span>
                          <span
                            className={`font-medium ${
                              order.status === 'Отменён'
                                ? 'text-[#8A2E25]'
                                : 'text-[#3B2113]'
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <div className="text-[16px] font-semibold text-[#2D1A10] tabular-nums">
                          {formatPriceRub(order.total)}
                        </div>
                      </div>

                      <div className="p-6 space-y-5">
                        <div className="divide-y divide-[#EFE9DC]">
                          {order.items.map((item, idx) => (
                            <div
                              key={`${order.id}-${item.perfumeId}-${item.volumeMl}-${idx}`}
                              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-4">
                                <div className="w-16 h-12 rounded overflow-hidden bg-[#EDE6D8] shrink-0">
                                  <SafeImage
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div>
                                  <div className="font-serif text-[19px] font-medium text-[#2D1A10]">
                                    {item.name}
                                  </div>
                                  <div className="text-[12px] text-[#7A6050] tabular-nums">
                                    {item.volumeMl} мл · {item.quantity} шт.
                                  </div>
                                </div>
                              </div>
                              <div className="text-[14px] font-medium text-[#2D1A10] tabular-nums">
                                {formatPriceRub(item.price * item.quantity)}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-[#EAE2D2] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] text-[#6D5445]">
                          <div className="space-y-0.5">
                            <div>
                              {order.deliveryMethod} · {order.shippingAddress}
                            </div>
                            <div>Оплата: {order.paymentMethod}</div>
                            {(order.giftMlEarned || 0) > 0 && (
                              <div className="font-medium text-[#3B2113] tabular-nums">
                                Подарок по акции 6 колб: +{order.giftMlEarned} мл духов
                                {order.giftVialsChosen && order.giftVialsChosen.length > 0 && (
                                  <span className="font-normal text-[#5D4435]">
                                    {' '}
                                    ({order.giftVialsChosen
                                      .map((v) => `${v.name} 10 мл`)
                                      .join(' + ')})
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onReorder(order)}
                            className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Повторить заказ</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </section>
            )}

            {/* TAB 3: WISHLIST */}
            {activeTab === 'wishlist' && (
              <section className="space-y-5">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-serif text-[28px] font-medium text-[#2D1A10]">
                    Избранные ароматы
                  </h2>
                  <span className="text-[13px] text-[#7A6050] tabular-nums">
                    {wishlistPerfumes.length} шт.
                  </span>
                </div>

                {wishlistPerfumes.length === 0 ? (
                  <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-10 text-center">
                    <h3 className="font-serif text-[24px] font-medium text-[#2D1A10] mb-2">
                      Список избранного пуст
                    </h3>
                    <p className="text-[14px] text-[#6D5445] mb-6">
                      Нажмите на иконку сердца в каталоге, чтобы сохранить понравившиеся ароматы.
                    </p>
                    <button
                      type="button"
                      onClick={onBackToStore}
                      className="px-5 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                    >
                      Выбрать ароматы
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
                    {wishlistPerfumes.map((perfume) => {
                      const availableVol = perfume.inStock
                        ? perfume.volumes.find((v) => v.ml === 50 && v.inStock) ||
                          perfume.volumes.find((v) => v.inStock) ||
                          null
                        : null;
                      return (
                        <article
                          key={perfume.id}
                          className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-lg sm:rounded-xl overflow-hidden flex flex-col"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectPerfume(perfume)}
                            className="aspect-[4/3] bg-[#EDE6D8] overflow-hidden cursor-pointer block"
                          >
                            <SafeImage
                              src={perfume.image}
                              alt={perfume.name}
                              className="w-full h-full object-cover"
                            />
                          </button>
                          <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="text-[10px] sm:text-[12px] text-[#7D6352] mb-1 truncate">
                                {perfume.family}
                                <span className="hidden sm:inline"> · {perfume.concentration}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => onSelectPerfume(perfume)}
                                className="text-left cursor-pointer w-full"
                              >
                                <h3 className="font-serif text-[17px] sm:text-[22px] font-semibold text-[#2D1A10] truncate">
                                  {perfume.name}
                                </h3>
                              </button>
                              <div className="mt-1 text-[13px] sm:text-[15px] font-semibold text-[#2D1A10] tabular-nums">
                                {availableVol
                                  ? `от ${formatPriceRub(getMinPerfumePrice(perfume))}`
                                  : 'Нет в наличии'}
                              </div>
                            </div>

                            <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-[#EAE2D2] flex items-center justify-between gap-1.5 sm:gap-2">
                              <button
                                type="button"
                                disabled={!availableVol}
                                onClick={() => availableVol && onAddToCart(perfume.id, availableVol.ml)}
                                className="flex-1 inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 text-[11px] sm:text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] disabled:bg-[#E4DAC7] disabled:text-[#8A7768] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <ShoppingBag className="w-3.5 h-3.5 shrink-0 hidden sm:inline" aria-hidden="true" />
                                <span>{availableVol ? 'В корзину' : 'Ожидается'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleWishlist(perfume.id)}
                                aria-label={`Удалить ${perfume.name} из избранного`}
                                className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-md border border-[#DDD3C0] flex items-center justify-center text-[#7F2E28] hover:bg-[#F4E6E2] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* TAB 4: ADDRESSES */}
            {activeTab === 'addresses' && (
              <section className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-serif text-[28px] font-medium text-[#2D1A10]">
                    Адреса доставки
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{showAddressForm ? 'Отмена' : 'Добавить адрес'}</span>
                  </button>
                </div>

                {showAddressForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="bg-[#FAF8F3] border border-[#D8CEB8] rounded-xl p-6 space-y-4"
                  >
                    <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                      Новый адрес
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="addr-label"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1"
                        >
                          Название (например: Дом, Офис)
                        </label>
                        <input
                          id="addr-label"
                          type="text"
                          value={addrLabel}
                          onChange={(e) => setAddrLabel(e.target.value)}
                          placeholder="Дом"
                          className="w-full px-3 py-2 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="addr-city"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1"
                        >
                          Город
                        </label>
                        <input
                          id="addr-city"
                          type="text"
                          required
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          className="w-full px-3 py-2 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="addr-street"
                          className="block text-[12px] font-semibold text-[#3B2113] mb-1"
                        >
                          Улица и дом
                        </label>
                        <input
                          id="addr-street"
                          type="text"
                          required
                          value={addrStreet}
                          onChange={(e) => setAddrStreet(e.target.value)}
                          placeholder="ул. Амира Темура, д. 48"
                          className="w-full px-3 py-2 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="addr-apt"
                            className="block text-[12px] font-semibold text-[#3B2113] mb-1"
                          >
                            Кв. / офис
                          </label>
                          <input
                            id="addr-apt"
                            type="text"
                            value={addrApartment}
                            onChange={(e) => setAddrApartment(e.target.value)}
                            placeholder="кв. 14"
                            className="w-full px-3 py-2 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="addr-zip"
                            className="block text-[12px] font-semibold text-[#3B2113] mb-1"
                          >
                            Индекс
                          </label>
                          <input
                            id="addr-zip"
                            type="text"
                            value={addrPostal}
                            onChange={(e) => setAddrPostal(e.target.value)}
                            placeholder="100000"
                            className="w-full px-3 py-2 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md tabular-nums"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="addr-comment"
                        className="block text-[12px] font-semibold text-[#3B2113] mb-1"
                      >
                        Комментарий курьеру
                      </label>
                      <input
                        id="addr-comment"
                        type="text"
                        value={addrComment}
                        onChange={(e) => setAddrComment(e.target.value)}
                        placeholder="Код домофона или удобное время"
                        className="w-full px-3 py-2 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-[13px] text-[#4E382B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addrDefault}
                        onChange={(e) => setAddrDefault(e.target.checked)}
                        className="w-4 h-4 accent-[#3B2113]"
                      />
                      <span>Сделать адресом по умолчанию</span>
                    </label>

                    <button
                      type="submit"
                      className="px-5 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                    >
                      Сохранить адрес
                    </button>
                  </form>
                )}

                {user.addresses.length === 0 ? (
                  <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-10 text-center">
                    <p className="text-[14px] text-[#6D5445]">
                      У вас пока нет сохранённых адресов доставки.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {user.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-serif text-[21px] font-medium text-[#2D1A10]">
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[12px] font-medium text-[#3B2113]">
                                Основной
                              </span>
                            )}
                          </div>
                          <p className="text-[14px] text-[#4E382B]">
                            {addr.city}, {addr.street}
                            {addr.apartment ? `, ${addr.apartment}` : ''}
                          </p>
                          {addr.postalCode && (
                            <p className="text-[12px] text-[#7D6352] mt-1 tabular-nums">
                              Индекс: {addr.postalCode}
                            </p>
                          )}
                          {addr.comment && (
                            <p className="text-[12px] text-[#7D6352] mt-1">
                              {addr.comment}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-[#EAE2D2] flex items-center justify-between gap-3 text-[13px]">
                          {!addr.isDefault ? (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="text-[#3B2113] font-medium underline underline-offset-4 hover:text-[#613C27] cursor-pointer"
                            >
                              Сделать основным
                            </button>
                          ) : (
                            <span className="text-[#8A705F]">Выбран для доставки</span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="text-[#8A3B35] hover:text-[#5F1D18] cursor-pointer"
                          >
                            Удалить
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>

      {/* 6-Flacon Program Details Modal */}
      {statusModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24130A]/60 backdrop-blur-[2px] p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privileged-status-title"
          onClick={() => setStatusModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#F6F2EA] border border-[#DFD5C3] rounded-xl shadow-2xl overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#3B2113] text-[#EAE7D1] flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] text-[#CBBFA8]">Клуб RIMARI</div>
                <h2
                  id="privileged-status-title"
                  className="font-serif text-[24px] font-medium text-[#FAF8F3] leading-tight"
                >
                  Коллекция 6 колб — подарок 20 мл
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                aria-label="Закрыть окно"
                className="w-9 h-9 rounded-md flex items-center justify-center text-[#EAE7D1] hover:bg-[#543422] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* 6-Flacon Progress Overview */}
              <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[12px] text-[#7D6352]">Прогресс коллекции</div>
                    <div className="text-[18px] font-semibold text-[#2D1A10] tabular-nums">
                      {flaconProgress.filledFlacons} из 6 колб
                    </div>
                  </div>
                  <div className="text-right text-[12px] text-[#6D5445] tabular-nums">
                    <div>Куплено флаконов: {flaconProgress.totalBottles}</div>
                    <div className="font-medium text-[#3B2113]">
                      Подарков: {flaconProgress.totalGiftsEarned} × 20 мл
                    </div>
                  </div>
                </div>
                <FlaconRow
                  filledCount={flaconProgress.filledFlacons}
                  variant="light"
                  size="md"
                />
                <p className="text-[12px] text-[#5D4435] tabular-nums">
                  {flaconProgress.unclaimedGiftsCount > 0
                    ? `Доступен выбор подарка (${flaconProgress.unclaimedGiftsCount}): 2 колбы по 10 мл любых духов на выбор!`
                    : flaconProgress.filledFlacons === 6
                      ? 'Все 6 колб заполнены — подарок 20 мл уже выбран.'
                      : `Осталось ещё ${flaconProgress.remainingToGift} ${formatVialWord(flaconProgress.remainingToGift)} до подарка 20 мл (2 × 10 мл)`}
                </p>
                {flaconProgress.unclaimedGiftsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusModalOpen(false);
                      setGiftPickerOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                  >
                    <Gift className="w-4 h-4" aria-hidden="true" />
                    <span>Выбрать 2 аромата по 10 мл в подарок</span>
                  </button>
                )}
              </div>

              {/* Claimed Gift Claims List */}
              {(user.giftClaims || []).length > 0 && (
                <div className="bg-[#EFE9DC]/70 border border-[#DDD3C0] rounded-lg p-4 space-y-2.5">
                  <div className="text-[12px] font-semibold text-[#3B2113]">
                    Ваши выбранные подарки (20 мл)
                  </div>
                  <div className="space-y-2">
                    {(user.giftClaims || []).map((claim) => (
                      <div
                        key={claim.id}
                        className="p-2.5 bg-[#FAF8F3] border border-[#E2D9C8] rounded text-[12px] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-[#2D1A10] truncate">
                            {claim.vials.map((v) => `${v.name} (10 мл)`).join(' + ')}
                          </div>
                          <div className="text-[#7D6352]">{claim.createdAt}</div>
                        </div>
                        <span className="font-medium text-[#3B2113] shrink-0">
                          {claim.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div className="space-y-2.5">
                <h3 className="font-serif text-[20px] font-medium text-[#2D1A10]">
                  Как работает программа 6 колб
                </h3>
                <ol className="space-y-2 text-[13px] leading-[1.55] text-[#4E382B] list-decimal pl-4">
                  <li>
                    <span className="font-medium text-[#2D1A10]">1 флакон = 1 закрашенная колба:</span>{' '}
                    при покупке любых духов любого объёма закрашивается одна прозрачная колба в вашем профиле.
                  </li>
                  <li>
                    <span className="font-medium text-[#2D1A10]">Подарок 20 мл духов:</span>{' '}
                    когда закрашены все 6 колб (сразу 6 флаконов или постепенно, например 3 сейчас и 3 позже), вы получаете <strong>20 мл духов в подарок (2 колбы по 10 мл, любых духов на выбор)</strong>.
                  </li>
                  <li>
                    <span className="font-medium text-[#2D1A10]">Выбор с сайта:</span>{' '}
                    после заполнения 6 колб откроется кнопка выбора — укажите любые 2 аромата с сайта по 10 мл для вашего подарка.
                  </li>
                </ol>
              </div>

              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                className="w-full min-h-[44px] py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
              >
                Понятно
              </button>
            </div>
          </div>
        </div>
      )}

      {giftPickerOpen && (
        <GiftPickerModal
          isOpen={giftPickerOpen}
          perfumes={perfumes}
          requiredVialsCount={2}
          onClose={() => setGiftPickerOpen(false)}
          onConfirm={(vials) => {
            if (vials.length >= 2) {
              const updated = claimGiftForUser(user.id, [vials[0], vials[1]]);
              if (updated) {
                onUserUpdated(updated);
              }
            }
            setGiftPickerOpen(false);
          }}
        />
      )}
    </main>
  );
};
