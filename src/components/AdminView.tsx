import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Edit3,
  FileText,
  ImagePlus,
  LayoutGrid,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  Settings,
  Tag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  ATELIER_CRAFT_IMAGE,
  CONCENTRATION_OPTIONS,
  formatPriceRub,
  HERO_CAMPAIGN_IMAGE,
  IMG_AMBER_SAFFRON,
  IMG_IVORY_IRIS,
  IMG_NOIR_CEDAR,
  IMG_OUD_VELVET,
  OLFACTORY_FAMILIES,
  POPULAR_NOTES,
  SEASON_OPTIONS,
  SILLAGE_OPTIONS,
  VOLUME_OPTIONS,
} from '../data/perfumes';
import {
  AdminOrderRow,
  getAllOrdersForAdmin,
  getAllRegisteredUsersForAdmin,
  updateOrderStatusAdmin,
} from '../services/authService';
import { resizeImageFileToDataUrl } from '../services/siteContentService';
import {
  Concentration,
  GenderTarget,
  OlfactoryFamily,
  OrderStatus,
  Perfume,
  PerfumeVolume,
  Season,
  SillageLevel,
  SiteContent,
  UserProfile,
  VolumeMl,
} from '../types';
import { SafeImage } from './SafeImage';

export type AdminTab =
  | 'products'
  | 'brands'
  | 'content'
  | 'commerce'
  | 'orders'
  | 'users'
  | 'backup';

interface AdminViewProps {
  siteContent: SiteContent;
  perfumes: Perfume[];
  onUpdateSiteContent: (next: SiteContent) => void;
  onSavePerfume: (perfume: Perfume, isNew: boolean) => void;
  onDeletePerfume: (perfumeId: string) => void;
  onBackToStore: () => void;
  onOpenUserAccount: () => void;
  onOrdersUpdated?: () => void;
}

const STUDIO_PRESET_IMAGES = [
  { label: 'Флакон Oud Velvet', src: IMG_OUD_VELVET },
  { label: 'Флакон Ivory Iris', src: IMG_IVORY_IRIS },
  { label: 'Флакон Noir Cedar', src: IMG_NOIR_CEDAR },
  { label: 'Флакон Amber Saffron', src: IMG_AMBER_SAFFRON },
  { label: 'Кампания Hero', src: HERO_CAMPAIGN_IMAGE },
  { label: 'Стол Ателье', src: ATELIER_CRAFT_IMAGE },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Подтверждён — сборка в ателье',
  'В пути',
  'Доставлен',
  'Отменён',
];

function createEmptyPerfume(defaultBrand = 'RIMARI'): Perfume {
  return {
    id: `perfume-${Date.now().toString(36)}`,
    name: '',
    brand: defaultBrand,
    subtitle: '',
    family: 'Древесные',
    gender: 'Унисекс',
    concentration: 'Eau de Parfum',
    season: 'Всесезонный',
    sillage: 'Умеренный',
    longevityHours: 10,
    rating: 5.0,
    reviewCount: 0,
    isNew: true,
    isLimited: false,
    isSale: false,
    inStock: true,
    popularityScore: 85,
    image: IMG_OUD_VELVET,
    description: '',
    perfumerNote: '',
    notes: {
      top: ['Бергамот'],
      heart: ['Ирис'],
      base: ['Сандал', 'Амбра'],
    },
    keyNotes: ['Бергамот', 'Ирис', 'Сандал', 'Амбра'],
    volumes: [
      { ml: 10, price: 390000, inStock: true },
      { ml: 15, price: 540000, inStock: true },
      { ml: 20, price: 700000, inStock: true },
      { ml: 25, price: 860000, inStock: true },
      { ml: 30, price: 1020000, inStock: true },
      { ml: 50, price: 1620000, inStock: true },
      { ml: 100, price: 2580000, inStock: true },
    ],
    reviews: [],
  };
}

export const AdminView: React.FC<AdminViewProps> = ({
  siteContent,
  perfumes,
  onUpdateSiteContent,
  onSavePerfume,
  onDeletePerfume,
  onBackToStore,
  onOpenUserAccount,
  onOrdersUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [productSearch, setProductSearch] = useState('');
  const [editingPerfume, setEditingPerfume] = useState<Perfume | null>(null);
  const [isNewPerfume, setIsNewPerfume] = useState(false);

  // String inputs for comma-separated notes inside product editor
  const [topNotesText, setTopNotesText] = useState('');
  const [heartNotesText, setHeartNotesText] = useState('');
  const [baseNotesText, setBaseNotesText] = useState('');
  const [customKeyNotesText, setCustomKeyNotesText] = useState('');
  const [productFormError, setProductFormError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Draft for site content editing
  const [draftContent, setDraftContent] = useState<SiteContent>(siteContent);
  const [contentSavedBanner, setContentSavedBanner] = useState(false);
  const [contentSection, setContentSection] = useState<
    'header' | 'hero' | 'catalog' | 'atelier' | 'footer'
  >('hero');

  // Orders state
  const [orders, setOrders] = useState<AdminOrderRow[]>(() =>
    getAllOrdersForAdmin()
  );
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('Все');

  // Registered users state
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() =>
    getAllRegisteredUsersForAdmin()
  );
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');

  // Brand management state
  const [newBrandName, setNewBrandName] = useState('');
  const [brandFormError, setBrandFormError] = useState('');
  const [showInlineBrandAdd, setShowInlineBrandAdd] = useState(false);
  const [inlineBrandName, setInlineBrandName] = useState('');

  // Backup import status
  const [backupMessage, setBackupMessage] = useState('');

  // Sync draft when external siteContent resets
  React.useEffect(() => {
    setDraftContent(siteContent);
  }, [siteContent]);

  const availableBrands = useMemo(() => {
    const list: string[] = [];
    const seen = new Set<string>();
    const add = (val?: string) => {
      const trimmed = (val || '').trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(trimmed);
      }
    };
    (siteContent.brands || []).forEach(add);
    perfumes.forEach((p) => add(p.brand));
    return list;
  }, [siteContent.brands, perfumes]);

  const filteredPerfumes = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return perfumes;
    return perfumes.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q)
    );
  }, [perfumes, productSearch]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'Все') return orders;
    return orders.filter((row) => row.order.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return registeredUsers;
    return registeredUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
    );
  }, [registeredUsers, userSearch]);

  const selectedUser = useMemo(
    () => registeredUsers.find((u) => u.id === selectedUserId) || null,
    [registeredUsers, selectedUserId]
  );

  const openCreatePerfume = () => {
    const blank = createEmptyPerfume(siteContent.brands?.[0] || '');
    setEditingPerfume(blank);
    setIsNewPerfume(true);
    setTopNotesText(blank.notes.top.join(', '));
    setHeartNotesText(blank.notes.heart.join(', '));
    setBaseNotesText(blank.notes.base.join(', '));
    setCustomKeyNotesText('');
    setProductFormError('');
    setShowInlineBrandAdd(false);
    setInlineBrandName('');
  };

  const openEditPerfume = (perfume: Perfume) => {
    const copy: Perfume = JSON.parse(JSON.stringify(perfume));
    const defaultPriceByMl: Record<VolumeMl, number> = {
      10: 390000,
      15: 540000,
      20: 700000,
      25: 860000,
      30: 1020000,
      50: 1620000,
      100: 2580000,
    };
    copy.volumes = VOLUME_OPTIONS.map((ml) => {
      const existing = copy.volumes.find((v) => v.ml === ml);
      return existing || { ml, price: defaultPriceByMl[ml], inStock: copy.inStock };
    });
    setEditingPerfume(copy);
    setIsNewPerfume(false);
    setTopNotesText(copy.notes.top.join(', '));
    setHeartNotesText(copy.notes.heart.join(', '));
    setBaseNotesText(copy.notes.base.join(', '));
    const extraKeys = copy.keyNotes.filter((k) => !POPULAR_NOTES.includes(k));
    setCustomKeyNotesText(extraKeys.join(', '));
    setProductFormError('');
  };

  const duplicatePerfume = (perfume: Perfume) => {
    const copy: Perfume = JSON.parse(JSON.stringify(perfume));
    copy.id = `${perfume.id}-copy-${Date.now().toString(36)}`;
    copy.name = `${perfume.name} (копия)`;
    copy.reviews = [];
    copy.reviewCount = 0;
    onSavePerfume(copy, true);
  };

  const parseCsv = (text: string): string[] =>
    text
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSavePerfumeForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPerfume) return;

    if (editingPerfume.name.trim().length < 2) {
      setProductFormError('Укажите название аромата.');
      return;
    }
    if (editingPerfume.subtitle.trim().length < 3) {
      setProductFormError('Добавьте краткий подзаголовок аромата.');
      return;
    }

    const top = parseCsv(topNotesText);
    const heart = parseCsv(heartNotesText);
    const base = parseCsv(baseNotesText);
    const extraKeys = parseCsv(customKeyNotesText);
    const mergedKeyNotes = Array.from(
      new Set([
        ...editingPerfume.keyNotes.filter((k) => POPULAR_NOTES.includes(k)),
        ...extraKeys,
      ])
    );

    const anyVolumeInStock = editingPerfume.volumes.some((v) => v.inStock);

    const finalized: Perfume = {
      ...editingPerfume,
      name: editingPerfume.name.trim(),
      subtitle: editingPerfume.subtitle.trim(),
      description:
        editingPerfume.description.trim() ||
        'Авторская композиция парфюмерного дома RIMARI.',
      perfumerNote:
        editingPerfume.perfumerNote.trim() || 'Ручной розлив в ателье RIMARI.',
      inStock: editingPerfume.inStock && anyVolumeInStock,
      notes: {
        top: top.length ? top : ['Бергамот'],
        heart: heart.length ? heart : ['Ирис'],
        base: base.length ? base : ['Сандал'],
      },
      keyNotes: mergedKeyNotes.length
        ? mergedKeyNotes
        : Array.from(new Set([...top, ...heart, ...base])),
    };

    onSavePerfume(finalized, isNewPerfume);
    setEditingPerfume(null);
  };

  const handleProductImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !editingPerfume) return;
    setUploadingImage(true);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 900, 0.84);
      setEditingPerfume({ ...editingPerfume, image: dataUrl });
    } catch {
      setProductFormError('Не удалось обработать выбранный файл.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSiteImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'hero' | 'atelier'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 1280, 0.84);
      if (target === 'hero') {
        setDraftContent((prev) => ({
          ...prev,
          hero: { ...prev.hero, image: dataUrl },
        }));
      } else {
        setDraftContent((prev) => ({
          ...prev,
          atelier: { ...prev.atelier, image: dataUrl },
        }));
      }
    } catch {
      // ignore invalid file
    }
  };

  const handleSaveContent = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onUpdateSiteContent(draftContent);
    setContentSavedBanner(true);
    window.setTimeout(() => setContentSavedBanner(false), 2200);
  };

  const handleUpdateVolume = (
    ml: VolumeMl,
    patch: Partial<PerfumeVolume>
  ) => {
    if (!editingPerfume) return;
    setEditingPerfume({
      ...editingPerfume,
      volumes: editingPerfume.volumes.map((v) =>
        v.ml === ml ? { ...v, ...patch } : v
      ),
    });
  };

  const togglePopularKeyNote = (note: string) => {
    if (!editingPerfume) return;
    const exists = editingPerfume.keyNotes.includes(note);
    setEditingPerfume({
      ...editingPerfume,
      keyNotes: exists
        ? editingPerfume.keyNotes.filter((n) => n !== note)
        : [...editingPerfume.keyNotes, note],
    });
  };

  const handleOrderStatusChange = (orderId: string, status: OrderStatus) => {
    updateOrderStatusAdmin(orderId, status);
    setOrders(getAllOrdersForAdmin());
    setRegisteredUsers(getAllRegisteredUsersForAdmin());
    onOrdersUpdated?.();
  };

  const handleAddBrand = (
    rawName: string
  ): { name: string; created: boolean } | null => {
    const trimmed = rawName.trim();
    if (trimmed.length < 2) {
      setBrandFormError('Введите название бренда (минимум 2 символа).');
      return null;
    }
    const existing = (siteContent.brands || []).find(
      (b) => b.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      setBrandFormError(`Бренд «${existing}» уже есть в списке.`);
      return { name: existing, created: false };
    }
    const nextBrands = [...(siteContent.brands || []), trimmed];
    const nextContent = { ...siteContent, brands: nextBrands };
    onUpdateSiteContent(nextContent);
    setDraftContent(nextContent);
    setBrandFormError('');
    return { name: trimmed, created: true };
  };

  const handleDeleteBrand = (brandToRemove: string) => {
    const nextBrands = (siteContent.brands || []).filter(
      (b) => b !== brandToRemove
    );
    const nextContent = { ...siteContent, brands: nextBrands };
    onUpdateSiteContent(nextContent);
    setDraftContent(nextContent);
    perfumes.forEach((p) => {
      if ((p.brand || '').trim() === brandToRemove) {
        onSavePerfume({ ...p, brand: '' }, false);
      }
    });
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      siteContent,
      perfumes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rimari-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.siteContent) {
        onUpdateSiteContent(parsed.siteContent);
        setDraftContent(parsed.siteContent);
      }
      if (Array.isArray(parsed.perfumes) && parsed.perfumes.length > 0) {
        parsed.perfumes.forEach((p: Perfume) => onSavePerfume(p, true));
      }
      setBackupMessage('Резервная копия успешно восстановлена.');
    } catch {
      setBackupMessage('Ошибка чтения JSON-файла. Проверьте формат.');
    }
  };

  const adminTabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'products',
      label: `Товары (${perfumes.length})`,
      icon: <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'brands',
      label: `Бренды (${availableBrands.length})`,
      icon: <Tag className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'content',
      label: 'Тексты и фото сайта',
      icon: <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'commerce',
      label: 'Доставка и промокоды',
      icon: <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'orders',
      label: `Заказы (${orders.length})`,
      icon: <Package className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'users',
      label: `Клиенты (${registeredUsers.length})`,
      icon: <Users className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'backup',
      label: 'Резервная копия',
      icon: <Download className="w-4 h-4 shrink-0" aria-hidden="true" />,
    },
  ];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F6F2EA] py-7 sm:py-10 lg:py-12">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        {/* Top Admin Header */}
        <div className="mb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-7 border-b border-[#E2D9C8]">
          <div>
            <div className="flex flex-wrap items-center gap-4 mb-3">
              <button
                type="button"
                onClick={onBackToStore}
                className="inline-flex items-center gap-2 text-[13px] font-medium text-[#7B5640] hover:text-[#2D1A10] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Открыть витрину</span>
              </button>
              <span className="text-[#C8BAA2]" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenUserAccount}
                className="text-[13px] font-medium text-[#7B5640] hover:text-[#2D1A10] transition-colors cursor-pointer"
              >
                Личный кабинет
              </button>
            </div>

            <h1 className="font-serif text-[clamp(1.85rem,3vw,2.75rem)] leading-[1.1] font-medium text-[#2D1A10]">
              Админ-панель RIMARI
            </h1>
            <p className="mt-1.5 text-[14px] text-[#6D5445]">
              Редактируйте любые тексты, изображения, условия доставки и управляйте каталогом ароматов.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveTab('products');
                openCreatePerfume();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Добавить товар</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8 flex items-center gap-1.5 p-1.5 bg-[#EFE9DC] border border-[#E0D6C3] rounded-xl overflow-x-auto">
          {adminTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'users') {
                    setRegisteredUsers(getAllRegisteredUsersForAdmin());
                  }
                  if (tab.id === 'orders') {
                    setOrders(getAllOrdersForAdmin());
                  }
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#3B2113] text-[#FAF8F3]'
                    : 'text-[#5C4436] hover:text-[#2D1A10] hover:bg-[#E5DEC9]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PRODUCTS CRUD */}
        {activeTab === 'products' && (
          <section className="space-y-6">
            {editingPerfume ? (
              /* Product Create / Edit Form */
              <form
                onSubmit={handleSavePerfumeForm}
                className="bg-[#FAF8F3] border border-[#DFD5C3] rounded-xl p-5 sm:p-8 space-y-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5DEC9]">
                  <div>
                    <p className="text-[12px] text-[#7D6352] mb-1">
                      {isNewPerfume ? 'Новый товар в каталоге' : 'Редактирование товара'}
                    </p>
                    <h2 className="font-serif text-[28px] font-medium text-[#2D1A10]">
                      {isNewPerfume
                        ? 'Добавить новый аромат'
                        : editingPerfume.name || 'Редактирование'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingPerfume(null)}
                    className="px-4 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md cursor-pointer"
                  >
                    Отмена
                  </button>
                </div>

                {productFormError && (
                  <div
                    role="alert"
                    className="p-3.5 bg-[#F9ECEA] border border-[#DFB9B4] rounded-md text-[13px] text-[#7F2320]"
                  >
                    {productFormError}
                  </div>
                )}

                {/* Basic Fields + Image */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                          Название аромата *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingPerfume.name}
                          onChange={(e) =>
                            setEditingPerfume({
                              ...editingPerfume,
                              name: e.target.value,
                            })
                          }
                          placeholder="Например: Bois d’Ambre"
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                          Краткий подзаголовок *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingPerfume.subtitle}
                          onChange={(e) =>
                            setEditingPerfume({
                              ...editingPerfume,
                              subtitle: e.target.value,
                            })
                          }
                          placeholder="Тёплая амбра, кедр и ваниль"
                          className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        />
                      </div>
                    </div>

                    {/* Brand Selector inside Product Card */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label className="block text-[12px] font-semibold text-[#3B2113]">
                          Бренд духов
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setShowInlineBrandAdd((prev) => !prev);
                            setInlineBrandName('');
                          }}
                          className="text-[12px] font-medium text-[#7B5640] hover:text-[#2D1A10] underline underline-offset-4 cursor-pointer"
                        >
                          {showInlineBrandAdd ? 'Отменить' : '+ Новый бренд'}
                        </button>
                      </div>

                      <select
                        value={editingPerfume.brand || ''}
                        onChange={(e) =>
                          setEditingPerfume({
                            ...editingPerfume,
                            brand: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      >
                        <option value="">Без бренда</option>
                        {Array.from(
                          new Set([
                            ...availableBrands,
                            ...(editingPerfume.brand ? [editingPerfume.brand] : []),
                          ])
                        ).map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>

                      {showInlineBrandAdd && (
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            type="text"
                            value={inlineBrandName}
                            onChange={(e) => setInlineBrandName(e.target.value)}
                            placeholder="Название нового бренда..."
                            className="flex-1 px-3 py-2 text-[13px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const result = handleAddBrand(inlineBrandName);
                              if (result) {
                                setEditingPerfume({
                                  ...editingPerfume,
                                  brand: result.name,
                                });
                                setInlineBrandName('');
                                setShowInlineBrandAdd(false);
                                setBrandFormError('');
                              }
                            }}
                            className="px-3.5 py-2 text-[12px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md cursor-pointer whitespace-nowrap"
                          >
                            Добавить
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Полное описание композиции
                      </label>
                      <textarea
                        rows={3}
                        value={editingPerfume.description}
                        onChange={(e) =>
                          setEditingPerfume({
                            ...editingPerfume,
                            description: e.target.value,
                          })
                        }
                        placeholder="Расскажите о характере аромата, его звучании на коже и настроении..."
                        className="w-full p-3 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Заметка парфюмера (курсив в карточке)
                      </label>
                      <input
                        type="text"
                        value={editingPerfume.perfumerNote}
                        onChange={(e) =>
                          setEditingPerfume({
                            ...editingPerfume,
                            perfumerNote: e.target.value,
                          })
                        }
                        placeholder="Выдержка концентрата 90 дней, 24% масел."
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>

                    {/* Taxonomy Selects */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                          Семейство
                        </label>
                        <select
                          value={editingPerfume.family}
                          onChange={(e) =>
                            setEditingPerfume({
                              ...editingPerfume,
                              family: e.target.value as OlfactoryFamily,
                            })
                          }
                          className="w-full px-3 py-2.5 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        >
                          {OLFACTORY_FAMILIES.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                          Направление
                        </label>
                        <select
                          value={editingPerfume.gender}
                          onChange={(e) =>
                            setEditingPerfume({
                              ...editingPerfume,
                              gender: e.target.value as GenderTarget,
                            })
                          }
                          className="w-full px-3 py-2.5 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        >
                          <option value="Унисекс">Унисекс</option>
                          <option value="Женские">Женские</option>
                          <option value="Мужские">Мужские</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                          Концентрация
                        </label>
                        <select
                          value={editingPerfume.concentration}
                          onChange={(e) =>
                            setEditingPerfume({
                              ...editingPerfume,
                              concentration: e.target.value as Concentration,
                            })
                          }
                          className="w-full px-3 py-2.5 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        >
                          {CONCENTRATION_OPTIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                          Сезон
                        </label>
                        <select
                          value={editingPerfume.season}
                          onChange={(e) =>
                            setEditingPerfume({
                              ...editingPerfume,
                              season: e.target.value as Season,
                            })
                          }
                          className="w-full px-3 py-2.5 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        >
                          {SEASON_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                          Шлейф
                        </label>
                        <select
                          value={editingPerfume.sillage}
                          onChange={(e) =>
                            setEditingPerfume({
                              ...editingPerfume,
                              sillage: e.target.value as SillageLevel,
                            })
                          }
                          className="w-full px-3 py-2.5 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        >
                          {SILLAGE_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                          Стойкость (часов)
                        </label>
                        <input
                          type="number"
                          min={2}
                          max={24}
                          value={editingPerfume.longevityHours}
                          onChange={(e) =>
                            setEditingPerfume({
                              ...editingPerfume,
                              longevityHours: Number(e.target.value) || 8,
                            })
                          }
                          className="w-full px-3 py-2.5 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Image Upload + Preview + Presets */}
                  <div className="lg:col-span-5 space-y-4">
                    <span className="block text-[12px] font-semibold text-[#3B2113]">
                      Фотография флакона
                    </span>
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EDE6D8] border border-[#DDD3C0]">
                      <SafeImage
                        src={editingPerfume.image}
                        alt={editingPerfume.name || 'Предпросмотр'}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {uploadingImage ? 'Загрузка...' : 'Загрузить с устройства'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductImageUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#7D6352] mb-1">
                        Или выберите из студийных фото RIMARI:
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {STUDIO_PRESET_IMAGES.slice(0, 4).map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setEditingPerfume({
                                ...editingPerfume,
                                image: preset.src,
                              })
                            }
                            className={`aspect-[4/3] rounded overflow-hidden border-2 transition-colors cursor-pointer ${
                              editingPerfume.image === preset.src
                                ? 'border-[#3B2113]'
                                : 'border-transparent opacity-80 hover:opacity-100'
                            }`}
                            title={preset.label}
                          >
                            <SafeImage
                              src={preset.src}
                              alt={preset.label}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#7D6352] mb-1">
                        Прямой URL изображения:
                      </label>
                      <input
                        type="text"
                        value={editingPerfume.image}
                        onChange={(e) =>
                          setEditingPerfume({
                            ...editingPerfume,
                            image: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-[12px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                  </div>
                </div>

                {/* Olfactory Pyramid & Filter Key Notes */}
                <div className="pt-6 border-t border-[#E5DEC9] space-y-4">
                  <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                    Пирамида нот и фильтры
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Верхние ноты (через запятую)
                      </label>
                      <input
                        type="text"
                        value={topNotesText}
                        onChange={(e) => setTopNotesText(e.target.value)}
                        placeholder="Бергамот, Кардамон"
                        className="w-full px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Ноты сердца (через запятую)
                      </label>
                      <input
                        type="text"
                        value={heartNotesText}
                        onChange={(e) => setHeartNotesText(e.target.value)}
                        placeholder="Ирис, Шафран"
                        className="w-full px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Базовые ноты (через запятую)
                      </label>
                      <input
                        type="text"
                        value={baseNotesText}
                        onChange={(e) => setBaseNotesText(e.target.value)}
                        placeholder="Сандал, Ваниль, Амбра"
                        className="w-full px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-[12px] font-semibold text-[#3B2113] mb-2">
                      Ключевые ноты для фильтра в каталоге:
                    </span>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {POPULAR_NOTES.map((note) => {
                        const active = editingPerfume.keyNotes.includes(note);
                        return (
                          <button
                            key={note}
                            type="button"
                            onClick={() => togglePopularKeyNote(note)}
                            className={`px-2.5 py-1 text-[12px] rounded-md border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#3B2113] text-[#FAF8F3] border-[#3B2113]'
                                : 'bg-[#F6F2EA] text-[#4E382B] border-[#DDD3C0]'
                            }`}
                          >
                            {note}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={customKeyNotesText}
                      onChange={(e) => setCustomKeyNotesText(e.target.value)}
                      placeholder="Дополнительные ключевые ноты через запятую (необязательно)"
                      className="w-full px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                    />
                  </div>
                </div>

                {/* Volumes & Pricing */}
                <div className="pt-6 border-t border-[#E5DEC9] space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                      Объёмы и цены (сум)
                    </h3>
                    {!editingPerfume.inStock && (
                      <span className="text-[12px] text-[#8A3B35]">
                        Товар не в наличии — установка цен скрыта
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                    {editingPerfume.volumes.map((vol) => {
                      const canSetPrice = editingPerfume.inStock && vol.inStock;
                      return (
                        <div
                          key={vol.ml}
                          className="p-3.5 bg-[#F6F2EA] border border-[#E2D9C8] rounded-lg space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[15px] text-[#2D1A10] tabular-nums">
                              {vol.ml} мл
                            </span>
                            <label className="flex items-center gap-1.5 text-[11px] text-[#4E382B] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={vol.inStock}
                                disabled={!editingPerfume.inStock}
                                onChange={(e) =>
                                  handleUpdateVolume(vol.ml, {
                                    inStock: e.target.checked,
                                  })
                                }
                                className="w-4 h-4 accent-[#3B2113] disabled:opacity-50"
                              />
                              <span>В наличии</span>
                            </label>
                          </div>
                          {canSetPrice ? (
                            <div>
                              <label className="block text-[11px] text-[#7D6352] mb-1">
                                Цена, сум
                              </label>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={vol.price === 0 ? '' : String(vol.price)}
                                placeholder="0"
                                onChange={(e) => {
                                  const digits = e.target.value.replace(/\D/g, '');
                                  handleUpdateVolume(vol.ml, {
                                    price: digits ? Number(digits) : 0,
                                  });
                                }}
                                className="w-full px-3 py-2 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md tabular-nums"
                              />
                            </div>
                          ) : (
                            <div className="px-3 py-2 text-[12px] text-[#8A7768] bg-[#EFE9DC]/70 border border-[#E2D9C8] rounded-md">
                              Нет в наличии
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Status Flags */}
                <div className="pt-5 border-t border-[#E5DEC9] flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 text-[14px] text-[#2D1A10] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingPerfume.inStock}
                      onChange={(e) =>
                        setEditingPerfume({
                          ...editingPerfume,
                          inStock: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#3B2113]"
                    />
                    <span>Товар доступен к покупке</span>
                  </label>

                  <label className="flex items-center gap-2 text-[14px] text-[#2D1A10] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPerfume.isNew)}
                      onChange={(e) =>
                        setEditingPerfume({
                          ...editingPerfume,
                          isNew: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#3B2113]"
                    />
                    <span>Отметка «Новинка»</span>
                  </label>

                  <label className="flex items-center gap-2 text-[14px] text-[#2D1A10] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPerfume.isLimited)}
                      onChange={(e) =>
                        setEditingPerfume({
                          ...editingPerfume,
                          isLimited: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#3B2113]"
                    />
                    <span>Отметка «Лимитированный»</span>
                  </label>

                  <label className="flex items-center gap-2 text-[14px] text-[#2D1A10] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingPerfume.isSale)}
                      onChange={(e) =>
                        setEditingPerfume({
                          ...editingPerfume,
                          isSale: e.target.checked,
                        })
                      }
                      className="w-4 h-4 accent-[#3B2113]"
                    />
                    <span>Отметка «Акция»</span>
                  </label>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {isNewPerfume
                        ? 'Опубликовать товар на сайте'
                        : 'Сохранить изменения'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingPerfume(null)}
                    className="px-5 py-3 text-[14px] font-medium bg-[#EFE9DC] text-[#3B2113] hover:bg-[#E4DAC7] rounded-md transition-colors cursor-pointer"
                  >
                    Отмена
                  </button>
                </div>
              </form>
            ) : (
              /* Product List Management Table / Cards */
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="w-4 h-4 text-[#8C7261] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      placeholder="Найти товар в каталоге..."
                      className="w-full pl-9 pr-3 py-2.5 text-[14px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={openCreatePerfume}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Новый аромат</span>
                  </button>
                </div>

                <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl divide-y divide-[#EAE2D2]">
                  {filteredPerfumes.map((perfume) => {
                    const minPrice = Math.min(...perfume.volumes.map((v) => v.price));
                    return (
                      <div
                        key={perfume.id}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-20 h-15 rounded-md overflow-hidden bg-[#EDE6D8] shrink-0">
                            <SafeImage
                              src={perfume.image}
                              alt={perfume.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[12px] text-[#7D6352] truncate">
                              {perfume.brand ? `${perfume.brand} · ` : ''}
                              {perfume.family} · {perfume.gender} · {perfume.concentration}
                              {perfume.isSale ? ' · Акция' : ''}
                              {perfume.isNew ? ' · Новинка' : ''}
                              {perfume.isLimited ? ' · Лимитированный' : ''}
                            </div>
                            <h3 className="font-serif text-[21px] font-semibold text-[#2D1A10] truncate">
                              {perfume.name}
                            </h3>
                            <div className="text-[13px] text-[#5D4435] tabular-nums">
                              {perfume.inStock
                                ? `от ${formatPriceRub(minPrice)} · В наличии`
                                : 'Нет в наличии'}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onSavePerfume(
                                { ...perfume, inStock: !perfume.inStock },
                                false
                              )
                            }
                            className="px-3 py-1.5 text-[12px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors cursor-pointer"
                          >
                            {perfume.inStock ? 'Скрыть наличие' : 'Вернуть в наличие'}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditPerfume(perfume)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Изменить</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => duplicatePerfume(perfume)}
                            title="Дублировать товар"
                            aria-label={`Дублировать ${perfume.name}`}
                            className="p-2 text-[#5D4435] hover:bg-[#EFE9DC] rounded-md transition-colors cursor-pointer"
                          >
                            <Copy className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeletePerfume(perfume.id)}
                            title="Удалить товар"
                            aria-label={`Удалить ${perfume.name}`}
                            className="p-2 text-[#8A3B35] hover:bg-[#F9ECEA] rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

        {/* TAB 1B: BRANDS MANAGEMENT */}
        {activeTab === 'brands' && (
          <section className="max-w-3xl space-y-6">
            <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="font-serif text-[26px] font-medium text-[#2D1A10] mb-1">
                  Бренды духов
                </h2>
                <p className="text-[13px] text-[#7A6050]">
                  Добавляйте бренды парфюмерии — они сразу появятся в выборе при редактировании карточки товара и в мобильном меню «Поиск».
                </p>
              </div>

              {brandFormError && (
                <div
                  role="alert"
                  className="p-3 bg-[#F9ECEA] border border-[#DFB9B4] rounded-md text-[13px] text-[#7F2320]"
                >
                  {brandFormError}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const result = handleAddBrand(newBrandName);
                  if (result?.created) {
                    setNewBrandName('');
                  }
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="text"
                  value={newBrandName}
                  onChange={(e) => {
                    setNewBrandName(e.target.value);
                    if (brandFormError) setBrandFormError('');
                  }}
                  placeholder="Например: Tom Ford, Byredo, Creed..."
                  className="flex-1 px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Добавить бренд</span>
                </button>
              </form>

              <div className="pt-2 border-t border-[#EAE2D2]">
                {availableBrands.length === 0 ? (
                  <p className="py-4 text-[14px] text-[#7D6352]">
                    Список брендов пуст. Добавьте первый бренд выше.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EAE2D2]">
                    {availableBrands.map((brand) => {
                      const productCount = perfumes.filter(
                        (p) => (p.brand || '').trim() === brand
                      ).length;
                      return (
                        <div
                          key={brand}
                          className="py-3.5 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0">
                            <div className="text-[15px] font-medium text-[#2D1A10] truncate">
                              {brand}
                            </div>
                            <div className="text-[12px] text-[#7D6352] tabular-nums">
                              Ароматов в каталоге: {productCount}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteBrand(brand)}
                            aria-label={`Удалить бренд ${brand}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#8A3B35] hover:bg-[#F9ECEA] rounded-md transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            <span>Удалить</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: SITE CONTENT CMS */}
        {activeTab === 'content' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Sub-navigation of site zones */}
            <aside className="lg:col-span-3 bg-[#EFE9DC]/70 border border-[#E2D9C8] rounded-xl p-3 space-y-1">
              {[
                { id: 'hero', label: 'Главный баннер и факты' },
                { id: 'header', label: 'Шапка и бренд' },
                { id: 'catalog', label: 'Заголовок каталога' },
                { id: 'atelier', label: 'Раздел «Ателье»' },
                { id: 'footer', label: 'Подвал и контакты' },
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() =>
                    setContentSection(
                      sec.id as 'header' | 'hero' | 'catalog' | 'atelier' | 'footer'
                    )
                  }
                  className={`w-full text-left px-3.5 py-2.5 text-[13px] font-medium rounded-lg transition-colors cursor-pointer ${
                    contentSection === sec.id
                      ? 'bg-[#3B2113] text-[#FAF8F3]'
                      : 'text-[#4E382B] hover:bg-[#E5DEC9]'
                  }`}
                >
                  {sec.label}
                </button>
              ))}
            </aside>

            {/* Zone Form Editor */}
            <form
              onSubmit={handleSaveContent}
              className="lg:col-span-9 bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 sm:p-8 space-y-6"
            >
              {contentSection === 'header' && (
                <div className="space-y-5">
                  <h2 className="font-serif text-[26px] font-medium text-[#2D1A10]">
                    Шапка сайта и название бренда
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Название бренда (словесный знак)
                      </label>
                      <input
                        type="text"
                        value={draftContent.brandName}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            brandName: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Подпись бренда
                      </label>
                      <input
                        type="text"
                        value={draftContent.brandTagline}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            brandTagline: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-[#EAE2D2]">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Пункт 1
                      </label>
                      <input
                        type="text"
                        value={draftContent.navLabels.collection}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            navLabels: {
                              ...draftContent.navLabels,
                              collection: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Пункт 2
                      </label>
                      <input
                        type="text"
                        value={draftContent.navLabels.atelier}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            navLabels: {
                              ...draftContent.navLabels,
                              atelier: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Пункт 3
                      </label>
                      <input
                        type="text"
                        value={draftContent.navLabels.wishlist}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            navLabels: {
                              ...draftContent.navLabels,
                              wishlist: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Пункт 4
                      </label>
                      <input
                        type="text"
                        value={draftContent.navLabels.account}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            navLabels: {
                              ...draftContent.navLabels,
                              account: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                  </div>
                </div>
              )}

              {contentSection === 'hero' && (
                <div className="space-y-5">
                  <h2 className="font-serif text-[26px] font-medium text-[#2D1A10]">
                    Главный баннер и факты бренда
                  </h2>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                      Главный заголовок (H1)
                    </label>
                    <input
                      type="text"
                      value={draftContent.hero.title}
                      onChange={(e) =>
                        setDraftContent({
                          ...draftContent,
                          hero: { ...draftContent.hero, title: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                      Подзаголовок / описание
                    </label>
                    <textarea
                      rows={3}
                      value={draftContent.hero.description}
                      onChange={(e) =>
                        setDraftContent({
                          ...draftContent,
                          hero: {
                            ...draftContent.hero,
                            description: e.target.value,
                          },
                        })
                      }
                      className="w-full p-3 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Текст главной кнопки
                      </label>
                      <input
                        type="text"
                        value={draftContent.hero.primaryCta}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            hero: {
                              ...draftContent.hero,
                              primaryCta: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Текст второй ссылки
                      </label>
                      <input
                        type="text"
                        value={draftContent.hero.secondaryCta}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            hero: {
                              ...draftContent.hero,
                              secondaryCta: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                  </div>

                  {/* Hero Image */}
                  <div className="pt-3 border-t border-[#EAE2D2] space-y-3">
                    <span className="block text-[12px] font-semibold text-[#3B2113]">
                      Фотография главного баннера
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-5 aspect-[4/3] rounded-lg overflow-hidden bg-[#EDE6D8]">
                        <SafeImage
                          src={draftContent.hero.image}
                          alt="Баннер"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="sm:col-span-7 space-y-3">
                        <label className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md cursor-pointer">
                          <ImagePlus className="w-4 h-4" aria-hidden="true" />
                          <span>Загрузить новое фото</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleSiteImageUpload(e, 'hero')}
                            className="sr-only"
                          />
                        </label>
                        <input
                          type="text"
                          value={draftContent.hero.image}
                          onChange={(e) =>
                            setDraftContent({
                              ...draftContent,
                              hero: {
                                ...draftContent.hero,
                                image: e.target.value,
                              },
                            })
                          }
                          placeholder="URL изображения"
                          className="w-full px-3 py-2 text-[12px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {contentSection === 'catalog' && (
                <div className="space-y-5">
                  <h2 className="font-serif text-[26px] font-medium text-[#2D1A10]">
                    Заголовки каталога и примечания
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Надзаголовок раздела
                      </label>
                      <input
                        type="text"
                        value={draftContent.catalog.eyebrow}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            catalog: {
                              ...draftContent.catalog,
                              eyebrow: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Заголовок раздела
                      </label>
                      <input
                        type="text"
                        value={draftContent.catalog.title}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            catalog: {
                              ...draftContent.catalog,
                              title: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                      Текст о сэмплах в карточке товара
                    </label>
                    <input
                      type="text"
                      value={draftContent.catalog.sampleNote}
                      onChange={(e) =>
                        setDraftContent({
                          ...draftContent,
                          catalog: {
                            ...draftContent.catalog,
                            sampleNote: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                    />
                  </div>
                </div>
              )}

              {contentSection === 'atelier' && (
                <div className="space-y-5">
                  <h2 className="font-serif text-[26px] font-medium text-[#2D1A10]">
                    Раздел «Парфюмерный дом / Ателье»
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Надзаголовок
                      </label>
                      <input
                        type="text"
                        value={draftContent.atelier.eyebrow}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            atelier: {
                              ...draftContent.atelier,
                              eyebrow: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Заголовок раздела
                      </label>
                      <input
                        type="text"
                        value={draftContent.atelier.title}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            atelier: {
                              ...draftContent.atelier,
                              title: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                      Описание раздела
                    </label>
                    <textarea
                      rows={3}
                      value={draftContent.atelier.description}
                      onChange={(e) =>
                        setDraftContent({
                          ...draftContent,
                          atelier: {
                            ...draftContent.atelier,
                            description: e.target.value,
                          },
                        })
                      }
                      className="w-full p-3 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                    />
                  </div>

                  <div className="pt-3 border-t border-[#EAE2D2] space-y-3">
                    <span className="block text-[12px] font-semibold text-[#3B2113]">
                      Фотография ателье
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-5 aspect-[16/9] rounded-lg overflow-hidden bg-[#EDE6D8]">
                        <SafeImage
                          src={draftContent.atelier.image}
                          alt="Ателье"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="sm:col-span-7 space-y-3">
                        <label className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md cursor-pointer">
                          <ImagePlus className="w-4 h-4" aria-hidden="true" />
                          <span>Загрузить фото ателье</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleSiteImageUpload(e, 'atelier')}
                            className="sr-only"
                          />
                        </label>
                        <input
                          type="text"
                          value={draftContent.atelier.image}
                          onChange={(e) =>
                            setDraftContent({
                              ...draftContent,
                              atelier: {
                                ...draftContent.atelier,
                                image: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 text-[12px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EAE2D2] space-y-4">
                    <span className="block text-[12px] font-semibold text-[#3B2113]">
                      Три принципа ателье
                    </span>
                    {draftContent.atelier.pillars.map((pillar, idx) => (
                      <div
                        key={idx}
                        className="p-4 bg-[#F6F2EA] border border-[#E2D9C8] rounded-lg space-y-2.5"
                      >
                        <input
                          type="text"
                          value={pillar.title}
                          onChange={(e) => {
                            const next = [...draftContent.atelier.pillars];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setDraftContent({
                              ...draftContent,
                              atelier: { ...draftContent.atelier, pillars: next },
                            });
                          }}
                          className="w-full px-3 py-2 text-[14px] font-medium bg-[#FAF8F3] border border-[#DDD3C0] rounded-md"
                        />
                        <textarea
                          rows={2}
                          value={pillar.description}
                          onChange={(e) => {
                            const next = [...draftContent.atelier.pillars];
                            next[idx] = {
                              ...next[idx],
                              description: e.target.value,
                            };
                            setDraftContent({
                              ...draftContent,
                              atelier: { ...draftContent.atelier, pillars: next },
                            });
                          }}
                          className="w-full p-2.5 text-[13px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {contentSection === 'footer' && (
                <div className="space-y-5">
                  <h2 className="font-serif text-[26px] font-medium text-[#2D1A10]">
                    Подвал сайта, доставка и телефон
                  </h2>

                  <div>
                    <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                      Описание бренда в подвале
                    </label>
                    <textarea
                      rows={2}
                      value={draftContent.footer.description}
                      onChange={(e) =>
                        setDraftContent({
                          ...draftContent,
                          footer: {
                            ...draftContent.footer,
                            description: e.target.value,
                          },
                        })
                      }
                      className="w-full p-3 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-semibold text-[#3B2113]">
                        Строки доставки и режима работы
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent({
                            ...draftContent,
                            footer: {
                              ...draftContent.footer,
                              boutiques: [...draftContent.footer.boutiques, ''],
                            },
                          })
                        }
                        className="text-[12px] font-medium text-[#3B2113] underline underline-offset-4 cursor-pointer"
                      >
                        + Добавить строку
                      </button>
                    </div>
                    {draftContent.footer.boutiques.map((b, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input
                          type="text"
                          value={b}
                          onChange={(e) => {
                            const next = [...draftContent.footer.boutiques];
                            next[idx] = e.target.value;
                            setDraftContent({
                              ...draftContent,
                              footer: { ...draftContent.footer, boutiques: next },
                            });
                          }}
                          className="flex-1 px-3 py-2 text-[13px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = draftContent.footer.boutiques.filter(
                              (_, i) => i !== idx
                            );
                            setDraftContent({
                              ...draftContent,
                              footer: { ...draftContent.footer, boutiques: next },
                            });
                          }}
                          aria-label="Удалить адрес"
                          className="px-2.5 text-[#8A3B35] hover:bg-[#F9ECEA] rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Телефон
                      </label>
                      <input
                        type="text"
                        value={draftContent.footer.phone}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            footer: {
                              ...draftContent.footer,
                              phone: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                        Строка копирайта
                      </label>
                      <input
                        type="text"
                        value={draftContent.footer.copyright}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            footer: {
                              ...draftContent.footer,
                              copyright: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-5 border-t border-[#E5DEC9] flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>Сохранить изменения на сайте</span>
                </button>
                {contentSavedBanner && (
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3B2113]">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Изменения применены к сайту</span>
                  </span>
                )}
              </div>
            </form>
          </section>
        )}

        {/* TAB 3: COMMERCE SETTINGS */}
        {activeTab === 'commerce' && (
          <form
            onSubmit={handleSaveContent}
            className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 sm:p-8 max-w-3xl space-y-6"
          >
            <div>
              <h2 className="font-serif text-[26px] font-medium text-[#2D1A10] mb-1">
                Условия доставки и промокоды
              </h2>
              <p className="text-[13px] text-[#7A6050]">
                Эти параметры сразу действуют в корзине и при расчёте итоговой суммы заказа.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                  Порог бесплатной доставки (сум)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={
                    draftContent.commerce.freeShippingThreshold === 0
                      ? ''
                      : String(draftContent.commerce.freeShippingThreshold)
                  }
                  placeholder="0"
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    setDraftContent({
                      ...draftContent,
                      commerce: {
                        ...draftContent.commerce,
                        freeShippingThreshold: digits ? Number(digits) : 0,
                      },
                    });
                  }}
                  className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                  Стоимость обычной доставки (сум)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={
                    draftContent.commerce.standardShippingCost === 0
                      ? ''
                      : String(draftContent.commerce.standardShippingCost)
                  }
                  placeholder="0"
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    setDraftContent({
                      ...draftContent,
                      commerce: {
                        ...draftContent.commerce,
                        standardShippingCost: digits ? Number(digits) : 0,
                      },
                    });
                  }}
                  className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                  Активный промокод
                </label>
                <input
                  type="text"
                  value={draftContent.commerce.promoCode}
                  onChange={(e) =>
                    setDraftContent({
                      ...draftContent,
                      commerce: {
                        ...draftContent.commerce,
                        promoCode: e.target.value.toUpperCase(),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#3B2113] mb-1.5">
                  Скидка по промокоду (%)
                </label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={draftContent.commerce.promoDiscountPercent}
                  onChange={(e) =>
                    setDraftContent({
                      ...draftContent,
                      commerce: {
                        ...draftContent.commerce,
                        promoDiscountPercent: Math.min(
                          90,
                          Math.max(1, Number(e.target.value) || 10)
                        ),
                      },
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-[14px] bg-[#F6F2EA] border border-[#DDD3C0] rounded-md tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 text-[14px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Сохранить настройки</span>
              </button>
              {contentSavedBanner && (
                <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#3B2113]">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Настройки обновлены</span>
                </span>
              )}
            </div>
          </form>
        )}

        {/* TAB 4: ORDERS */}
        {activeTab === 'orders' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-[28px] font-medium text-[#2D1A10]">
                Заказы покупателей
              </h2>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="px-3.5 py-2 text-[13px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md"
              >
                <option value="Все">Все статусы ({orders.length})</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-10 text-center text-[14px] text-[#6D5445]">
                Заказов с таким статусом пока нет.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map(({ order, customerEmail }) => (
                  <article
                    key={order.id}
                    className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[#EAE2D2]">
                      <div className="text-[13px]">
                        <span className="font-semibold text-[#2D1A10] tabular-nums">
                          Заказ #{order.id}
                        </span>
                        <span className="mx-2 text-[#967E6E]">·</span>
                        <span className="text-[#6D5445]">{order.createdAt}</span>
                        <span className="mx-2 text-[#967E6E]">·</span>
                        <span className="text-[#6D5445]">
                          {order.recipientName} ({customerEmail})
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[16px] font-semibold text-[#2D1A10] tabular-nums">
                          {formatPriceRub(order.total)}
                        </span>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className={`px-3 py-1.5 text-[12px] font-medium rounded-md cursor-pointer border ${
                            order.status === 'Отменён'
                              ? 'bg-[#F5E8E6] border-[#DFB9B3] text-[#8A2E25]'
                              : order.status === 'Доставлен'
                                ? 'bg-[#E9EFE4] border-[#C5D5B9] text-[#2B4D21]'
                                : 'bg-[#EFE9DC] border-[#D8CEB8] text-[#2D1A10]'
                          }`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="text-[13px] text-[#5D4435] space-y-1">
                      <div>
                        Состав:{' '}
                        {order.items
                          .map((i) => `${i.name} (${i.volumeMl} мл × ${i.quantity})`)
                          .join(', ')}
                      </div>
                      <div>
                        Доставка: {order.deliveryMethod} · {order.shippingAddress} ·{' '}
                        {order.recipientPhone}
                      </div>
                      {order.referralPromoCodeUsed && (
                        <div className="text-[12px] text-[#6D5445]">
                          Промокод друга:{' '}
                          <span className="font-mono font-medium text-[#3B2113]">
                            {order.referralPromoCodeUsed}
                          </span>{' '}
                          ·{' '}
                          {order.referralRewardCredited
                            ? 'Бонус 10% начислен владельцу'
                            : order.status === 'Отменён'
                              ? 'Заказ отменён — бонус не начисляется'
                              : 'Бонус 10% начислится после статуса «Доставлен»'}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 5: REGISTERED USERS */}
        {activeTab === 'users' && (
          <section className="space-y-6">
            {selectedUser ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedUserId(null)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Ко всем клиентам</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisteredUsers(getAllRegisteredUsersForAdmin())}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium bg-[#FAF8F3] border border-[#DDD3C0] hover:border-[#8C6D58] text-[#3B2113] rounded-md transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Обновить данные</span>
                  </button>
                </div>

                {/* Client Header Card */}
                <div className="bg-[#3B2113] text-[#EAE7D1] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="text-[12px] text-[#CBBFA8] mb-1">
                      Зарегистрирован: {selectedUser.createdAt}
                    </div>
                    <h2 className="font-serif text-[28px] sm:text-[32px] font-medium text-[#FAF8F3] leading-tight">
                      {selectedUser.name}
                    </h2>
                    <p className="mt-1 text-[14px] text-[#DFD5BE]">
                      {selectedUser.email}
                    </p>
                  </div>
                  <div className="md:text-right border-t md:border-t-0 md:border-l border-[#593724] pt-4 md:pt-0 md:pl-8 shrink-0">
                    <div className="text-[12px] text-[#CBBFA8]">Бонусный баланс</div>
                    <div className="text-[22px] font-semibold text-[#FAF8F3] tabular-nums">
                      {formatPriceRub(selectedUser.bonusPoints)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Personal Info Filled in Profile */}
                  <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 space-y-4">
                    <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                      Личные данные
                    </h3>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
                      <div>
                        <dt className="text-[12px] text-[#7D6352]">Имя и фамилия</dt>
                        <dd className="font-medium text-[#2D1A10] mt-0.5">
                          {selectedUser.name}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-[#7D6352]">Электронная почта</dt>
                        <dd className="font-medium text-[#2D1A10] mt-0.5 break-all">
                          {selectedUser.email}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-[#7D6352]">Номер телефона</dt>
                        <dd className="font-medium text-[#2D1A10] mt-0.5 tabular-nums">
                          {selectedUser.phone ? selectedUser.phone : 'Не указан'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-[#7D6352]">Дата рождения</dt>
                        <dd className="font-medium text-[#2D1A10] mt-0.5 tabular-nums">
                          {selectedUser.birthday ? selectedUser.birthday : 'Не указана'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[12px] text-[#7D6352]">ID профиля</dt>
                        <dd className="font-mono text-[12px] text-[#6D5445] mt-1">
                          {selectedUser.id}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Olfactory Preferences */}
                  <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 space-y-4">
                    <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                      Ольфакторный профиль
                    </h3>
                    <dl className="space-y-3 text-[14px]">
                      <div>
                        <dt className="text-[12px] text-[#7D6352]">Любимые семейства</dt>
                        <dd className="font-medium text-[#2D1A10] mt-0.5">
                          {selectedUser.preferences.favoriteFamilies.length > 0
                            ? selectedUser.preferences.favoriteFamilies.join(', ')
                            : 'Не выбраны'}
                        </dd>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <dt className="text-[12px] text-[#7D6352]">Шлейф</dt>
                          <dd className="font-medium text-[#2D1A10] mt-0.5">
                            {selectedUser.preferences.preferredSillage}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[12px] text-[#7D6352]">Направление</dt>
                          <dd className="font-medium text-[#2D1A10] mt-0.5">
                            {selectedUser.preferences.preferredGender}
                          </dd>
                        </div>
                      </div>
                    </dl>
                  </div>

                  {/* Saved Addresses */}
                  <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 space-y-4">
                    <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                      Сохранённые адреса ({selectedUser.addresses.length})
                    </h3>
                    {selectedUser.addresses.length === 0 ? (
                      <p className="text-[14px] text-[#7D6352]">
                        Адреса доставки пока не заполнены.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedUser.addresses.map((addr) => (
                          <div
                            key={addr.id}
                            className="p-3.5 bg-[#F6F2EA] border border-[#E2D9C8] rounded-lg text-[13px] space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#2D1A10]">
                                {addr.label}
                              </span>
                              {addr.isDefault && (
                                <span className="text-[11px] font-medium text-[#3B2113]">
                                  Основной адрес
                                </span>
                              )}
                            </div>
                            <div className="text-[#4E382B]">
                              {addr.city}, {addr.street}
                              {addr.apartment ? `, ${addr.apartment}` : ''}
                              {addr.postalCode ? ` (${addr.postalCode})` : ''}
                            </div>
                            {addr.comment && (
                              <div className="text-[12px] text-[#7A6050]">
                                Комментарий: {addr.comment}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Wishlist */}
                  <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 space-y-4">
                    <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                      Избранные ароматы ({selectedUser.wishlist.length})
                    </h3>
                    {selectedUser.wishlist.length === 0 ? (
                      <p className="text-[14px] text-[#7D6352]">
                        В избранном пока нет ароматов.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[#EAE2D2]">
                        {selectedUser.wishlist.map((pid) => {
                          const found = perfumes.find((p) => p.id === pid);
                          return (
                            <li
                              key={pid}
                              className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-[14px]"
                            >
                              <span className="font-medium text-[#2D1A10]">
                                {found ? found.name : pid}
                              </span>
                              {found && (
                                <span className="text-[12px] text-[#7D6352]">
                                  {found.family}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Referral Program Stats & Invited Buyers */}
                {(() => {
                  const referralRecords = selectedUser.referrals || [];
                  const uniqueReferralPeople = new Set(
                    referralRecords.map(
                      (r) => r.buyerUserId || r.buyerEmail || r.buyerName
                    )
                  ).size;

                  return (
                    <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#EAE2D2]">
                        <div>
                          <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                            Привлечённые покупки по промокоду
                          </h3>
                          <p className="text-[13px] text-[#6D5445] mt-1">
                            Персональный промокод клиента:{' '}
                            <span className="font-mono font-semibold text-[#3B2113]">
                              {selectedUser.referralPromoCode || 'Не присвоен'}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-6 text-[13px] tabular-nums">
                          <div>
                            <span className="block text-[11px] text-[#7D6352]">
                              Привлечено к успешной покупке
                            </span>
                            <span className="text-[16px] font-semibold text-[#2D1A10]">
                              {uniqueReferralPeople} чел. ({referralRecords.length} зак.)
                            </span>
                          </div>
                          <div>
                            <span className="block text-[11px] text-[#7D6352]">
                              Начислено по промокоду
                            </span>
                            <span className="text-[16px] font-semibold text-[#3B2113]">
                              {formatPriceRub(selectedUser.referralEarnings || 0)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {referralRecords.length === 0 ? (
                        <p className="text-[14px] text-[#7D6352]">
                          По промокоду этого клиента ещё не было доставленных покупок.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          <p className="text-[12px] text-[#7A6050]">
                            Нажмите на покупателя, чтобы открыть его профиль:
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {referralRecords.map((ref) => {
                              const buyerExists =
                                Boolean(ref.buyerUserId) &&
                                registeredUsers.some((u) => u.id === ref.buyerUserId);

                              if (buyerExists && ref.buyerUserId) {
                                return (
                                  <button
                                    key={ref.id}
                                    type="button"
                                    onClick={() => {
                                      setRegisteredUsers(getAllRegisteredUsersForAdmin());
                                      setSelectedUserId(ref.buyerUserId);
                                    }}
                                    className="text-left p-4 bg-[#F6F2EA] border border-[#E2D9C8] hover:border-[#8C6D58] rounded-lg transition-colors space-y-1.5 cursor-pointer"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <div className="text-[14px] font-semibold text-[#2D1A10]">
                                          {ref.buyerName}
                                        </div>
                                        <div className="text-[12px] text-[#6D5445] break-all">
                                          {ref.buyerEmail}
                                        </div>
                                      </div>
                                      <span className="text-[12px] font-medium text-[#3B2113] shrink-0">
                                        Открыть профиль →
                                      </span>
                                    </div>
                                    <div className="pt-1.5 border-t border-[#E6DEC9] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5D4435] tabular-nums">
                                      <span>
                                        Заказ #{ref.orderId} · {ref.orderDate}
                                      </span>
                                      <span className="font-semibold text-[#3B2113]">
                                        Покупка {formatPriceRub(ref.purchaseAmount)} · +{formatPriceRub(ref.rewardAmount)}
                                      </span>
                                    </div>
                                  </button>
                                );
                              }

                              return (
                                <div
                                  key={ref.id}
                                  className="p-4 bg-[#F6F2EA] border border-[#E2D9C8] rounded-lg space-y-1.5"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div>
                                      <div className="text-[14px] font-semibold text-[#2D1A10]">
                                        {ref.buyerName}
                                      </div>
                                      <div className="text-[12px] text-[#6D5445] break-all">
                                        {ref.buyerEmail}
                                      </div>
                                    </div>
                                    <span className="text-[11px] text-[#7D6352] shrink-0">
                                      Гостевой заказ
                                    </span>
                                  </div>
                                  <div className="pt-1.5 border-t border-[#E6DEC9] flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5D4435] tabular-nums">
                                    <span>
                                      Заказ #{ref.orderId} · {ref.orderDate}
                                    </span>
                                    <span className="font-semibold text-[#3B2113]">
                                      Покупка {formatPriceRub(ref.purchaseAmount)} · +{formatPriceRub(ref.rewardAmount)}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* User Orders */}
                <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 space-y-4">
                  <h3 className="font-serif text-[22px] font-medium text-[#2D1A10]">
                    Заказы клиента ({selectedUser.orders.length})
                  </h3>
                  {selectedUser.orders.length === 0 ? (
                    <p className="text-[14px] text-[#7D6352]">
                      У этого клиента пока нет оформленных заказов.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {selectedUser.orders.map((order) => (
                        <div
                          key={order.id}
                          className="p-4 bg-[#F6F2EA] border border-[#E2D9C8] rounded-lg space-y-2 text-[13px]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-semibold text-[#2D1A10] tabular-nums">
                                Заказ #{order.id}
                              </span>
                              <span className="mx-2 text-[#967E6E]">·</span>
                              <span className="text-[#6D5445]">{order.createdAt}</span>
                              <span className="mx-2 text-[#967E6E]">·</span>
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
                            <span className="font-semibold text-[#2D1A10] tabular-nums">
                              {formatPriceRub(order.total)}
                            </span>
                          </div>
                          <div className="text-[#5D4435]">
                            {order.items
                              .map((i) => `${i.name} (${i.volumeMl} мл × ${i.quantity})`)
                              .join(', ')}
                          </div>
                          <div className="text-[12px] text-[#7A6050]">
                            Получатель: {order.recipientName}, {order.recipientPhone} · Адрес: {order.shippingAddress}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-[28px] font-medium text-[#2D1A10]">
                      Зарегистрированные клиенты
                    </h2>
                    <p className="text-[13px] text-[#7A6050] mt-0.5">
                      Нажмите на карточку клиента, чтобы посмотреть все заполненные им данные.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative w-full sm:w-72">
                      <Search
                        className="w-4 h-4 text-[#8C7261] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Поиск по имени, почте, телефону..."
                        className="w-full pl-9 pr-3 py-2 text-[13px] bg-[#FAF8F3] border border-[#DDD3C0] rounded-md text-[#2D1A10] focus:border-[#3B2113] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setRegisteredUsers(getAllRegisteredUsersForAdmin())}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Обновить</span>
                    </button>
                  </div>
                </div>

                {filteredUsers.length === 0 ? (
                  <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-10 text-center text-[14px] text-[#6D5445]">
                    Зарегистрированных клиентов не найдено.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredUsers.map((client) => {
                      const uniqueReferred = new Set(
                        (client.referrals || []).map(
                          (r) => r.buyerUserId || r.buyerEmail || r.buyerName
                        )
                      ).size;

                      return (
                        <button
                          key={client.id}
                          type="button"
                          onClick={() => setSelectedUserId(client.id)}
                          className="text-left bg-[#FAF8F3] border border-[#E2D9C8] hover:border-[#8C6D58] rounded-xl p-5 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
                        >
                          <div className="space-y-2 w-full">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="font-serif text-[22px] font-semibold text-[#2D1A10] leading-snug">
                                  {client.name}
                                </h3>
                                <div className="text-[13px] text-[#6D5445] break-all">
                                  {client.email}
                                </div>
                              </div>
                              <span className="text-[12px] text-[#7D6352] shrink-0">
                                с {client.createdAt}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-2 text-[13px]">
                              <div>
                                <span className="block text-[11px] text-[#876E5D]">Телефон</span>
                                <span className="font-medium text-[#2D1A10] tabular-nums">
                                  {client.phone || 'Не указан'}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[11px] text-[#876E5D]">Дата рождения</span>
                                <span className="font-medium text-[#2D1A10] tabular-nums">
                                  {client.birthday || 'Не указана'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-[#EAE2D2] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#6D5445] w-full tabular-nums">
                            <span>
                              Заказов: {client.orders.length} · Привлечено: {uniqueReferred} чел. · Избранное: {client.wishlist.length}
                            </span>
                            <span className="font-medium text-[#3B2113]">
                              Открыть профиль →
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* TAB 6: BACKUP */}
        {activeTab === 'backup' && (
          <section className="max-w-2xl">
            <div className="bg-[#FAF8F3] border border-[#E2D9C8] rounded-xl p-6 space-y-4">
              <h2 className="font-serif text-[24px] font-medium text-[#2D1A10]">
                Экспорт и импорт данных
              </h2>
              <p className="text-[14px] text-[#5F4637]">
                Сохраните резервную копию всех текстов, настроек и товаров в JSON-файл
                или восстановите её позже.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium bg-[#3B2113] text-[#FAF8F3] hover:bg-[#4E2E1C] rounded-md cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Скачать резервную копию</span>
                </button>
                <label className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium bg-[#EFE9DC] hover:bg-[#E4DAC7] text-[#3B2113] rounded-md cursor-pointer">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Загрузить из файла</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportJson}
                    className="sr-only"
                  />
                </label>
              </div>
              {backupMessage && (
                <p className="text-[13px] font-medium text-[#3B2113]">
                  {backupMessage}
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
