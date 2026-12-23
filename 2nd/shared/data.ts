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
  { key: 'wind', label: 'Air / Intake', icons8: 'https://img.icons8.com/fluency/96/air-filter.png' },
  { key: 'disc', label: 'Brake / Rotor', icons8: 'https://img.icons8.com/color/96/brake-discs.png' },
  { key: 'settings', label: 'Suspension / Gear', icons8: 'https://img.icons8.com/fluency/96/shock-absorber.png' },
  { key: 'gauge', label: 'Cooling / Gauge', icons8: 'https://img.icons8.com/fluency/96/radiator.png' },
  { key: 'cog', label: 'Engine / Mechanical', icons8: 'https://img.icons8.com/fluency/96/engine.png' },
  { key: 'wrench', label: 'Wheel / Exterior', icons8: 'https://img.icons8.com/fluency/96/wheel.png' },
  { key: 'battery', label: 'Battery / Power', icons8: 'https://img.icons8.com/color/96/car-battery.png' },
  { key: 'armchair', label: 'Interior / Trim', icons8: 'https://img.icons8.com/fluency/96/car-seat.png' },
  { key: 'lightbulb', label: 'Lighting / LED', icons8: 'https://img.icons8.com/fluency/96/headlight.png' },
  { key: 'package', label: 'General Parts', icons8: 'https://img.icons8.com/fluency/96/car-service.png' },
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
  brandMain: 'AUTOZ',
  brandHighlight: 'PRO',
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
    copyright: '© 2026 AutozPro. All rights reserved.',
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
    id: 'cat-air-fuel',
    name: 'Air & fuel delivery',
    count: '0 products',
    iconKey: 'wind',
    icons8: 'https://img.icons8.com/fluency/96/air-filter.png',
    color: 'cyan',
  },
  {
    id: 'cat-brakes',
    name: 'Brake systems',
    count: '0 products',
    iconKey: 'disc',
    icons8: 'https://img.icons8.com/color/96/brake-discs.png',
    color: 'red',
  },
  {
    id: 'cat-suspension',
    name: 'Suspension',
    count: '0 products',
    iconKey: 'settings',
    icons8: 'https://img.icons8.com/fluency/96/shock-absorber.png',
    color: 'orange',
  },
  {
    id: 'cat-cooling',
    name: 'Cooling & heating',
    count: '0 products',
    iconKey: 'gauge',
    icons8: 'https://img.icons8.com/fluency/96/radiator.png',
    color: 'blue',
  },
  {
    id: 'cat-engines',
    name: 'Engines & components',
    count: '0 products',
    iconKey: 'cog',
    icons8: 'https://img.icons8.com/fluency/96/engine.png',
    color: 'gold',
  },
  {
    id: 'cat-exterior',
    name: 'Exterior & accessories',
    count: '0 products',
    iconKey: 'wrench',
    icons8: 'https://img.icons8.com/fluency/96/wheel.png',
    color: 'slate',
  },
  {
    id: 'cat-electrical',
    name: 'Electrical',
    count: '0 products',
    iconKey: 'battery',
    icons8: 'https://img.icons8.com/color/96/car-battery.png',
    color: 'lime',
  },
  {
    id: 'cat-interior',
    name: 'Interior & accessories',
    count: '0 products',
    iconKey: 'armchair',
    icons8: 'https://img.icons8.com/fluency/96/car-seat.png',
    color: 'purple',
  },
  {
    id: 'cat-lighting',
    name: 'Lighting',
    count: '0 products',
    iconKey: 'lightbulb',
    icons8: 'https://img.icons8.com/fluency/96/headlight.png',
    color: 'amber',
  },
]

export const products: Product[] = []

export const heroSlides: HeroSlide[] = []

export const makes = ['Acura', 'BMW', 'Chevrolet', 'Ford', 'Honda', 'Jeep', 'Toyota']

export const models: Record<string, string[]> = {
  Acura: ['Integra', 'MDX', 'RDX', 'TLX'],
  BMW: ['3 Series', '5 Series', 'X3', 'X5'],
  Chevrolet: ['Equinox', 'Malibu', 'Silverado', 'Tahoe'],
  Ford: ['Escape', 'F-150', 'Mustang', 'Explorer'],
  Honda: ['Accord', 'Civic', 'CR-V', 'Pilot'],
  Jeep: ['Cherokee', 'Compass', 'Grand Cherokee', 'Wrangler'],
  Toyota: ['Camry', 'Corolla', 'RAV4', 'Tacoma'],
}

export const searchScopeAliases: Record<string, string[]> = {
  'Air & fuel delivery': ['Air & fuel delivery'],
  'Brake systems': ['Brakes & rotors'],
  Suspension: ['Suspension'],
  'Cooling & heating': ['Cooling & heating'],
  'Engines & components': ['Oil & fluids'],
  'Exterior & accessories': ['Wheels & tires'],
  Electrical: ['Electrical'],
  'Interior & accessories': ['Interior & accessories'],
  Lighting: ['Lighting'],
}

export const garageGuides: Array<{ tag: string; title: string; summary: string }> = []

export const faqItems: Array<{ q: string; a: string }> = []

export const initialSuppliers: Supplier[] = []

export const initialPurchaseOrders: PurchaseOrder[] = []

export const initialTransactions: Transaction[] = []

export const imagePresets = [
  { label: 'Brake Rotor', id: 'photo-1733309730239-1d2b723eb807' },
  { label: 'Alloy Wheel', id: 'photo-1655952885313-3cc79bf4a23c' },
  { label: 'Performance Tire', id: 'photo-1628479578336-7172998818ac' },
  { label: 'LED Headlamp', id: 'photo-1652453822976-c0bc6fe4dde3' },
  { label: '12V Battery', id: 'photo-1755448433396-3cdd74c183f6' },
  { label: 'Coilover / Engine', id: 'photo-1487754180451-c456f719a1fc' },
  { label: 'Motor Oil / Filter', id: 'photo-1486262715619-67b85e0b08d3' },
  { label: 'Interior / Trim', id: 'photo-1503376780353-7e6692767b70' },
]
