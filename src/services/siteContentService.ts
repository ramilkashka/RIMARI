import {
  ATELIER_CRAFT_IMAGE,
  DEFAULT_BRANDS,
  HERO_CAMPAIGN_IMAGE,
  INITIAL_PERFUMES,
} from '../data/perfumes';
import { Perfume, SiteContent } from '../types';

const SITE_CONTENT_KEY = 'rimari_site_content_v3';
const PERFUMES_STORAGE_KEY = 'rimari_perfumes_v2';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'RIMARI',
  brandTagline: 'Eau de Parfum',
  brands: DEFAULT_BRANDS,
  navLabels: {
    collection: 'Коллекция',
    atelier: 'Ателье',
    wishlist: 'Избранное',
    account: 'Личный кабинет',
  },
  hero: {
    title: 'Архитектура тёплых смол, древесины и тишины',
    description:
      'Авторские композиции высокой концентрации из редких натуральных эссенций. Подберите аромат по ольфакторному семейству, нотам, сезону и силе шлейфа.',
    primaryCta: 'Смотреть коллекцию',
    secondaryCta: 'О парфюмерном доме',
    image: HERO_CAMPAIGN_IMAGE,
    facts: [],
  },
  catalog: {
    eyebrow: 'Коллекция ароматов',
    title: 'Подбор парфюма',
    sampleNote: 'К каждому заказу прилагаются два сэмпла по 2 мл из коллекции RIMARI.',
  },
  atelier: {
    eyebrow: 'Парфюмерный дом RIMARI',
    title: 'Ремесленный подход к каждому миллилитру композиции',
    description:
      'Мы создаём ароматы малыми партиями, без спешки и компромиссов в сырье. Каждый флакон заполняется и маркируется вручную после полного созревания концентрата.',
    image: ATELIER_CRAFT_IMAGE,
    pillars: [
      {
        title: '01. Мацерация 90 дней',
        description:
          'Парфюмерные экстракты настаиваются в прохладных тёмных камерах до трёх месяцев, чтобы верхние, сердечные и базовые ноты сложились в цельное полотно.',
      },
      {
        title: '02. Отборное сырьё',
        description:
          'В формулах используются абсолют флорентийского ириса, холодно-прессованный бергамот Калабрии, выдержанные пачули и сертифицированный сандал.',
      },
      {
        title: '03. Персональный подбор',
        description:
          'В личном кабинете вы можете сохранить любимые ольфакторные семейства, отслеживать заказы и копить покупки в программе 6 колб с подарком 20 мл (2 колбы по 10 мл на выбор).',
      },
    ],
  },
  footer: {
    description:
      'Онлайн-магазин современной парфюмерии. Композиции ручной работы в архитектурных флаконах из тяжёлого стекла.',
    boutiques: ['Доставка по городу Ташкент · Ежедневно 10:00–21:00'],
    phone: '+998 90 920-91-92',
    secondaryPhone: '+998 20 011-88-98',
    email: '',
    copyright: '© 2026 RIMARI Eau de Parfum. Все права защищены.',
    promoHint: '',
  },
  commerce: {
    freeShippingThreshold: 1500000,
    standardShippingCost: 25000,
    promoCode: 'RIMARI10',
    promoDiscountPercent: 10,
  },
};

export function loadSiteContent(): SiteContent {
  try {
    const raw = localStorage.getItem(SITE_CONTENT_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    return {
      ...DEFAULT_SITE_CONTENT,
      ...parsed,
      brands: Array.isArray(parsed.brands) ? parsed.brands : DEFAULT_SITE_CONTENT.brands,
      navLabels: { ...DEFAULT_SITE_CONTENT.navLabels, ...(parsed.navLabels || {}) },
      hero: {
        ...DEFAULT_SITE_CONTENT.hero,
        ...(parsed.hero || {}),
        facts: [],
      },
      catalog: { ...DEFAULT_SITE_CONTENT.catalog, ...(parsed.catalog || {}) },
      atelier: {
        ...DEFAULT_SITE_CONTENT.atelier,
        ...(parsed.atelier || {}),
        pillars: parsed.atelier?.pillars?.length
          ? parsed.atelier.pillars
          : DEFAULT_SITE_CONTENT.atelier.pillars,
      },
      footer: {
        ...DEFAULT_SITE_CONTENT.footer,
        ...(parsed.footer || {}),
        secondaryPhone:
          parsed.footer?.secondaryPhone !== undefined
            ? parsed.footer.secondaryPhone
            : DEFAULT_SITE_CONTENT.footer.secondaryPhone,
        description: (parsed.footer?.description ?? DEFAULT_SITE_CONTENT.footer.description).replace(
          'Онлайн-магазин современной нишевой парфюмерии.',
          'Онлайн-магазин современной парфюмерии.'
        ),
        boutiques: parsed.footer?.boutiques ?? DEFAULT_SITE_CONTENT.footer.boutiques,
      },
      commerce: {
        ...DEFAULT_SITE_CONTENT.commerce,
        ...(parsed.commerce || {}),
        standardShippingCost:
          parsed.commerce?.standardShippingCost === 45000
            ? 25000
            : parsed.commerce?.standardShippingCost ??
              DEFAULT_SITE_CONTENT.commerce.standardShippingCost,
      },
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export function saveSiteContent(content: SiteContent): void {
  localStorage.setItem(SITE_CONTENT_KEY, JSON.stringify(content));
}

export function resetSiteContent(): SiteContent {
  localStorage.removeItem(SITE_CONTENT_KEY);
  return DEFAULT_SITE_CONTENT;
}

export function loadPerfumes(): Perfume[] {
  try {
    const raw = localStorage.getItem(PERFUMES_STORAGE_KEY);
    if (!raw) return INITIAL_PERFUMES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_PERFUMES;
    return parsed.map((p: Perfume) => ({
      ...p,
      brand: p.brand !== undefined ? p.brand : 'RIMARI',
      sillage: (p.sillage as string) === 'Интимный' ? 'Умеренный' : p.sillage,
    }));
  } catch {
    return INITIAL_PERFUMES;
  }
}

export function savePerfumes(perfumes: Perfume[]): void {
  localStorage.setItem(PERFUMES_STORAGE_KEY, JSON.stringify(perfumes));
}

export function resetPerfumesToDefault(): Perfume[] {
  localStorage.removeItem(PERFUMES_STORAGE_KEY);
  return INITIAL_PERFUMES;
}

export function resizeImageFileToDataUrl(
  file: File,
  maxWidth = 960,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Не удалось загрузить изображение.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Ошибка чтения файла.'));
    reader.readAsDataURL(file);
  });
}
