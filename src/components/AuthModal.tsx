import React, { useEffect, useState } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, Mail, User, X } from 'lucide-react';
import {
  DEMO_CREDENTIALS,
  loginUser,
  registerUser,
} from '../services/authService';
import { AuthMode, UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: AuthMode;
  guestWishlist: string[];
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  guestWishlist,
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        if (password !== confirmPassword) {
          setError('Пароли не совпадают. Проверьте ввод.');
          setSubmitting(false);
          return;
        }
        const res = await registerUser({
          name,
          email,
          password,
          guestWishlist,
        });
        if (res.error || !res.user) {
          setError(res.error || 'Не удалось создать аккаунт.');
        } else {
          onSuccess(res.user);
        }
      } else {
        const res = await loginUser({ email, password });
        if (res.error || !res.user) {
          setError(res.error || 'Не удалось выполнить вход.');
        } else {
          onSuccess(res.user);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setMode('login');
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#24130A]/65 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[820px] grid grid-cols-1 md:grid-cols-12 bg-[#F6F2EA] rounded-xl overflow-hidden shadow-2xl border border-[#DFD5C3]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Brand Panel */}
        <div className="hidden md:flex md:col-span-5 bg-[#3B2113] text-[#EAE7D1] p-8 flex-col justify-between">
          <div>
            <div className="mb-8">
              <div className="font-serif text-[30px] font-medium tracking-[0.2em] text-[#EAE7D1] leading-none">
                RIMARI
              </div>
              <div className="mt-1.5 text-[11px] tracking-[0.14em] uppercase text-[#C8BEA6]">
                Eau de Parfum
              </div>
            </div>
            <h3 className="font-serif text-[28px] leading-[1.15] font-medium text-[#FAF8F3] mb-3">
              Клуб ценителей RIMARI
            </h3>
            <p className="text-[14px] leading-[1.65] text-[#D8CEB8]">
              Сохраняйте избранные ароматы, отслеживайте заказы, управляйте адресами доставки
              и получайте 50 000 сум приветственных бонусов после регистрации.
            </p>
          </div>

          <div className="pt-6 border-t border-[#543422] text-[12px] text-[#C8BEA6] space-y-1">
            <div>Личные ольфакторные предпочтения</div>
            <div>История заказов и повтор в один клик</div>
            <div>Накопительная система бонусов</div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="md:col-span-7 p-6 sm:p-8 lg:p-10 relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно входа"
            className="absolute top-4 right-4 w-9 h-9 rounded-md flex items-center justify-center text-[#5D4435] hover:bg-[#EAE2D2] hover:text-[#2D1A10] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Mode Tabs */}
          <div className="inline-flex items-center p-1 bg-[#EFE9DC] border border-[#E2D9C8] rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#3B2113] text-[#FAF8F3]'
                  : 'text-[#5C4436] hover:text-[#2D1A10]'
              }`}
            >
              Вход
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#3B2113] text-[#FAF8F3]'
                  : 'text-[#5C4436] hover:text-[#2D1A10]'
              }`}
            >
              Регистрация
            </button>
          </div>

          <h2
            id="auth-modal-title"
            className="font-serif text-[30px] leading-[1.15] font-medium text-[#2D1A10] mb-1.5"
          >
            {mode === 'login' ? 'Вход в личный кабинет' : 'Создание аккаунта'}
          </h2>
          <p className="text-[14px] text-[#6D5445] mb-6">
            {mode === 'login'
              ? 'Введите вашу электронную почту и пароль.'
              : 'Зарегистрируйтесь по почте и паролю, чтобы получить 50 000 сум бонусами.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 p-3.5 bg-[#F9ECEA] border border-[#DFB9B4] rounded-md text-[13px] text-[#7F2320]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                >
                  Имя и фамилия
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-[#8C7261] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Анна Соколова"
                    className="w-full pl-9 pr-3 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] placeholder:text-[#9C8473] focus:border-[#3B2113] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
              >
                Электронная почта
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#8C7261] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.ru"
                  className="w-full pl-9 pr-3 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] placeholder:text-[#9C8473] focus:border-[#3B2113] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
              >
                Пароль
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#8C7261] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  className="w-full pl-9 pr-10 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] placeholder:text-[#9C8473] focus:border-[#3B2113] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7261] hover:text-[#3B2113] p-1 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-confirm"
                  className="block text-[12px] font-semibold text-[#3B2113] mb-1.5"
                >
                  Подтвердите пароль
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#8C7261] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Повторите пароль"
                    className="w-full pl-9 pr-3 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] placeholder:text-[#9C8473] focus:border-[#3B2113] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-3 px-6 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {submitting
                ? 'Подождите...'
                : mode === 'login'
                ? 'Войти в аккаунт'
                : 'Зарегистрироваться'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-6 pt-5 border-t border-[#E4DAC7] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#7D6352]">
              <span>Демо-аккаунт: {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}</span>
              <button
                type="button"
                onClick={fillDemo}
                className="text-[#3B2113] font-medium underline underline-offset-4 hover:text-[#613C27] cursor-pointer text-left sm:text-right whitespace-nowrap shrink-0"
              >
                Подставить данные
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
