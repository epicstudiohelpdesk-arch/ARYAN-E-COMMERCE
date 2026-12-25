import type { LucideIcon } from 'lucide-react'
import {
  Armchair,
  BatteryCharging,
  Cog,
  Disc3,
  Gauge,
  Lightbulb,
  Package,
  Settings2,
  Wind,
  Wrench,
} from 'lucide-react'

export type ProductStatus = 'Active' | 'Draft'

export type StorefrontPlacement =
  | 'auto'
  | 'hero'
  | 'promo-yellow'
  | 'promo-blue'
  | 'promo-top'
  | 'promo-bottom'
  | 'deals'
  | 'workshop'
  | 'bottom-banner'

export const STOREFRONT_PLACEMENTS: Array<{
  id: StorefrontPlacement
  label: string
  shortLabel: string
  where: string
}> = [
  {
    id: 'auto',
    label: 'Auto · Main Catalog + Category Showcase',
    shortLabel: 'Catalog Grid',
    where: 'Appears in Shop All Parts, matching Category Icon count/filter, Marquee, and Deals (if discounted).',
  },
  {
    id: 'hero',
    label: 'Hero Banner Slider (Top Feature)',
    shortLabel: 'Hero Banner',
    where: 'Featured in the top Hero Banner Slider + Shop All Parts catalog + Marquee.',
  },
  {
    id: 'promo-yellow',
    label: 'Promo Card 1 · Left Yellow Card (#ffc91f)',
    shortLabel: 'Yellow Promo',
    where: 'Displays inside the large Yellow Promo Card on homepage + Shop All Parts catalog.',
  },
  {
    id: 'promo-blue',
    label: 'Promo Card 2 · Middle Blue Card (#465ff0)',
    shortLabel: 'Blue Promo',
    where: 'Displays inside the large Blue Promo Card on homepage + Shop All Parts catalog.',
  },
  {
    id: 'promo-top',
    label: 'Promo Card 3 · Top Dark Stack Card',
    shortLabel: 'Dark Top',
    where: 'Displays inside the Top Right Dark Promo Card + Shop All Parts catalog.',
  },
  {
    id: 'promo-bottom',
    label: 'Promo Card 4 · Bottom Dark Stack Card',
    shortLabel: 'Dark Bottom',
    where: 'Displays inside the Bottom Right Dark Promo Card + Shop All Parts catalog.',
  },
  {
    id: 'deals',
    label: 'Deals of the Month (Countdown Spotlight)',
    shortLabel: 'Deals Slot',
    where: 'Featured inside the Deals of the Month countdown cards + Shop All Parts catalog.',
  },
  {
    id: 'workshop',
    label: 'Workshop Spotlight Banner',
    shortLabel: 'Workshop',
    where: 'Displays inside the wide Workshop Spotlight Banner section + Shop All Parts catalog.',
  },
  {
    id: 'bottom-banner',
    label: 'Bottom Offer Strip (Lower 3 Cards)',
    shortLabel: 'Bottom Strip',
    where: 'Fills one of the 3 Bottom Offer Strip cards above the footer + Shop All Parts catalog.',
  },
]

export type Product = {
  id: number
  name: string
  category: string
  fit: string
  image: string
  price: number
  oldPrice?: number
  costPrice: number
  stock: number
  reorderLevel: number
  supplierId: string
  binLocation: string
  status: ProductStatus
  placement?: StorefrontPlacement
  rating: number
  reviews: string
  badge?: string
  description: string
  sku: string
}

export type Supplier = {
  id: string
  name: string
  contactName: string
  email: string
  phone: string
  leadTimeDays: number
  rating: number
  country: string
  specialty: string
}

export type PurchaseOrder = {
  id: string
  supplierId: string
  productId: number
  quantity: number
  unitCost: number
  status: 'Ordered' | 'In Transit' | 'Received'
  createdAt: string
}

export type Transaction = {
  id: string
  customer: string
  email: string
  date: string
  itemsCount: number
  itemsSummary: string
  total: number
  paymentMethod: string
  status: 'Paid' | 'Processing' | 'Shipped' | 'Refunded'
}

export type CategoryIconKey =
  | 'wind'
  | 'disc'
  | 'settings'
  | 'gauge'
  | 'cog'
  | 'wrench'
  | 'battery'
  | 'armchair'
  | 'lightbulb'
  | 'package'

export const CATEGORY_ICONS: Record<CategoryIconKey, LucideIcon> = {
  wind: Wind,
  disc: Disc3,
  settings: Settings2,
  gauge: Gauge,
  cog: Cog,
  wrench: Wrench,
  battery: BatteryCharging,
  armchair: Armchair,
  lightbulb: Lightbulb,
  package: Package,
}

export const CATEGORY_ICON_OPTIONS: Array<{ key: CategoryIconKey; label: string; icons8: string }> = [
  { key: 'wrench', label: 'Shovel Heads', icons8: '/__uploads/real-cat-shovel-heads.png' },
  { key: 'package', label: 'Handle Shovel', icons8: '/__uploads/real-cat-handle-shovel.png' },
  { key: 'settings', label: 'Forks & Rakes', icons8: '/__uploads/real-cat-forks.png' },
  { key: 'cog', label: 'Small Pickaxe / Hoe', icons8: '/__uploads/real-cat-small-pickaxe-hoe.png' },
  { key: 'disc', label: 'Machete', icons8: '/__uploads/real-cat-machete.png' },
  { key: 'gauge', label: 'Pickaxe', icons8: '/__uploads/real-cat-pickaxe.png' },
  { key: 'wind', label: 'Hoe', icons8: '/__uploads/real-cat-hoe.png' },
  { key: 'armchair', label: 'Handle', icons8: '/__uploads/real-cat-handle.png' },
  { key: 'lightbulb', label: 'Sickle', icons8: '/__uploads/real-cat-sickle.png' },
  { key: 'battery', label: 'General Hardware', icons8: '/__uploads/real-cat-shovel-heads.png' },
]

export const CATEGORY_COLOR_OPTIONS = [
  { id: 'cyan', label: 'Cyan' },
  { id: 'red', label: 'Red' },
  { id: 'orange', label: 'Orange' },
  { id: 'blue', label: 'Blue' },
  { id: 'gold', label: 'Gold' },
  { id: 'slate', label: 'Slate' },
  { id: 'lime', label: 'Lime' },
  { id: 'purple', label: 'Purple' },
  { id: 'amber', label: 'Amber' },
]

export type CategoryItem = {
  id: string
  name: string
  count: string
  iconKey: CategoryIconKey
  icons8: string
  color: string
}

export type PromoCardContent = {
  kicker: string
  title: string
  description: string
  ctaLabel: string
  image: string
}

export type BottomBannerContent = {
  kicker: string
  headline: string
  subline: string
  ctaLabel: string
  image: string
}

export type ServiceStripContent = {
  title: string
  subtitle: string
  iconUrl: string
}

export type SiteContent = {
  themeAccent: 'blue' | 'red' | 'green'
  brandMain: string
  brandHighlight: string
  toplineAnnouncement: string
  searchPlaceholder: string
  marqueeText: string
  hero: {
    eyebrow: string
    title: string
    subtitle: string
    description: string
    ctaLabel: string
    badgeTop: string
    badgeMain: string
    badgeBottom: string
    image: string
  }
  promoCards: {
    yellow: PromoCardContent
    blue: PromoCardContent
    blackTop: PromoCardContent
    blackBottom: PromoCardContent
  }
  dealsTitle: string
  newsletterTitle: string
  catalogTitle: string
  workshop: {
    eyebrow: string
    title: string
    description: string
    ctaLabel: string
    image: string
  }
  bottomBanners: [BottomBannerContent, BottomBannerContent, BottomBannerContent]
  serviceStrip: [ServiceStripContent, ServiceStripContent, ServiceStripContent, ServiceStripContent]
  footer: {
    tagline: string
    phone: string
    email: string
    hours: string
    copyright: string
  }
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  themeAccent: 'blue',
  brandMain: 'GUPTA',
  brandHighlight: 'FORGE',
  toplineAnnouncement: '',
  searchPlaceholder: '',
  marqueeText: '',
  hero: {
    eyebrow: '',
    title: '',
    subtitle: '',
    description: '',
    ctaLabel: '',
    badgeTop: '',
    badgeMain: '',
    badgeBottom: '',
    image: '',
  },
  promoCards: {
    yellow: { kicker: '', title: '', description: '', ctaLabel: '', image: '' },
    blue: { kicker: '', title: '', description: '', ctaLabel: '', image: '' },
    blackTop: { kicker: '', title: '', description: '', ctaLabel: '', image: '' },
    blackBottom: { kicker: '', title: '', description: '', ctaLabel: '', image: '' },
  },
  dealsTitle: '',
  newsletterTitle: '',
  catalogTitle: '',
  workshop: {
    eyebrow: '',
    title: '',
    description: '',
    ctaLabel: '',
    image: '',
  },
  bottomBanners: [
    { kicker: '', headline: '', subline: '', ctaLabel: '', image: '' },
    { kicker: '', headline: '', subline: '', ctaLabel: '', image: '' },
    { kicker: '', headline: '', subline: '', ctaLabel: '', image: '' },
  ],
  serviceStrip: [
    { title: '', subtitle: '', iconUrl: 'https://img.icons8.com/fluency/96/free-shipping.png' },
    { title: '', subtitle: '', iconUrl: 'https://img.icons8.com/fluency/96/warranty.png' },
    { title: '', subtitle: '', iconUrl: 'https://img.icons8.com/fluency/96/return-purchase.png' },
    { title: '', subtitle: '', iconUrl: 'https://img.icons8.com/fluency/96/online-support.png' },
  ],
  footer: {
    tagline: '',
    phone: '',
    email: '',
    hours: '',
    copyright: '© 2026 GuptaForge. All rights reserved.',
  },
}

export type HeroSlide = {
  id: string
  eyebrow: string
  titlePrefix: string
  titleHighlight: string
  subtitle: string
  description: string
  ctaLabel: string
  ctaCategory: string
  badgeTop: string
  badgeMain: string
  badgeBottom: string
  visualType: 'oils' | 'brakes' | 'battery'
}

export type CurrencyCode = string

export type CurrencyMeta = {
  code: string
  symbol: string
  rate: number
  label: string
  decimals: number
}

export const CURRENCY_CONFIG: Record<string, { symbol: string; rate: number; label: string; decimals: number }> = {
  USD: { symbol: '$', rate: 1, label: 'US Dollar', decimals: 2 },
  EUR: { symbol: '€', rate: 0.92, label: 'Euro', decimals: 2 },
  GBP: { symbol: '£', rate: 0.79, label: 'British Pound', decimals: 2 },
  CAD: { symbol: 'C$', rate: 1.36, label: 'Canadian Dollar', decimals: 2 },
  AUD: { symbol: 'A$', rate: 1.54, label: 'Australian Dollar', decimals: 2 },
  INR: { symbol: '₹', rate: 84.5, label: 'Indian Rupee', decimals: 0 },
  JPY: { symbol: '¥', rate: 154, label: 'Japanese Yen', decimals: 0 },
  CNY: { symbol: '¥', rate: 7.25, label: 'Chinese Yuan', decimals: 2 },
  KRW: { symbol: '₩', rate: 1390, label: 'South Korean Won', decimals: 0 },
  CHF: { symbol: 'CHF ', rate: 0.88, label: 'Swiss Franc', decimals: 2 },
  AED: { symbol: 'د.إ ', rate: 3.67, label: 'UAE Dirham', decimals: 2 },
  SAR: { symbol: '﷼ ', rate: 3.75, label: 'Saudi Riyal', decimals: 2 },
  SGD: { symbol: 'S$', rate: 1.34, label: 'Singapore Dollar', decimals: 2 },
  HKD: { symbol: 'HK$', rate: 7.78, label: 'Hong Kong Dollar', decimals: 2 },
  NZD: { symbol: 'NZ$', rate: 1.69, label: 'New Zealand Dollar', decimals: 2 },
  BRL: { symbol: 'R$', rate: 5.85, label: 'Brazilian Real', decimals: 2 },
  MXN: { symbol: 'MX$', rate: 20.1, label: 'Mexican Peso', decimals: 2 },
  ZAR: { symbol: 'R', rate: 18.1, label: 'South African Rand', decimals: 2 },
  TRY: { symbol: '₺', rate: 34.8, label: 'Turkish Lira', decimals: 2 },
  RUB: { symbol: '₽', rate: 98.5, label: 'Russian Ruble', decimals: 0 },
  SEK: { symbol: 'kr ', rate: 10.9, label: 'Swedish Krona', decimals: 2 },
  NOK: { symbol: 'kr ', rate: 11.1, label: 'Norwegian Krone', decimals: 2 },
  DKK: { symbol: 'kr ', rate: 6.86, label: 'Danish Krone', decimals: 2 },
  PLN: { symbol: 'zł', rate: 4.05, label: 'Polish Zloty', decimals: 2 },
  CZK: { symbol: 'Kč ', rate: 23.6, label: 'Czech Koruna', decimals: 0 },
  HUF: { symbol: 'Ft ', rate: 382, label: 'Hungarian Forint', decimals: 0 },
  RON: { symbol: 'lei ', rate: 4.58, label: 'Romanian Leu', decimals: 2 },
  THB: { symbol: '฿', rate: 34.5, label: 'Thai Baht', decimals: 0 },
  IDR: { symbol: 'Rp ', rate: 15850, label: 'Indonesian Rupiah', decimals: 0 },
  MYR: { symbol: 'RM', rate: 4.45, label: 'Malaysian Ringgit', decimals: 2 },
  PHP: { symbol: '₱', rate: 58.6, label: 'Philippine Peso', decimals: 0 },
  VND: { symbol: '₫', rate: 25400, label: 'Vietnamese Dong', decimals: 0 },
  TWD: { symbol: 'NT$', rate: 32.4, label: 'New Taiwan Dollar', decimals: 0 },
  ILS: { symbol: '₪', rate: 3.68, label: 'Israeli Shekel', decimals: 2 },
  EGP: { symbol: 'E£', rate: 49.5, label: 'Egyptian Pound', decimals: 2 },
  NGN: { symbol: '₦', rate: 1650, label: 'Nigerian Naira', decimals: 0 },
  KES: { symbol: 'KSh ', rate: 129, label: 'Kenyan Shilling', decimals: 0 },
  ARS: { symbol: 'ARS ', rate: 1010, label: 'Argentine Peso', decimals: 0 },
  CLP: { symbol: 'CLP ', rate: 970, label: 'Chilean Peso', decimals: 0 },
  COP: { symbol: 'COP ', rate: 4380, label: 'Colombian Peso', decimals: 0 },
  PEN: { symbol: 'S/ ', rate: 3.76, label: 'Peruvian Sol', decimals: 2 },
  PKR: { symbol: '₨', rate: 278, label: 'Pakistani Rupee', decimals: 0 },
  BDT: { symbol: '৳', rate: 119.5, label: 'Bangladeshi Taka', decimals: 0 },
  LKR: { symbol: 'Rs ', rate: 292, label: 'Sri Lankan Rupee', decimals: 0 },
  QAR: { symbol: 'QR ', rate: 3.64, label: 'Qatari Riyal', decimals: 2 },
  KWD: { symbol: 'KD ', rate: 0.31, label: 'Kuwaiti Dinar', decimals: 2 },
  BHD: { symbol: 'BD ', rate: 0.376, label: 'Bahraini Dinar', decimals: 2 },
  OMR: { symbol: 'OMR ', rate: 0.385, label: 'Omani Rial', decimals: 2 },
  UAH: { symbol: '₴', rate: 41.3, label: 'Ukrainian Hryvnia', decimals: 0 },
  MAD: { symbol: 'MAD ', rate: 9.95, label: 'Moroccan Dirham', decimals: 2 },
  GHS: { symbol: '₵', rate: 15.8, label: 'Ghanaian Cedi', decimals: 2 },
  ISK: { symbol: 'kr ', rate: 138, label: 'Icelandic Krona', decimals: 0 },
}

export const photo = (id: string, width = 720) =>
  id.startsWith('http://') ||
  id.startsWith('https://') ||
  id.startsWith('data:') ||
  id.startsWith('/')
    ? id
    : `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`

export const categories: CategoryItem[] = [
  {
    id: 'cat-shovel-heads',
    name: 'Shovel Heads',
    count: '0 products',
    iconKey: 'wrench',
    icons8: '/__uploads/real-cat-shovel-heads.png',
    color: 'blue',
  },
  {
    id: 'cat-handle-shovel',
    name: 'Handle Shovel',
    count: '0 products',
    iconKey: 'package',
    icons8: '/__uploads/real-cat-handle-shovel.png',
    color: 'cyan',
  },
  {
    id: 'cat-forks',
    name: 'Forks',
    count: '0 products',
    iconKey: 'settings',
    icons8: '/__uploads/real-cat-forks.png',
    color: 'orange',
  },
  {
    id: 'cat-small-pickaxe-hoe',
    name: 'Small Pickaxe / Hoe',
    count: '0 products',
    iconKey: 'cog',
    icons8: '/__uploads/real-cat-small-pickaxe-hoe.png',
    color: 'gold',
  },
  {
    id: 'cat-machete',
    name: 'Machete',
    count: '0 products',
    iconKey: 'disc',
    icons8: '/__uploads/real-cat-machete.png',
    color: 'red',
  },
  {
    id: 'cat-pickaxe',
    name: 'Pickaxe',
    count: '0 products',
    iconKey: 'gauge',
    icons8: '/__uploads/real-cat-pickaxe.png',
    color: 'slate',
  },
  {
    id: 'cat-hoe',
    name: 'Hoe',
    count: '0 products',
    iconKey: 'wind',
    icons8: '/__uploads/real-cat-hoe.png',
    color: 'lime',
  },
  {
    id: 'cat-handle',
    name: 'Handle',
    count: '0 products',
    iconKey: 'armchair',
    icons8: '/__uploads/real-cat-handle.png',
    color: 'amber',
  },
  {
    id: 'cat-sickle',
    name: 'Sickle',
    count: '0 products',
    iconKey: 'lightbulb',
    icons8: '/__uploads/real-cat-sickle.png',
    color: 'purple',
  },
]

export const products: Product[] = [
  // --- 1. SHOVEL HEADS (Pages 4-7) ---
  {
    id: 1,
    name: 'Junqiao JQ-S503-2 Pointed Carbon Steel Shovel Head',
    sku: 'JQ-S503-2',
    category: 'Shovel Heads',
    fit: '235 × 290 × 420 mm · 1,200 doz / 20\' FCL',
    price: 18.5,
    oldPrice: 24.0,
    costPrice: 11.2,
    stock: 480,
    reorderLevel: 120,
    supplierId: 'sup-junqiao',
    binLocation: 'A-01-S1',
    badge: 'BEST SELLER',
    image: '/__uploads/real-JQ-S503-2.png',
    rating: 4.9,
    reviews: '64',
    status: 'Active',
    placement: 'hero',
    description:
      'Heat-treated manganese steel round-point shovel head (235×290×420 mm), powder-coated finish for construction, trenching, and farm use. 20\' FCL capacity: 1,200 doz.',
  },
  {
    id: 2,
    name: 'Junqiao JQ-S501-1 Heavy Square Shovel Head',
    sku: 'JQ-S501-1',
    category: 'Shovel Heads',
    fit: '245 × 300 × 420 mm · 1,100 doz / 20\' FCL',
    price: 19.0,
    oldPrice: 23.5,
    costPrice: 11.8,
    stock: 420,
    reorderLevel: 100,
    supplierId: 'sup-junqiao',
    binLocation: 'A-01-S2',
    badge: 'HOT',
    image: '/__uploads/real-JQ-S501-1.png',
    rating: 4.8,
    reviews: '41',
    status: 'Active',
    placement: 'promo-yellow',
    description:
      'Flat-edge stamped carbon steel square shovel head (245×300×420 mm) designed for masonry, sand, and gravel scooping. 20\' FCL capacity: 1,100 doz.',
  },
  {
    id: 3,
    name: 'Junqiao JQ-AL510 Aluminum Grain & Feed Scoop Head',
    sku: 'JQ-AL510',
    category: 'Shovel Heads',
    fit: '285 × 295 × 355 mm · 1,000 doz / 20\' FCL',
    price: 22.0,
    oldPrice: 27.0,
    costPrice: 13.5,
    stock: 310,
    reorderLevel: 80,
    supplierId: 'sup-junqiao',
    binLocation: 'A-02-S1',
    badge: 'NEW',
    image: '/__uploads/real-JQ-AL510.png',
    rating: 4.9,
    reviews: '28',
    status: 'Active',
    placement: 'deals',
    description:
      'Lightweight non-rusting aluminum alloy grain and livestock scoop head (285×295×355 mm). 20\' FCL capacity: 1,000 doz.',
  },
  {
    id: 4,
    name: 'Junqiao JQ-S805 Extra-Wide Snow & Grain Shovel Head',
    sku: 'JQ-S805',
    category: 'Shovel Heads',
    fit: '370 × 460 × 605 mm · 600 doz / 20\' FCL',
    price: 24.5,
    oldPrice: 31.0,
    costPrice: 15.0,
    stock: 260,
    reorderLevel: 75,
    supplierId: 'sup-junqiao',
    binLocation: 'A-02-S2',
    badge: 'SALE',
    image: '/__uploads/real-JQ-S805.png',
    rating: 4.7,
    reviews: '33',
    status: 'Active',
    placement: 'bottom-banner',
    description:
      'Oversized reinforced grain and snow pusher blade head (370×460×605 mm) with deep side ribs. 20\' FCL capacity: 600 doz.',
  },
  {
    id: 5,
    name: 'Junqiao JQ-S504-7 Industrial Trench & Mud Shovel Head',
    sku: 'JQ-S504-7',
    category: 'Shovel Heads',
    fit: '235 × 270 × 330 mm · 1,200 doz / 20\' FCL',
    price: 17.25,
    costPrice: 10.4,
    stock: 540,
    reorderLevel: 120,
    supplierId: 'sup-junqiao',
    binLocation: 'A-03-S1',
    image: '/__uploads/real-JQ-S504-7.png',
    rating: 4.6,
    reviews: '19',
    status: 'Active',
    placement: 'auto',
    description:
      'Compact hardened steel square blade head (235×270×330 mm) for tight drainage channels and industrial sites.',
  },

  // --- 2. HANDLE SHOVEL (Pages 8-13) ---
  {
    id: 6,
    name: 'Junqiao JQ-S501SD Steel D-Grip Square Handle Shovel',
    sku: 'JQ-S501SD',
    category: 'Handle Shovel',
    fit: '970 mm overall · Hardened Steel + Ergonomic D-Grip',
    price: 29.0,
    oldPrice: 36.0,
    costPrice: 17.8,
    stock: 340,
    reorderLevel: 90,
    supplierId: 'sup-junqiao',
    binLocation: 'B-01-A',
    badge: 'BEST SELLER',
    image: '/__uploads/real-JQ-S501SD.png',
    rating: 4.9,
    reviews: '52',
    status: 'Active',
    placement: 'promo-blue',
    description:
      'Full assembly D-grip square digging shovel with double-riveted socket and lacquered hardwood shaft for commercial contractor use.',
  },
  {
    id: 7,
    name: 'Junqiao JQ-S518-3-7PD Fiberglass D-Grip Trenching Shovel',
    sku: 'JQ-S518-3-7PD',
    category: 'Handle Shovel',
    fit: '210 × 280 × 1010 mm · High-Strength Fiberglass Core',
    price: 34.0,
    oldPrice: 41.0,
    costPrice: 20.5,
    stock: 220,
    reorderLevel: 60,
    supplierId: 'sup-junqiao',
    binLocation: 'B-01-B',
    badge: 'PRO',
    image: '/__uploads/real-JQ-S518-3-7PD.png',
    rating: 4.9,
    reviews: '37',
    status: 'Active',
    placement: 'workshop',
    description:
      'Weatherproof insulated fiberglass shaft shovel (210×280×1010 mm) with anti-slip D-grip and forward-turned step.',
  },
  {
    id: 8,
    name: 'Junqiao JQ-S501L Long Wood Handle Round-Point Shovel',
    sku: 'JQ-S501L',
    category: 'Handle Shovel',
    fit: '245 × 300 × 1470 mm · Ash Wood Long Handle',
    price: 31.5,
    costPrice: 19.0,
    stock: 290,
    reorderLevel: 70,
    supplierId: 'sup-junqiao',
    binLocation: 'B-02-A',
    image: '/__uploads/real-JQ-S501L.png',
    rating: 4.8,
    reviews: '24',
    status: 'Active',
    placement: 'auto',
    description:
      'Extended 1470 mm straight hardwood shaft shovel engineered for deep excavation with reduced back strain.',
  },
  {
    id: 9,
    name: 'Junqiao JQ-Z01 Tri-Fold Tactical & Camping Shovel',
    sku: 'JQ-Z01',
    category: 'Handle Shovel',
    fit: 'Folding serrated pick-shovel · Compact field pack',
    price: 21.0,
    oldPrice: 26.5,
    costPrice: 12.6,
    stock: 460,
    reorderLevel: 100,
    supplierId: 'sup-junqiao',
    binLocation: 'B-03-C',
    badge: 'NEW',
    image: '/__uploads/real-JQ-Z01.png',
    rating: 4.8,
    reviews: '45',
    status: 'Active',
    placement: 'deals',
    description:
      'Heavy-duty folding military and emergency field shovel featuring a locking collar, serrated saw edge, and triangle D-handle.',
  },
  {
    id: 10,
    name: 'Junqiao JQ-PHD01L Twin-Handle Post Hole Digger',
    sku: 'JQ-PHD01L',
    category: 'Handle Shovel',
    fit: '1500 mm heavy dual-blade auger digger',
    price: 46.0,
    oldPrice: 54.0,
    costPrice: 28.0,
    stock: 135,
    reorderLevel: 40,
    supplierId: 'sup-junqiao',
    binLocation: 'B-04-A',
    image: '/__uploads/real-JQ-PHD01L.png',
    rating: 4.7,
    reviews: '16',
    status: 'Active',
    placement: 'auto',
    description:
      'Twin-pivot hardened carbon steel post hole digger blades mounted on balanced hardwood shafts for fence installation.',
  },

  // --- 3. FORKS (Pages 14-16) ---
  {
    id: 11,
    name: 'Junqiao JQ-F102MY 4-Tine D-Grip Forged Spading Fork',
    sku: 'JQ-F102MY',
    category: 'Forks',
    fit: '210 × 340 × 1000 mm · 500 doz / 20\' FCL',
    price: 36.0,
    oldPrice: 44.0,
    costPrice: 22.0,
    stock: 250,
    reorderLevel: 60,
    supplierId: 'sup-junqiao',
    binLocation: 'C-01-A',
    badge: 'BEST SELLER',
    image: '/__uploads/real-JQ-F102MY.png',
    rating: 4.9,
    reviews: '39',
    status: 'Active',
    placement: 'deals',
    description:
      'One-piece drop-forged 4-tine digging fork (210×340×1000 mm) with ergonomic D-grip for turning dense clay and compost. 20\' FCL: 500 doz.',
  },
  {
    id: 12,
    name: 'Junqiao JQ-HK004-2 Forged 4-Tine Manure & Hay Fork Head',
    sku: 'JQ-HK004-2',
    category: 'Forks',
    fit: 'Heavy roll-forged tines · Universal socket head',
    price: 21.5,
    costPrice: 13.0,
    stock: 380,
    reorderLevel: 90,
    supplierId: 'sup-junqiao',
    binLocation: 'C-01-B',
    image: '/__uploads/real-JQ-HK004-2.png',
    rating: 4.8,
    reviews: '22',
    status: 'Active',
    placement: 'auto',
    description:
      'Roll-forged high-carbon steel 4-tine agricultural fork head built for agricultural bale handling and stall maintenance.',
  },
  {
    id: 13,
    name: 'Junqiao JQ-R120 14-Tine Forged Bow Garden Rake Head',
    sku: 'JQ-R120',
    category: 'Forks',
    fit: '14 hardened bow tines · Heavy soil leveling',
    price: 16.5,
    oldPrice: 20.0,
    costPrice: 9.8,
    stock: 510,
    reorderLevel: 120,
    supplierId: 'sup-junqiao',
    binLocation: 'C-02-A',
    badge: 'SALE',
    image: '/__uploads/real-JQ-R120.png',
    rating: 4.7,
    reviews: '31',
    status: 'Active',
    placement: 'bottom-banner',
    description:
      'Curved heavy-duty bow rake with 14 welded steel teeth for spreading mulch, leveling topsoil, and breaking clods.',
  },

  // --- 4. SMALL PICKAXE / HOE (Page 17) ---
  {
    id: 14,
    name: 'Junqiao SP-01 Mini Dual-Head Mattock & Tine Cultivator',
    sku: 'SP-01',
    category: 'Small Pickaxe / Hoe',
    fit: 'Compact tubular steel handle · 380 mm garden tool',
    price: 14.5,
    oldPrice: 18.0,
    costPrice: 8.6,
    stock: 610,
    reorderLevel: 140,
    supplierId: 'sup-junqiao',
    binLocation: 'D-01-A',
    badge: 'HOT',
    image: '/__uploads/real-SP-01.png',
    rating: 4.8,
    reviews: '48',
    status: 'Active',
    placement: 'promo-top',
    description:
      'Dual-purpose handheld mini pick and 3-prong cultivator with cushion rubber grip for raised beds and orchard weeding.',
  },
  {
    id: 15,
    name: 'Junqiao SH-01 Wood-Handle Small Pickaxe & Weeding Hoe',
    sku: 'SH-01',
    category: 'Small Pickaxe / Hoe',
    fit: '400 mm ash grip · Forged dual blade & pick',
    price: 15.0,
    costPrice: 9.0,
    stock: 440,
    reorderLevel: 100,
    supplierId: 'sup-junqiao',
    binLocation: 'D-01-B',
    image: '/__uploads/real-SH-01.png',
    rating: 4.7,
    reviews: '21',
    status: 'Active',
    placement: 'auto',
    description:
      'Traditional wooden-handled small grubbing pickaxe & hoe ideal for root clearing, planting, and rocky garden beds.',
  },

  // --- 5. MACHETE (Pages 18-19) ---
  {
    id: 16,
    name: 'Junqiao JQ-M204 Export Cane & Bush Machete (18"-22")',
    sku: 'JQ-M204',
    category: 'Machete',
    fit: '16"–22" blade · Net 25–31 kg · 48 pcs / carton',
    price: 13.8,
    oldPrice: 17.5,
    costPrice: 7.9,
    stock: 720,
    reorderLevel: 150,
    supplierId: 'sup-junqiao',
    binLocation: 'E-01-A',
    badge: 'EXPORT TOP',
    image: '/__uploads/real-JQ-M204.png',
    rating: 4.9,
    reviews: '73',
    status: 'Active',
    placement: 'promo-bottom',
    description:
      'Tempered 65Mn spring steel agricultural machete with triple-riveted hardwood scales. Export master carton: 48 pcs (61×24×18 cm for 18").',
  },
  {
    id: 17,
    name: 'Junqiao JQ-M206 Wide Sugarcane Clearing Machete',
    sku: 'JQ-M206',
    category: 'Machete',
    fit: '14"–19.5" · Net 24–28 kg · 48 pcs / carton',
    price: 14.9,
    oldPrice: 19.0,
    costPrice: 8.8,
    stock: 540,
    reorderLevel: 120,
    supplierId: 'sup-junqiao',
    binLocation: 'E-01-B',
    badge: 'NEW',
    image: '/__uploads/real-JQ-M206.png',
    rating: 4.8,
    reviews: '29',
    status: 'Active',
    placement: 'deals',
    description:
      'Forward-weighted wide-tip cane harvesting blade forged for clean single-stroke cuts. Packed 48 pcs/ctn.',
  },
  {
    id: 18,
    name: 'Junqiao JQ-C4 Riveted Timber Handle Panga Machete',
    sku: 'JQ-C4',
    category: 'Machete',
    fit: '16" swept blade · Poly-wrapped full tang wood grip',
    price: 12.9,
    costPrice: 7.4,
    stock: 490,
    reorderLevel: 100,
    supplierId: 'sup-junqiao',
    binLocation: 'E-02-A',
    image: '/__uploads/real-JQ-C4.png',
    rating: 4.7,
    reviews: '18',
    status: 'Active',
    placement: 'auto',
    description:
      'Curved panga-pattern brush clearing blade with solid wooden scales for plantation and forestry work.',
  },

  // --- 6. PICKAXE (Page 20) ---
  {
    id: 19,
    name: 'Junqiao JQ-P401 Drop-Forged Cutter Mattock Pickaxe Head',
    sku: 'JQ-P401',
    category: 'Pickaxe',
    fit: '5 lb / 2.25 kg forged rail steel · Tapered eye',
    price: 26.0,
    oldPrice: 32.0,
    costPrice: 15.8,
    stock: 310,
    reorderLevel: 80,
    supplierId: 'sup-junqiao',
    binLocation: 'F-01-A',
    badge: 'HEAVY DUTY',
    image: '/__uploads/real-JQ-P401.png',
    rating: 4.9,
    reviews: '42',
    status: 'Active',
    placement: 'bottom-banner',
    description:
      'Drop-forged railway steel pickaxe head featuring a hardened chisel mattock blade on one side and piercing pick point on the opposite end.',
  },
  {
    id: 20,
    name: 'Junqiao JQ-P404 High-Visibility Red Contractor Pickaxe Head',
    sku: 'JQ-P404',
    category: 'Pickaxe',
    fit: '5 lb / 70 × 45 mm oval eye · Ground cutting edges',
    price: 27.5,
    costPrice: 16.5,
    stock: 275,
    reorderLevel: 70,
    supplierId: 'sup-junqiao',
    binLocation: 'F-01-B',
    image: '/__uploads/real-JQ-P404.png',
    rating: 4.8,
    reviews: '25',
    status: 'Active',
    placement: 'auto',
    description:
      'High-visibility red powder-coated quarry and roadwork pickaxe head with induction-hardened bevel tip.',
  },

  // --- 7. HOE (Pages 7 & 21) ---
  {
    id: 21,
    name: 'Junqiao JQ-H301 Forged Round-Eye Agricultural Hoe',
    sku: 'JQ-H301',
    category: 'Hoe',
    fit: '2 / 2.5 / 3 / 3.5 lb options · Tempered Cutting Edge',
    price: 16.0,
    oldPrice: 21.0,
    costPrice: 9.5,
    stock: 640,
    reorderLevel: 150,
    supplierId: 'sup-junqiao',
    binLocation: 'G-01-A',
    badge: 'BEST SELLER',
    image: '/__uploads/real-JQ-H301.png',
    rating: 4.9,
    reviews: '58',
    status: 'Active',
    placement: 'deals',
    description:
      'Classic forged steel export eye hoe offered in 2 lb to 3.5 lb head weights for deep field cultivation and trenching.',
  },
  {
    id: 22,
    name: 'Junqiao JQ-F1002 Dual-Prong Heavy Grubbing Fork Hoe',
    sku: 'JQ-F1002',
    category: 'Hoe',
    fit: 'Forged 2-tine root breaker · Heavy steel eye',
    price: 18.5,
    costPrice: 11.0,
    stock: 320,
    reorderLevel: 80,
    supplierId: 'sup-junqiao',
    binLocation: 'G-01-B',
    image: '/__uploads/real-JQ-F1002.png',
    rating: 4.7,
    reviews: '17',
    status: 'Active',
    placement: 'auto',
    description:
      'Two-prong forged turning hoe designed for stony, root-bound agricultural soil and potato harvesting.',
  },
  {
    id: 23,
    name: 'Junqiao JQ-HG001 Heavy Flat-Blade Chisel Eye Hoe',
    sku: 'JQ-HG001',
    category: 'Hoe',
    fit: 'Reinforced neck collar · Mirror-ground bevel',
    price: 15.8,
    costPrice: 9.2,
    stock: 410,
    reorderLevel: 100,
    supplierId: 'sup-junqiao',
    binLocation: 'G-02-A',
    image: '/__uploads/real-JQ-HG001.png',
    rating: 4.8,
    reviews: '27',
    status: 'Active',
    placement: 'auto',
    description:
      'Heavy-gauge flat field hoe built for furrow shaping, irrigation ditches, and high-volume farm deployment.',
  },

  // --- 8. HANDLE (Page 22 left) ---
  {
    id: 24,
    name: 'Junqiao JQ-HDL-03 Fiberglass D-Grip Replacement Shovel Handle',
    sku: 'JQ-HDL-03',
    category: 'Handle',
    fit: 'Ø32 mm ferrule taper · Non-slip Molded D-Grip',
    price: 11.5,
    oldPrice: 14.5,
    costPrice: 6.8,
    stock: 680,
    reorderLevel: 160,
    supplierId: 'sup-handles',
    binLocation: 'H-01-A',
    badge: 'POPULAR',
    image: '/__uploads/real-JQ-HDL-03.png',
    rating: 4.8,
    reviews: '34',
    status: 'Active',
    placement: 'auto',
    description:
      'Weatherproof pultruded fiberglass D-grip replacement handle compatible with square, round-point, and fork heads.',
  },
  {
    id: 25,
    name: 'Junqiao JQ-HDL-09 900 mm Heavy Fiberglass Pickaxe Handle',
    sku: 'JQ-HDL-09',
    category: 'Handle',
    fit: '36" / 900 mm · Dual-injection rubber anti-vibration grip',
    price: 14.0,
    costPrice: 8.4,
    stock: 490,
    reorderLevel: 110,
    supplierId: 'sup-handles',
    binLocation: 'H-01-B',
    image: '/__uploads/real-JQ-HDL-09.png',
    rating: 4.9,
    reviews: '28',
    status: 'Active',
    placement: 'auto',
    description:
      'High-impact fiberglass replacement pickaxe & mattock handle engineered to absorb shock during rock breaking.',
  },
  {
    id: 26,
    name: 'Junqiao JQ-HDL-01 T-Grip Hardwood Shovel & Fork Handle',
    sku: 'JQ-HDL-01',
    category: 'Handle',
    fit: 'Kiln-dried beech/ash wood · Traditional T-top grip',
    price: 9.8,
    costPrice: 5.6,
    stock: 790,
    reorderLevel: 180,
    supplierId: 'sup-handles',
    binLocation: 'H-02-A',
    image: '/__uploads/real-JQ-HDL-01.png',
    rating: 4.7,
    reviews: '22',
    status: 'Active',
    placement: 'auto',
    description:
      'Smooth-sanded natural hardwood T-handle shaft ready for shovel, spade, and digging fork assembly.',
  },

  // --- 9. SICKLE (Page 22 right) ---
  {
    id: 27,
    name: 'Junqiao S-01 Curved Serrated Grain & Grass Sickle',
    sku: 'S-01',
    category: 'Sickle',
    fit: 'High-carbon serrated crescent blade · Wood grip',
    price: 8.9,
    oldPrice: 12.0,
    costPrice: 4.9,
    stock: 920,
    reorderLevel: 200,
    supplierId: 'sup-junqiao',
    binLocation: 'J-01-A',
    badge: 'BEST VALUE',
    image: '/__uploads/real-S-01.png',
    rating: 4.8,
    reviews: '46',
    status: 'Active',
    placement: 'auto',
    description:
      'Precision-serrated steel harvesting sickle with lacquered wood handle for wheat, rice, paddy, and tall grass.',
  },
  {
    id: 28,
    name: 'Junqiao S-24 Heavy-Duty Forged Weeding & Harvesting Hook',
    sku: 'S-24',
    category: 'Sickle',
    fit: 'Reinforced wide black oxide hook blade · Hardwood grip',
    price: 11.2,
    costPrice: 6.4,
    stock: 560,
    reorderLevel: 120,
    supplierId: 'sup-junqiao',
    binLocation: 'J-01-B',
    image: '/__uploads/real-S-24.png',
    rating: 4.9,
    reviews: '19',
    status: 'Active',
    placement: 'auto',
    description:
      'Extra-thick forged brush and paddy harvesting sickle (Model S-24) with steel ferrule reinforcement.',
  },
]

export const heroSlides: HeroSlide[] = []

export const makes = ['Steel Head', 'Fiberglass Handle', 'Ash Wood Handle', 'Forged Carbon']

export const models: Record<string, string[]> = {
  'Steel Head': ['JQ-S503', 'JQ-S501', 'JQ-S518', 'JQ-P401'],
  'Fiberglass Handle': ['JQ-S518-3-7PD', 'JQ-HDL-03', 'JQ-HDL-09'],
  'Ash Wood Handle': ['JQ-S501L', 'JQ-F102MY', 'JQ-HDL-01'],
  'Forged Carbon': ['JQ-M204', 'JQ-H301', 'S-01'],
}

export const searchScopeAliases: Record<string, string[]> = {
  'Shovel Heads': ['Shovel Heads'],
  'Handle Shovel': ['Handle Shovel'],
  Forks: ['Forks'],
  'Small Pickaxe / Hoe': ['Small Pickaxe / Hoe'],
  Machete: ['Machete'],
  Pickaxe: ['Pickaxe'],
  Hoe: ['Hoe'],
  Handle: ['Handle'],
  Sickle: ['Sickle'],
}

export const garageGuides: Array<{ tag: string; title: string; summary: string }> = []

export const faqItems: Array<{ q: string; a: string }> = []

export const initialSuppliers: Supplier[] = [
  {
    id: 'sup-junqiao',
    name: 'Tangshan Junqiao Hardware Tools Manufacture Co., Ltd',
    contactName: 'Export Sales Desk (KING TOMBOW · Rhyme Elephant)',
    email: 'export@tsjqwj-tools.com',
    phone: '+86 315-820-4800',
    leadTimeDays: 14,
    rating: 4.9,
    country: 'China',
    specialty: 'Shovel Heads, Handle Shovels, Forks, Machetes, Pickaxes, Hoes & Sickles',
  },
  {
    id: 'sup-handles',
    name: 'Hebei Hardwood & Fiberglass Shaft Mill',
    contactName: 'Chen Wei · Shaft Division',
    email: 'shafts@hebeimill-tools.com',
    phone: '+86 315-710-2910',
    leadTimeDays: 10,
    rating: 4.8,
    country: 'China',
    specialty: 'T-Grip Ash Wood, D-Grip & Heavy Fiberglass Tool Handles',
  },
]

export const initialPurchaseOrders: PurchaseOrder[] = [
  {
    id: 'PO-2026-401',
    supplierId: 'sup-junqiao',
    productId: 1,
    quantity: 240,
    unitCost: 11.2,
    status: 'Ordered',
    createdAt: '2026-12-20',
  },
  {
    id: 'PO-2026-402',
    supplierId: 'sup-junqiao',
    productId: 16,
    quantity: 192,
    unitCost: 7.9,
    status: 'In Transit',
    createdAt: '2026-12-21',
  },
]

export const initialTransactions: Transaction[] = [
  {
    id: 'ORD-2026-881',
    customer: 'Greenfield Agro Supply Co.',
    email: 'purchasing@greenfieldagro.com',
    date: '2026-12-22',
    itemsCount: 12,
    itemsSummary: '5× JQ-S501SD, 4× JQ-F102MY, 3× S-01',
    total: 315.7,
    paymentMethod: 'Wire · USD',
    status: 'Shipped',
  },
  {
    id: 'ORD-2026-882',
    customer: 'Prairie Hardware Distributors',
    email: 'orders@prairiehardware.com',
    date: '2026-12-23',
    itemsCount: 8,
    itemsSummary: '6× JQ-S503-2, 2× JQ-P401',
    total: 163.0,
    paymentMethod: 'Card · USD',
    status: 'Paid',
  },
]

export const imagePresets = [
  { label: 'Hero Shovel Cutout (Unboxed)', id: '/__uploads/real-hero-shovel-cutout.png' },
  { label: 'Pointed Shovel Head (JQ-S503-2)', id: '/__uploads/real-JQ-S503-2.png' },
  { label: 'Square Shovel Head (JQ-S501-1)', id: '/__uploads/real-JQ-S501-1.png' },
  { label: 'Wide Scoop Head (JQ-S805)', id: '/__uploads/real-JQ-S805.png' },
  { label: 'Trench Shovel Head (JQ-S504-7)', id: '/__uploads/real-JQ-S504-7.png' },
  { label: 'D-Grip Handle Shovel (JQ-S501SD)', id: '/__uploads/real-JQ-S501SD.png' },
  { label: 'Long Handle Shovel (JQ-S501L)', id: '/__uploads/real-JQ-S501L.png' },
  { label: 'Folding Trench Shovel (JQ-Z01)', id: '/__uploads/real-JQ-Z01.png' },
  { label: 'Post Hole Digger (JQ-PHD01L)', id: '/__uploads/real-JQ-PHD01L.png' },
  { label: '4-Tine Fork Head (JQ-HK004-2)', id: '/__uploads/real-JQ-HK004-2.png' },
  { label: 'D-Grip Spading Fork (JQ-F102MY)', id: '/__uploads/real-JQ-F102MY.png' },
  { label: '14-Tine Bow Rake (JQ-R120)', id: '/__uploads/real-JQ-R120.png' },
  { label: 'Mini Pickaxe / Hoe (SP-01)', id: '/__uploads/real-SP-01.png' },
  { label: 'Export Machete (JQ-M204)', id: '/__uploads/real-JQ-M204.png' },
  { label: 'Cane Panga Machete (JQ-C4)', id: '/__uploads/real-JQ-C4.png' },
  { label: 'Pickaxe Cutter (JQ-P401)', id: '/__uploads/real-JQ-P401.png' },
  { label: 'Red Contractor Pickaxe (JQ-P404)', id: '/__uploads/real-JQ-P404.png' },
  { label: 'Forged Eye Hoe (JQ-H301)', id: '/__uploads/real-JQ-H301.png' },
  { label: 'Fiberglass Handle (JQ-HDL-03)', id: '/__uploads/real-JQ-HDL-03.png' },
  { label: 'Harvesting Sickle (S-01)', id: '/__uploads/real-S-01.png' },
]
