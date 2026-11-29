import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatPriceRub } from '../data/perfumes';
import { findUserByReferralPromoCode } from '../services/authService';
import { CartItem, Order, Perfume, SiteContent, UserProfile, VolumeMl } from '../types';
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
  onPlaceOrder: (payload: {
    order: Order;
    bonusUsed: number;
    bonusEarned: number;
    referralPromoCodeUsed?: string;
  }) => void;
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
  const [referralCodeApplied, setReferralCodeApplied] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState('');
  const [promoIsError, setPromoIsError] = useState(false);
  const [useBonus, setUseBonus] = useState(false);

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
  const maxBonusUsable = user
    ? Math.min(user.bonusPoints, Math.max(0, subtotal - promoDiscount))
    : 0;
  const bonusUsed = useBonus && user ? maxBonusUsable : 0;
  const shippingCost =
    subtotal >= commerce.freeShippingThreshold
      ? 0
      : commerce.standardShippingCost;
  const total = Math.max(0, subtotal - promoDiscount - bonusUsed + shippingCost);
  const bonusEarned = Math.round(total * 0.05);
  const remainingForFreeShipping = Math.max(
    0,
    commerce.freeShippingThreshold - subtotal
  );

  if (!isOpen) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = promoInput.trim().toUpperCase();
    const expected = commerce.promoCode.trim().toUpperCase();

    if (!entered) {
      setPromoApplied(false);
      setReferralCodeApplied(null);
      setPromoIsError(false);
      setPromoMessage('');
      return;
    }

    if (expected && entered === expected) {
      setPromoApplied(true);
      setReferralCodeApplied(null);
      setPromoIsError(false);
      setPromoMessage(
        `Промокод ${expected} применён (−${commerce.promoDiscountPercent}%).`
      );
      return;
    }

    const referralOwner = findUserByReferralPromoCode(entered);
    if (referralOwner) {
      if (user && referralOwner.id === user.id) {
        setPromoApplied(false);
        setReferralCodeApplied(null);
        setPromoIsError(true);
        setPromoMessage(
          'Собственный персональный промокод нельзя применить к своему заказу.'
        );
        return;
      }
      const canonical = referralOwner.referralPromoCode || entered;
      setPromoApplied(false);
      setReferralCodeApplied(canonical);
      setPromoIsError(false);
      setPromoMessage(
        `Промокод ${canonical} применён: после доставки владельцу начислится 10% от суммы покупки.`
      );
      return;
    }

    setPromoApplied(false);
    setReferralCodeApplied(null);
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
      bonusUsed,
      shippingCost,
      total,
      deliveryMethod,
      paymentMethod,
      shippingAddress: shippingAddress.trim(),
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim(),
      referralPromoCodeUsed: referralCodeApplied || undefined,
    };

    setConfirmedOrder(newOrder);
    onPlaceOrder({
      order: newOrder,
      bonusUsed,
      bonusEarned,
      referralPromoCodeUsed: referralCodeApplied || undefined,
    });
    setStep('confirmed');
    setPromoApplied(false);
    setReferralCodeApplied(null);
    setPromoInput('');
    setPromoMessage('');
    setPromoIsError(false);
    setUseBonus(false);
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

                  {user && maxBonusUsable > 0 && (
                    <label className="flex items-center justify-between gap-3 py-1 text-[13px] text-[#3B2113] cursor-pointer">
                      <span>Списать с баланса ({formatPriceRub(maxBonusUsable)})</span>
                      <input
                        type="checkbox"
                        checked={useBonus}
                        onChange={(e) => setUseBonus(e.target.checked)}
                        className="w-4 h-4 accent-[#3B2113]"
                      />
                    </label>
                  )}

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
                    {bonusUsed > 0 && (
                      <div className="flex justify-between text-[#3B2113]">
                        <span>Списано бонусов</span>
                        <span className="tabular-nums">−{formatPriceRub(bonusUsed)}</span>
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
                  <span>Войдите, чтобы сохранить заказ в личном кабинете и получить бонусы.</span>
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
              {referralCodeApplied && (
                <p className="text-[12px] text-[#3B2113]">
                  Промокод {referralCodeApplied}: после доставки владельцу начислится 10% от покупки
                </p>
              )}
              {user && (
                <p className="text-[12px] text-[#7A6050] tabular-nums">
                  После доставки будет начислено +{formatPriceRub(bonusEarned)} бонусов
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
    </div>
  );
};
