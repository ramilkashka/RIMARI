import {
  Concentration,
  GenderTarget,
  OlfactoryFamily,
  Perfume,
  Season,
  SillageLevel,
  VolumeMl,
} from '../types';

import heroCampaignImg from '../assets/images/hero_rimari_campaign_1795111210866.jpg';
import atelierCraftImg from '../assets/images/atelier_perfume_craft_1795111210230.jpg';
import bottleOudVelvetImg from '../assets/images/bottle_oud_velvet_1795111211987.jpg';
import bottleIvoryIrisImg from '../assets/images/bottle_ivory_iris_1795111210700.jpg';
import bottleNoirCedarImg from '../assets/images/bottle_noir_cedar_1795111210035.jpg';
import bottleAmberSaffronImg from '../assets/images/bottle_amber_saffron_1795111210380.jpg';

export const BRAND_LOGO_PATH = '/assets/aistudio/_____d0330135.JPG';

export const HERO_CAMPAIGN_IMAGE = heroCampaignImg;
export const ATELIER_CRAFT_IMAGE = atelierCraftImg;

export const IMG_OUD_VELVET = bottleOudVelvetImg;
export const IMG_IVORY_IRIS = bottleIvoryIrisImg;
export const IMG_NOIR_CEDAR = bottleNoirCedarImg;
export const IMG_AMBER_SAFFRON = bottleAmberSaffronImg;

export const OLFACTORY_FAMILIES: OlfactoryFamily[] = [
  'Древесные',
  'Восточные',
  'Цветочные',
  'Пряные',
  'Гурманские',
  'Цитрусовые',
];

export const GENDER_OPTIONS: (GenderTarget | 'Все')[] = [
  'Все',
  'Унисекс',
  'Женские',
  'Мужские',
];

export const CONCENTRATION_OPTIONS: Concentration[] = [
  'Eau de Parfum',
  'Extrait de Parfum',
  'Eau de Toilette',
];

export const SEASON_OPTIONS: Season[] = [
  'Осень — Зима',
  'Весна — Лето',
  'Всесезонный',
];

export const SILLAGE_OPTIONS: SillageLevel[] = [
  'Умеренный',
  'Насыщенный',
];

export const VOLUME_OPTIONS: VolumeMl[] = [10, 15, 20, 25, 30, 50, 100];

export const POPULAR_NOTES: string[] = [
  'Уд',
  'Ваниль',
  'Сандал',
  'Ирис',
  'Бергамот',
  'Шафран',
  'Кедр',
  'Амбра',
  'Мёд',
  'Кардамон',
  'Мускус',
  'Ветивер',
];

export const DEFAULT_BRANDS: string[] = ['RIMARI'];

export const MIN_CATALOG_PRICE = 250000;
export const MAX_CATALOG_PRICE = 3800000;

export const INITIAL_PERFUMES: Perfume[] = [
  {
    id: 'velours-doud',
    name: 'Velours d’Oud',
    brand: 'RIMARI',
    subtitle: 'Бархатный уд и бурбонская ваниль',
    family: 'Восточные',
    gender: 'Унисекс',
    concentration: 'Extrait de Parfum',
    season: 'Осень — Зима',
    sillage: 'Насыщенный',
    longevityHours: 14,
    rating: 4.9,
    reviewCount: 42,
    isLimited: true,
    inStock: true,
    popularityScore: 98,
    image: IMG_OUD_VELVET,
    description:
      'Глубокая, обволакивающая композиция, в которой благородное смолистое звучание лаосского уда смягчается тёплой мадагаскарской ванилью и нотами обожжённого сандала. Оставляет вельветовый шлейф на кашемире и коже до следующего утра.',
    perfumerNote: 'Выдержка концентрата в дубовых бочках — 90 дней, 28% ароматических масел.',
    notes: {
      top: ['Кардамон', 'Розовый перец', 'Бергамот'],
      heart: ['Уд', 'Шафран', 'Дамасская роза'],
      base: ['Ваниль', 'Сандал', 'Амбра'],
    },
    keyNotes: ['Уд', 'Ваниль', 'Сандал', 'Шафран', 'Кардамон', 'Амбра', 'Бергамот'],
    volumes: [
      { ml: 10, price: 520000, inStock: true },
      { ml: 15, price: 720000, inStock: true },
      { ml: 20, price: 940000, inStock: true },
      { ml: 25, price: 1150000, inStock: true },
      { ml: 30, price: 1380000, inStock: true },
      { ml: 50, price: 2150000, inStock: true },
      { ml: 100, price: 3450000, inStock: true },
    ],
    reviews: [
      {
        id: 'rev-1',
        authorName: 'Марина В.',
        date: '14 октября 2026',
        rating: 5,
        text: 'Уд здесь удивительно мягкий и сливочный, без резкости. Осенью на шерстяном пальто держится несколько дней.',
      },
      {
        id: 'rev-2',
        authorName: 'Александр К.',
        date: '29 сентября 2026',
        rating: 5,
        text: 'Ношу с костюмом на вечерние встречи. Шлейф благородный, окружающие постоянно спрашивают название.',
      },
    ],
  },
  {
    id: 'lumiere-diris',
    name: 'Lumière d’Iris',
    brand: 'RIMARI',
    subtitle: 'Пудровый ирис, белый мускус и бергамот',
    family: 'Цветочные',
    gender: 'Женские',
    concentration: 'Eau de Parfum',
    season: 'Весна — Лето',
    sillage: 'Умеренный',
    longevityHours: 9,
    rating: 4.8,
    reviewCount: 36,
    isNew: true,
    inStock: true,
    popularityScore: 94,
    image: IMG_IVORY_IRIS,
    description:
      'Светлый архитектурный аромат чистого льняного утра. Флорентийский ирис с лёгкой сливочной пудрой переплетается с калабрийским бергамотом и шёлковым белым мускусом, создавая эффект «второй кожи».',
    perfumerNote: 'Использован абсолют корня ириса pallida трёхлетней выдержки.',
    notes: {
      top: ['Бергамот', 'Груша', 'Нероли'],
      heart: ['Ирис', 'Белый пион', 'Жасмин самбак'],
      base: ['Мускус', 'Светлый кедр', 'Амбретта'],
    },
    keyNotes: ['Ирис', 'Бергамот', 'Мускус', 'Кедр'],
    volumes: [
      { ml: 10, price: 360000, inStock: true },
      { ml: 15, price: 510000, inStock: true },
      { ml: 20, price: 660000, inStock: true },
      { ml: 25, price: 810000, inStock: true },
      { ml: 30, price: 960000, inStock: true },
      { ml: 50, price: 1520000, inStock: true },
      { ml: 100, price: 2450000, inStock: true },
    ],
    reviews: [
      {
        id: 'rev-3',
        authorName: 'София Д.',
        date: '3 ноября 2026',
        rating: 5,
        text: 'Идеальный дневной аромат. Не душит, очень интеллигентная пудра и свежесть чистого белья.',
      },
    ],
  },
  {
    id: 'cedre-fume',
    name: 'Cèdre Fumé',
    brand: 'RIMARI',
    subtitle: 'Дымный атласский кедр и гаитянский ветивер',
    family: 'Древесные',
    gender: 'Мужские',
    concentration: 'Eau de Parfum',
    season: 'Всесезонный',
    sillage: 'Умеренный',
    longevityHours: 11,
    rating: 4.9,
    reviewCount: 29,
    inStock: true,
    popularityScore: 91,
    image: IMG_NOIR_CEDAR,
    description:
      'Сдержанный и структурный древесный портрет. Сухой атласский кедр, прохладный гаитянский ветивер и тёплая смола ладана создают ощущение тишины старой библиотеки и выдержанного дерева.',
    perfumerNote: 'Холодная дистилляция кедровой стружки из Атласских гор.',
    notes: {
      top: ['Бергамот', 'Можжевельник', 'Чёрный перец'],
      heart: ['Кедр', 'Кипарис', 'Ладан'],
      base: ['Ветивер', 'Сандал', 'Дубовый мох'],
    },
    keyNotes: ['Кедр', 'Ветивер', 'Сандал', 'Бергамот'],
    volumes: [
      { ml: 10, price: 390000, inStock: true },
      { ml: 15, price: 540000, inStock: true },
      { ml: 20, price: 700000, inStock: true },
      { ml: 25, price: 860000, inStock: true },
      { ml: 30, price: 1020000, inStock: true },
      { ml: 50, price: 1620000, inStock: true },
      { ml: 100, price: 2580000, inStock: true },
    ],
    reviews: [
      {
        id: 'rev-4',
        authorName: 'Дмитрий Р.',
        date: '21 октября 2026',
        rating: 5,
        text: 'Сухой, чистый, без лишней сладости. Прекрасный баланс кедра и ветивера на каждый день.',
      },
    ],
  },
  {
    id: 'miele-dor',
    name: 'Miele d’Or',
    brand: 'RIMARI',
    subtitle: 'Дикий каштановый мёд, бобы тонка и амбра',
    family: 'Гурманские',
    gender: 'Унисекс',
    concentration: 'Eau de Parfum',
    season: 'Осень — Зима',
    sillage: 'Насыщенный',
    longevityHours: 12,
    rating: 4.9,
    reviewCount: 51,
    isNew: true,
    inStock: true,
    popularityScore: 96,
    image: IMG_AMBER_SAFFRON,
    description:
      'Золотистая, тёплая гурманика без приторности. Горьковатый тосканский каштановый мёд раскрывается поверх поджаренных бобов тонка, золотой амбры и щепотки пряного кардамона.',
    perfumerNote: 'Содержит натуральный абсолют пчелиного воска и ванили.',
    notes: {
      top: ['Кардамон', 'Горький апельсин', 'Корица'],
      heart: ['Мёд', 'Пчелиный воск', 'Табачный лист'],
      base: ['Амбра', 'Ваниль', 'Бобы тонка'],
    },
    keyNotes: ['Мёд', 'Амбра', 'Ваниль', 'Кардамон'],
    volumes: [
      { ml: 10, price: 440000, inStock: true },
      { ml: 15, price: 610000, inStock: true },
      { ml: 20, price: 790000, inStock: true },
      { ml: 25, price: 960000, inStock: true },
      { ml: 30, price: 1140000, inStock: true },
      { ml: 50, price: 1790000, inStock: true },
      { ml: 100, price: 2850000, inStock: true },
    ],
    reviews: [
      {
        id: 'rev-5',
        authorName: 'Елена М.',
        date: '8 ноября 2026',
        rating: 5,
        text: 'Самый уютный аромат на холодную погоду. Настоящий тёплый мёд с тонкой горчинкой табака и специй.',
      },
    ],
  },
  {
    id: 'safran-sable',
    name: 'Safran Sablé',
    brand: 'RIMARI',
    subtitle: 'Красный шафран, замша и сухой сандал',
    family: 'Пряные',
    gender: 'Унисекс',
    concentration: 'Extrait de Parfum',
    season: 'Осень — Зима',
    sillage: 'Насыщенный',
    longevityHours: 13,
    rating: 4.7,
    reviewCount: 24,
    isLimited: true,
    inStock: true,
    popularityScore: 87,
    image: IMG_OUD_VELVET,
    description:
      'Пряный и тактильный, как тёплая замша на солнце. Драгоценный кашмирский шафран и зелёный кардамон встречаются с кремовым австралийским сандалом и лёгким акцентом кожи.',
    perfumerNote: 'Концентрация Extrait 26%, малый тираж — 500 флаконов в сезон.',
    notes: {
      top: ['Шафран', 'Кардамон', 'Мускатный орех'],
      heart: ['Замша', 'Ирис', 'Лабданум'],
      base: ['Сандал', 'Кедр', 'Амбра'],
    },
    keyNotes: ['Шафран', 'Кардамон', 'Сандал', 'Ирис', 'Кедр', 'Амбра'],
    volumes: [
      { ml: 10, price: 550000, inStock: true },
      { ml: 15, price: 760000, inStock: true },
      { ml: 20, price: 990000, inStock: true },
      { ml: 25, price: 1210000, inStock: true },
      { ml: 30, price: 1440000, inStock: true },
      { ml: 50, price: 2290000, inStock: true },
      { ml: 100, price: 3650000, inStock: false },
    ],
    reviews: [
      {
        id: 'rev-6',
        authorName: 'Игорь Т.',
        date: '19 октября 2026',
        rating: 5,
        text: 'Необычный пряно-замшевый характер. Через час садится мягчайшим сандалом.',
      },
    ],
  },
  {
    id: 'bergamote-soleil',
    name: 'Bergamote de Sable',
    brand: 'RIMARI',
    subtitle: 'Солнечный бергамот, нероли и сухой ветивер',
    family: 'Цитрусовые',
    gender: 'Унисекс',
    concentration: 'Eau de Toilette',
    season: 'Весна — Лето',
    sillage: 'Умеренный',
    longevityHours: 6,
    rating: 4.6,
    reviewCount: 19,
    inStock: true,
    popularityScore: 82,
    image: IMG_IVORY_IRIS,
    description:
      'Искристая и утончённая свежесть средиземноморского побережья. Холодно-прессованное масло калабрийского бергамота и петитгрейна ложится на сухую минеральную базу из ветивера и белого мускуса.',
    perfumerNote: 'Холодный отжим кожуры бергамота урожая ноября.',
    notes: {
      top: ['Бергамот', 'Петитгрейн', 'Лимон Амальфи'],
      heart: ['Нероли', 'Белый чай', 'Жасмин'],
      base: ['Ветивер', 'Мускус', 'Светлый кедр'],
    },
    keyNotes: ['Бергамот', 'Ветивер', 'Мускус', 'Кедр'],
    volumes: [
      { ml: 10, price: 280000, inStock: true },
      { ml: 15, price: 390000, inStock: true },
      { ml: 20, price: 510000, inStock: true },
      { ml: 25, price: 620000, inStock: true },
      { ml: 30, price: 740000, inStock: true },
      { ml: 50, price: 1180000, inStock: true },
      { ml: 100, price: 1890000, inStock: true },
    ],
    reviews: [
      {
        id: 'rev-7',
        authorName: 'Анна Л.',
        date: '12 августа 2026',
        rating: 5,
        text: 'Очень натуральный бергамот, освежает в жару и красиво звучит в офисе.',
      },
    ],
  },
  {
    id: 'santal-silencieux',
    name: 'Santal Silencieux',
    brand: 'RIMARI',
    subtitle: 'Кремовый майсурский сандал и инжирное молоко',
    family: 'Древесные',
    gender: 'Унисекс',
    concentration: 'Eau de Parfum',
    season: 'Всесезонный',
    sillage: 'Умеренный',
    longevityHours: 10,
    rating: 4.9,
    reviewCount: 47,
    inStock: true,
    popularityScore: 95,
    image: IMG_AMBER_SAFFRON,
    description:
      'Медитативный, спокойный аромат с бархатной молочной текстурой. Сливочный сандал и нежная зелень инжирного листа уравновешены мягким кашмераном и сухим белым кедром.',
    perfumerNote: 'Устойчивый сандал из сертифицированных плантаций, 22% EDP.',
    notes: {
      top: ['Лист инжира', 'Кардамон', 'Бергамот'],
      heart: ['Сандал', 'Ирис', 'Кокосовое молоко'],
      base: ['Кедр', 'Мускус', 'Амбра'],
    },
    keyNotes: ['Сандал', 'Кардамон', 'Ирис', 'Кедр', 'Мускус', 'Амбра', 'Бергамот'],
    volumes: [
      { ml: 10, price: 410000, inStock: true },
      { ml: 15, price: 570000, inStock: true },
      { ml: 20, price: 740000, inStock: true },
      { ml: 25, price: 900000, inStock: true },
      { ml: 30, price: 1070000, inStock: true },
      { ml: 50, price: 1690000, inStock: true },
      { ml: 100, price: 2690000, inStock: true },
    ],
    reviews: [
      {
        id: 'rev-8',
        authorName: 'Ксения П.',
        date: '2 ноября 2026',
        rating: 5,
        text: 'Мой абсолютный фаворит у RIMARI. Успокаивающий, чистый и невероятно статусный сандал.',
      },
    ],
  },
  {
    id: 'ambre-nocturne',
    name: 'Ambre Nocturne',
    brand: 'RIMARI',
    subtitle: 'Смолистая серая амбра, какао и пачули',
    family: 'Восточные',
    gender: 'Мужские',
    concentration: 'Extrait de Parfum',
    season: 'Осень — Зима',
    sillage: 'Насыщенный',
    longevityHours: 15,
    rating: 4.8,
    reviewCount: 31,
    isNew: true,
    inStock: true,
    popularityScore: 89,
    image: IMG_NOIR_CEDAR,
    description:
      'Вечерний эликсир с глубоким тёмным характером. Горький экстракт жареных какао-бобов и выдержанные пачули растворяются в тягучей бальзамической амбре и дымном уде.',
    perfumerNote: 'Выдержка пачули 5 лет для мягкого шоколадного оттенка.',
    notes: {
      top: ['Горький какао', 'Шафран', 'Чёрный кардамон'],
      heart: ['Амбра', 'Пачули', 'Лабданум'],
      base: ['Уд', 'Ваниль', 'Ветивер'],
    },
    keyNotes: ['Амбра', 'Уд', 'Ваниль', 'Шафран', 'Кардамон', 'Ветивер'],
    volumes: [
      { ml: 10, price: 530000, inStock: true },
      { ml: 15, price: 740000, inStock: true },
      { ml: 20, price: 960000, inStock: true },
      { ml: 25, price: 1180000, inStock: true },
      { ml: 30, price: 1410000, inStock: true },
      { ml: 50, price: 2210000, inStock: true },
      { ml: 100, price: 3490000, inStock: true },
    ],
    reviews: [
      {
        id: 'rev-9',
        authorName: 'Максим Н.',
        date: '1 ноября 2026',
        rating: 5,
        text: 'Очень стойкий и глубокий вечерний парфюм. Какао с амброй звучат дорого и строго.',
      },
    ],
  },
  {
    id: 'rose-cachemire',
    name: 'Rose Cachemire',
    brand: 'RIMARI',
    subtitle: 'Тёплая роза, мёд и кашемировое дерево',
    family: 'Цветочные',
    gender: 'Женские',
    concentration: 'Eau de Parfum',
    season: 'Всесезонный',
    sillage: 'Умеренный',
    longevityHours: 10,
    rating: 4.7,
    reviewCount: 22,
    inStock: false,
    popularityScore: 84,
    image: IMG_IVORY_IRIS,
    description:
      'Необычная сухая роза без чрезмерной сладости, согретая тонким акцентом каштанового мёда, пряным розовым перцем и мягкой древесиной сандала.',
    perfumerNote: 'Сбор лепестков грасской розы сентифолии на рассвете.',
    notes: {
      top: ['Розовый перец', 'Бергамот', 'Личи'],
      heart: ['Роза сентифолия', 'Ирис', 'Мёд'],
      base: ['Сандал', 'Мускус', 'Ваниль'],
    },
    keyNotes: ['Ирис', 'Мёд', 'Сандал', 'Мускус', 'Ваниль', 'Бергамот'],
    volumes: [
      { ml: 10, price: 380000, inStock: false },
      { ml: 15, price: 530000, inStock: false },
      { ml: 20, price: 690000, inStock: false },
      { ml: 25, price: 840000, inStock: false },
      { ml: 30, price: 990000, inStock: false },
      { ml: 50, price: 1580000, inStock: false },
      { ml: 100, price: 2520000, inStock: false },
    ],
    reviews: [
      {
        id: 'rev-10',
        authorName: 'Ольга С.',
        date: '15 сентября 2026',
        rating: 5,
        text: 'Жду возвращения в наличие! Потрясающая бархатная роза в осенней дымке.',
      },
    ],
  },
];

export function formatPriceRub(amount: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(amount)) + ' сум';
}

export function getMinPerfumePrice(perfume: Perfume): number {
  if (!perfume.volumes || perfume.volumes.length === 0) return 0;
  const available = perfume.inStock
    ? perfume.volumes.filter((v) => v.inStock)
    : [];
  const pool = available.length > 0 ? available : perfume.volumes;
  return Math.min(...pool.map((v) => v.price));
}
