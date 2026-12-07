import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatPriceRub } from '../data/perfumes';
import { countPurchasedBottles } from '../services/authService';
import {
  CartItem,
  GiftVialItem,
  Order,
  Perfume,
  SiteContent,
  UserProfile,
  VolumeMl,
} from '../types';
import { FlaconRow } from './FlaconRow';
import { GiftPickerModal } from './GiftPickerModal';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  perfumes: Perfume[];
  user: UserProfile | null;
  commerce: SiteContent['commerce'];
  onClose: () => void;
  onUpdateQty: (perfumeId: string, volumeMl: VolumeMl, delta: number) => void;
  onRemoveItem: (perfumeId: string, volumeMl: VolumeMl) => void;
  onPlaceOrder: (payload: { order: Order }) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenAccountOrders: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  perfumes,
  user,
  commerce,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onOpenAuth,
  onOpenAccountOrders,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoMessage, setPromoMessage] = useState('');
  const [promoIsError, setPromoIsError] = useState(false);
  const [chosenGiftVials, setChosenGiftVials] = useState<GiftVialItem[]>([]);
  const [giftPickerOpen, setGiftPickerOpen] = useState(false);

  // Checkout form state
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('Доставка в течение дня по Ташкенту');
  const [paymentMethod, setPaymentMethod] = useState('Оплата при получении');
  const [shippingAddress, setShippingAddress] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setRecipientName(user.name);
      setRecipientPhone(user.phone || '');
      const defAddr =
        user.addresses.find((a) => a.isDefault) || user.addresses[0];
      if (defAddr) {
        setShippingAddress(
          `${defAddr.city}, ${defAddr.street}${defAddr.apartment ? `, ${defAddr.apartment}` : ''}`
        );
      }
    }
  }, [user, isOpen]);

  useEffect(() => {
    if (!isOpen && step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  }, [isOpen, step]);

  const enrichedItems = useMemo(() => {
    return items
      .map((item) => {
        const perfume = perfumes.find((p) => p.id === item.perfumeId);
        if (!perfume) return null;
        const vol = perfume.volumes.find((v) => v.ml === item.volumeMl);
        if (!vol) return null;
        return {
          ...item,
          perfume,
          price: vol.price,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [items, perfumes]);

  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const promoDiscount = promoApplied
    ? Math.round(subtotal * (commerce.promoDiscountPercent / 100))
    : 0;
  const shippingCost =
    subtotal >= commerce.freeShippingThreshold
      ? 0
      : commerce.standardShippingCost;
  const total = Math.max(0, subtotal - promoDiscount + shippingCost);
  const remainingForFreeShipping = Math.max(
    0,
    commerce.freeShippingThreshold - subtotal
  );

  const cartBottlesCount = enrichedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const prevTotalBottles = user ? countPurchasedBottles(user.orders) : 0;
  const prevCycleCount = prevTotalBottles % 6;
  const cycleSum = prevCycleCount + cartBottlesCount;
  const giftsInOrder = Math.floor(cycleSum / 6);
  const requiredGiftVialsCount = giftsInOrder * 2;
  const giftMlInOrder = giftsInOrder * 20;
  const cycleRemainder = cycleSum % 6;
  const previewFilledFlacons =
    cycleSum === 0 ? 0 : cycleRemainder === 0 ? 6 : cycleRemainder;
  const remainingToGiftAfterOrder =
    cycleRemainder === 0 ? (cycleSum === 0 ? 6 : 0) : 6 - cycleRemainder;

  const formatVialWord = (n: number) => {
    if (n === 1) return 'колба';
    if (n >= 2 && n <= 4) return 'колбы';
    return 'колб';
  };

  useEffect(() => {
    if (chosenGiftVials.length > requiredGiftVialsCount) {
      setChosenGiftVials((prev) => prev.slice(0, requiredGiftVialsCount));
    }
  }, [chosenGiftVials.length, requiredGiftVialsCount]);

  if (!isOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = promoInput.trim().toUpperCase();
    const expected = commerce.promoCode.trim().toUpperCase();

    if (!entered) {
      setPromoApplied(false);
      setPromoIsError(false);
      setPromoMessage('');
      return;
    }

    if (expected && entered === expected) {
      setPromoApplied(true);
      setPromoIsError(false);
      setPromoMessage(
        `Промокод ${expected} применён (−${commerce.promoDiscountPercent}%).`
      );
      return;
    }

    setPromoApplied(false);
    setPromoIsError(true);
    setPromoMessage('Промокод не найден. Проверьте правильность ввода.');
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const orderId = `RM-${Math.floor(2100 + Math.random() * 7800)}`;
    const nowStr = new Date().toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const selectedGiftsForOrder =
      requiredGiftVialsCount > 0 &&
      chosenGiftVials.length === requiredGiftVialsCount
        ? chosenGiftVials
        : undefined;

    const newOrder: Order = {
      id: orderId,
      createdAt: nowStr,
      status: 'Подтверждён — сборка в ателье',
      items: enrichedItems.map((i) => ({
        perfumeId: i.perfume.id,
        name: i.perfume.name,
        volumeMl: i.volumeMl,
        price: i.price,
        quantity: i.quantity,
        image: i.perfume.image,
      })),
      subtotal,
      discount: promoDiscount,
      shippingCost,
      total,
      deliveryMethod,
      paymentMethod,
      shippingAddress: shippingAddress.trim(),
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      giftMlEarned: giftMlInOrder > 0 ? giftMlInOrder : undefined,
      giftVialsChosen: selectedGiftsForOrder,
    };

    setConfirmedOrder(newOrder);
    onPlaceOrder({ order: newOrder });
    setStep('confirmed');
    setPromoApplied(false);
    setPromoInput('');
    setPromoMessage('');
    setPromoIsError(false);
    setChosenGiftVials([]);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#24130A]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Корзина и оформление заказа"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F6F2EA] h-full flex flex-col shadow-2xl border-l border-[#DFD5C3]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-[#EFE9DC] border-b border-[#E0D6C3] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Вернуться в корзину"
                className="p-1 text-[#3B2113] hover:bg-[#E2D8C4] rounded cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-serif text-[24px] font-medium text-[#2D1A10]">
              {step === 'cart'
                ? 'Корзина'
                : step === 'checkout'
                ? 'Оформление заказа'
                : 'Заказ подтверждён'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть корзину"
            className="w-9 h-9 rounded-md flex items-center justify-center text-[#3B2113] hover:bg-[#E2D8C4] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: CART */}
        {step === 'cart' && (
          <>
            {enrichedItems.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <ShoppingBag
                  className="w-10 h-10 text-[#96735C] mb-4"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-[24px] font-medium text-[#2D1A10] mb-2">
                  Корзина пока пуста
                </h3>
                <p className="text-[14px] text-[#6D5445] mb-6 max-w-xs">
                  Добавьте ароматы из коллекции RIMARI, чтобы оформить заказ.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                >
                  Перейти к коллекции
                </button>
              </div>
            ) : (
              <>
                {/* Free Shipping Progress */}
                <div className="px-6 py-3 bg-[#FAF8F3] border-b border-[#E5DEC9] text-[12px] text-[#5D4435]">
                  {remainingForFreeShipping > 0 ? (
                    <span className="tabular-nums">
                      Добавьте ещё на {formatPriceRub(remainingForFreeShipping)} для бесплатной доставки по городу Ташкент
                    </span>
                  ) : (
                    <span className="font-medium text-[#3B2113]">
                      Бесплатная доставка по городу Ташкент активирована
                    </span>
                  )}
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#E6DEC9]">
                  {enrichedItems.map((item) => (
                    <div
                      key={`${item.perfume.id}-${item.volumeMl}`}
                      className="py-4 first:pt-0 flex gap-4"
                    >
                      <div className="w-20 h-16 rounded-md overflow-hidden bg-[#EDE6D8] shrink-0">
                        <SafeImage
                          src={item.perfume.image}
                          alt={item.perfume.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-serif text-[19px] leading-[1.15] font-medium text-[#2D1A10] truncate">
                              {item.perfume.name}
                            </h3>
                            <p className="text-[12px] text-[#7D6352] tabular-nums">
                              {item.volumeMl} мл · {item.perfume.concentration}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveItem(item.perfume.id, item.volumeMl)
                            }
                            aria-label={`Удалить ${item.perfume.name}`}
                            className="text-[#96735C] hover:text-[#7F2E28] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-[#DDD3C0] rounded-md bg-[#FAF8F3]">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.perfume.id, item.volumeMl, -1)
                              }
                              aria-label="Уменьшить количество"
                              className="w-7 h-7 flex items-center justify-center text-[#3B2113] hover:bg-[#EFE9DC] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-[13px] font-medium text-[#2D1A10] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(item.perfume.id, item.volumeMl, 1)
                              }
                              aria-label="Увеличить количество"
                              className="w-7 h-7 flex items-center justify-center text-[#3B2113] hover:bg-[#EFE9DC] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-[15px] font-semibold text-[#2D1A10] tabular-nums">
                            {formatPriceRub(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Promo + Summary Footer */}
                <div className="p-6 bg-[#FAF8F3] border-t border-[#E2D9C8] space-y-4">
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Введите промокод"
                      className="flex-1 px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md text-[#2D1A10] placeholder:text-[#967E6E] focus:border-[#3B2113] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Применить
                    </button>
                  </form>
                  {promoMessage && (
                    <p
                      className={`text-[12px] ${
                        promoIsError ? 'text-[#8A2E25]' : 'text-[#3B2113]'
                      }`}
                    >
                      {promoMessage}
                    </p>
                  )}

                  {/* 6-Flacon Gift Progress */}
                  <div className="p-3 bg-[#EFE9DC]/70 border border-[#E2D9C8] rounded-lg space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <FlaconRow
                        filledCount={previewFilledFlacons}
                        variant="light"
                        size="sm"
                      />
                    </div>
                    <p className="text-[12px] text-[#3B2113] font-medium tabular-nums">
                      {giftMlInOrder > 0
                        ? `Подарок в этом заказе: ${giftMlInOrder} мл духов (${requiredGiftVialsCount} колбы по 10 мл на выбор)`
                        : `После покупки закрасится ${previewFilledFlacons} из 6 · ещё ${remainingToGiftAfterOrder} ${formatVialWord(remainingToGiftAfterOrder)} до подарка 20 мл`}
                    </p>

                    {giftsInOrder > 0 && (
                      <div className="pt-1 space-y-2">
                        <button
                          type="button"
                          onClick={() => setGiftPickerOpen(true)}
                          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-[12px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                        >
                          <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {chosenGiftVials.length === requiredGiftVialsCount
                              ? 'Изменить выбранные подарочные ароматы'
                              : `Выбрать ${requiredGiftVialsCount} колбы по 10 мл в подарок`}
                          </span>
                        </button>
                        {chosenGiftVials.length === requiredGiftVialsCount && (
                          <p className="text-[12px] text-[#4E382B]">
                            Подарок:{' '}
                            {chosenGiftVials
                              .map((v) => `${v.name} (10 мл)`)
                              .join(' + ')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 text-[13px] pt-2 border-t border-[#EAE2D2]">
                    <div className="flex justify-between text-[#6D5445]">
                      <span>Товары</span>
                      <span className="tabular-nums">{formatPriceRub(subtotal)}</span>
                    </div>
                    {promoDiscount > 0 && (
                      <div className="flex justify-between text-[#3B2113]">
                        <span>Скидка по промокоду</span>
                        <span className="tabular-nums">−{formatPriceRub(promoDiscount)}</span>
                      </div>
                    )}
                    {giftMlInOrder > 0 && (
                      <div className="flex justify-between text-[#3B2113] font-medium">
                        <span>Подарок ({requiredGiftVialsCount} × 10 мл)</span>
                        <span className="tabular-nums">+{giftMlInOrder} мл бесплатно</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#6D5445]">
                      <span>Доставка</span>
                      <span className="tabular-nums">
                        {shippingCost === 0 ? 'Бесплатно' : formatPriceRub(shippingCost)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[17px] font-semibold text-[#2D1A10] pt-2">
                      <span>Итого</span>
                      <span className="tabular-nums">{formatPriceRub(total)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-3.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                  >
                    Перейти к оформлению
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT */}
        {step === 'checkout' && (
          <form
            onSubmit={handleConfirmOrder}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {!user && (
                <div className="p-4 bg-[#EFE9DC] border border-[#DFD5C3] rounded-lg text-[13px] text-[#4E382B] flex items-center justify-between gap-3">
                  <span>Войдите, чтобы сохранить заказ в профиле и копить колбы до подарка 20 мл.</span>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('login')}
                    className="font-semibold text-[#3B2113] underline underline-offset-4 shrink-0 cursor-pointer"
                  >
                    Войти
                  </button>
                </div>
              )}

              <div>
                <label
                  htmlFor="chk-name"
                  className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                >
                  Имя и фамилия получателя
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Елена Морозова"
                  className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-phone"
                  className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                >
                  Контактный телефон
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  placeholder="+998 90 920-91-92"
                  className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md tabular-nums"
                />
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#3B2113] mb-2">
                  Доставка
                </span>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-md border bg-[#EFE9DC] border-[#3B2113] text-[#2D1A10] text-[13px] font-medium">
                    <span>Доставка в течение дня по Ташкенту</span>
                    <span className="text-[12px] tabular-nums">
                      {subtotal >= commerce.freeShippingThreshold
                        ? 'Бесплатно'
                        : formatPriceRub(commerce.standardShippingCost)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="chk-address"
                  className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                >
                  Адрес доставки в Ташкенте
                </label>
                <input
                  id="chk-address"
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="г. Ташкент, район, улица, дом, квартира"
                  className="w-full px-3.5 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md"
                />
                  {user && user.addresses.length > 1 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {user.addresses.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() =>
                            setShippingAddress(
                              `${a.city}, ${a.street}${a.apartment ? `, ${a.apartment}` : ''}`
                            )
                          }
                          className="px-2.5 py-1 text-[11px] bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded cursor-pointer"
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  )}
              </div>

              <div>
                <span className="block text-[12px] font-semibold text-[#3B2113] mb-2">
                  Способ оплаты
                </span>
                <div className="p-3 rounded-md border bg-[#EFE9DC] border-[#3B2113] text-[#2D1A10] text-[13px] font-medium">
                  Оплата при получении
                </div>
              </div>
            </div>

            <div className="p-6 bg-[#FAF8F3] border-t border-[#E2D9C8] space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] text-[#6D5445]">К оплате</span>
                <span className="text-[20px] font-semibold text-[#2D1A10] tabular-nums">
                  {formatPriceRub(total)}
                </span>
              </div>
              {giftsInOrder > 0 && (
                <div className="p-3 bg-[#EFE9DC] border border-[#DFD5C3] rounded-lg space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[12px] font-medium text-[#3B2113]">
                    <span>Подарок {giftMlInOrder} мл ({requiredGiftVialsCount} × 10 мл)</span>
                    <button
                      type="button"
                      onClick={() => setGiftPickerOpen(true)}
                      className="underline underline-offset-4 cursor-pointer"
                    >
                      {chosenGiftVials.length === requiredGiftVialsCount
                        ? 'Изменить'
                        : 'Выбрать ароматы'}
                    </button>
                  </div>
                  {chosenGiftVials.length === requiredGiftVialsCount ? (
                    <div className="text-[12px] text-[#4E382B]">
                      {chosenGiftVials.map((v) => `${v.name} (10 мл)`).join(' + ')}
                    </div>
                  ) : (
                    <div className="text-[12px] text-[#6D5445]">
                      Нажмите «Выбрать ароматы», чтобы отметить {requiredGiftVialsCount} колбы по 10 мл (или выберите позже в профиле).
                    </div>
                  )}
                </div>
              )}
              {giftsInOrder === 0 && (
                <p className="text-[12px] text-[#5F4637] tabular-nums">
                  После заказа будет заполнено {previewFilledFlacons} из 6 колб (ещё {remainingToGiftAfterOrder} до подарка 20 мл)
                </p>
              )}
              <button
                type="submit"
                className="w-full py-3.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
              >
                Подтвердить заказ
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMED */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="w-12 h-12 rounded-full bg-[#3B2113] text-[#EAE7D1] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>

              <div>
                <p className="text-[12px] text-[#7D6352] tabular-nums mb-1">
                  Заказ #{confirmedOrder.id} · {confirmedOrder.createdAt}
                </p>
                <h3 className="font-serif text-[28px] leading-[1.15] font-medium text-[#2D1A10]">
                  Спасибо за заказ, менеджер скоро с вами свяжется
                </h3>
                <p className="mt-2 text-[14px] text-[#5F4637]">
                  Мы получили вашу заявку и свяжемся с вами в ближайшее время для подтверждения доставки по Ташкенту.
                </p>
              </div>

              <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-lg p-4 space-y-2.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#7A6050]">Получатель</span>
                  <span className="text-[#2D1A10] font-medium">
                    {confirmedOrder.recipientName}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#7A6050] shrink-0">Доставка</span>
                  <span className="text-[#2D1A10] text-right">
                    {confirmedOrder.shippingAddress}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A6050]">Оплата</span>
                  <span className="text-[#2D1A10]">{confirmedOrder.paymentMethod}</span>
                </div>
                {(confirmedOrder.giftMlEarned || 0) > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[#3B2113] font-medium">
                      <span>Подарок (6 колб)</span>
                      <span className="tabular-nums">
                        +{confirmedOrder.giftMlEarned} мл духов
                      </span>
                    </div>
                    {confirmedOrder.giftVialsChosen &&
                      confirmedOrder.giftVialsChosen.length > 0 && (
                        <div className="text-[12px] text-[#5D4435] text-right">
                          {confirmedOrder.giftVialsChosen
                            .map((v) => `${v.name} (10 мл)`)
                            .join(' + ')}
                        </div>
                      )}
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-[#EAE2D2] font-semibold text-[#2D1A10] text-[15px]">
                  <span>Итого</span>
                  <span className="tabular-nums">{formatPriceRub(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-2.5">
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAccountOrders();
                  }}
                  className="w-full py-3 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                >
                  Посмотреть в личном кабинете
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 text-[14px] font-medium bg-[#EFE9DC] text-[#3B2113] hover:bg-[#E4DAC7] rounded-md transition-colors cursor-pointer"
              >
                Продолжить покупки
              </button>
            </div>
          </div>
        )}
      </div>

      {giftPickerOpen && (
        <GiftPickerModal
          isOpen={giftPickerOpen}
          perfumes={perfumes}
          requiredVialsCount={Math.max(2, requiredGiftVialsCount)}
          initialSelection={chosenGiftVials}
          onClose={() => setGiftPickerOpen(false)}
          onConfirm={(vials) => {
            setChosenGiftVials(vials);
            setGiftPickerOpen(false);
          }}
        />
      )}
    </div>
  );
};
