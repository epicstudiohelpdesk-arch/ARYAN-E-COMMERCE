import { CURRENCY_CONFIG, type CurrencyCode, type CurrencyMeta } from '../../shared/data'

export type LanguageCode = string

export type LanguageMeta = {
  code: string
  name: string
  nativeName: string
  bcp47: string
  rtl?: boolean
  regionHint: string
}

export const WORLD_LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-US', regionHint: 'Global · US / UK / CA / AU' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', bcp47: 'bn-BD', regionHint: 'বাংলাদেশ · ভারত (WB / Tripura)' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN', regionHint: 'भारत · India' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', bcp47: 'es-ES', regionHint: 'España · LATAM' },
  { code: 'fr', name: 'French', nativeName: 'Français', bcp47: 'fr-FR', regionHint: 'France · CA · Afrique' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', bcp47: 'ar-AE', rtl: true, regionHint: 'MENA · الخليج' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', bcp47: 'zh-CN', regionHint: '中国 · SG' },
  { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '繁體中文', bcp47: 'zh-TW', regionHint: '台灣 · 香港 · 澳門' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', bcp47: 'pt-BR', regionHint: 'Brasil · Portugal' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', bcp47: 'de-DE', regionHint: 'Deutschland · AT · CH' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', bcp47: 'ru-RU', regionHint: 'Россия · СНГ' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', bcp47: 'ja-JP', regionHint: '日本 · Japan' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', bcp47: 'ko-KR', regionHint: '대한민국 · Korea' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', bcp47: 'it-IT', regionHint: 'Italia · Svizzera' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', bcp47: 'nl-NL', regionHint: 'Nederland · België' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', bcp47: 'tr-TR', regionHint: 'Türkiye' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', bcp47: 'id-ID', regionHint: 'Indonesia' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', bcp47: 'vi-VN', regionHint: 'Việt Nam' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', bcp47: 'ur-PK', rtl: true, regionHint: 'پاکستان · India' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', bcp47: 'ta-IN', regionHint: 'தமிழ்நாடு · இலங்கை · SG' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', bcp47: 'te-IN', regionHint: 'తెలంగాణ · ఆంధ్రప్రదేశ్' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', bcp47: 'mr-IN', regionHint: 'महाराष्ट्र · India' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', bcp47: 'gu-IN', regionHint: 'ગુજરાત · India' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', bcp47: 'pa-IN', regionHint: 'ਪੰਜਾਬ · India / Pakistan' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', bcp47: 'kn-IN', regionHint: 'ಕರ್ನಾಟಕ · India' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', bcp47: 'ml-IN', regionHint: 'കേരളം · India' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', bcp47: 'or-IN', regionHint: 'ଓଡ଼ିଶା · India' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', bcp47: 'as-IN', regionHint: 'অসম · India' },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', bcp47: 'ne-NP', regionHint: 'नेपाल · Nepal' },
  { code: 'si', name: 'Sinhala', nativeName: 'සිංහල', bcp47: 'si-LK', regionHint: 'ශ්‍රී ලංකාව · Sri Lanka' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', bcp47: 'pl-PL', regionHint: 'Polska' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', bcp47: 'uk-UA', regionHint: 'Україна' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', bcp47: 'th-TH', regionHint: 'ประเทศไทย · Thailand' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', bcp47: 'ms-MY', regionHint: 'Malaysia · Brunei · SG' },
  { code: 'tl', name: 'Filipino / Tagalog', nativeName: 'Tagalog', bcp47: 'tl-PH', regionHint: 'Pilipinas · Philippines' },
  { code: 'fa', name: 'Persian', nativeName: 'فارسی', bcp47: 'fa-IR', rtl: true, regionHint: 'ایران · افغانستان' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', bcp47: 'he-IL', rtl: true, regionHint: 'ישראל · Israel' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', bcp47: 'sv-SE', regionHint: 'Sverige · Sweden' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', bcp47: 'nb-NO', regionHint: 'Norge · Norway' },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', bcp47: 'da-DK', regionHint: 'Danmark · Denmark' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', bcp47: 'fi-FI', regionHint: 'Suomi · Finland' },
  { code: 'is', name: 'Icelandic', nativeName: 'Íslenska', bcp47: 'is-IS', regionHint: 'Ísland · Iceland' },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština', bcp47: 'cs-CZ', regionHint: 'Česko · Czechia' },
  { code: 'sk', name: 'Slovak', nativeName: 'Slovenčina', bcp47: 'sk-SK', regionHint: 'Slovensko' },
  { code: 'hu', name: 'Hungarian', nativeName: 'Magyar', bcp47: 'hu-HU', regionHint: 'Magyarország' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', bcp47: 'ro-RO', regionHint: 'România · Moldova' },
  { code: 'bg', name: 'Bulgarian', nativeName: 'Български', bcp47: 'bg-BG', regionHint: 'България' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', bcp47: 'el-GR', regionHint: 'Ελλάδα · Κύπρος' },
  { code: 'hr', name: 'Croatian', nativeName: 'Hrvatski', bcp47: 'hr-HR', regionHint: 'Hrvatska' },
  { code: 'sr', name: 'Serbian', nativeName: 'Српски', bcp47: 'sr-RS', regionHint: 'Србија · Serbia' },
  { code: 'bs', name: 'Bosnian', nativeName: 'Bosanski', bcp47: 'bs-BA', regionHint: 'Bosna i Hercegovina' },
  { code: 'sl', name: 'Slovenian', nativeName: 'Slovenščina', bcp47: 'sl-SI', regionHint: 'Slovenija' },
  { code: 'lt', name: 'Lithuanian', nativeName: 'Lietuvių', bcp47: 'lt-LT', regionHint: 'Lietuva' },
  { code: 'lv', name: 'Latvian', nativeName: 'Latviešu', bcp47: 'lv-LV', regionHint: 'Latvija' },
  { code: 'et', name: 'Estonian', nativeName: 'Eesti', bcp47: 'et-EE', regionHint: 'Eesti · Estonia' },
  { code: 'sq', name: 'Albanian', nativeName: 'Shqip', bcp47: 'sq-AL', regionHint: 'Shqipëria · Kosovo' },
  { code: 'mk', name: 'Macedonian', nativeName: 'Македонски', bcp47: 'mk-MK', regionHint: 'Северна Македонија' },
  { code: 'be', name: 'Belarusian', nativeName: 'Беларуская', bcp47: 'be-BY', regionHint: 'Беларусь' },
  { code: 'ka', name: 'Georgian', nativeName: 'ქართული', bcp47: 'ka-GE', regionHint: 'საქართველო · Georgia' },
  { code: 'hy', name: 'Armenian', nativeName: 'Հայերեն', bcp47: 'hy-AM', regionHint: 'Հայաստան · Armenia' },
  { code: 'az', name: 'Azerbaijani', nativeName: 'Azərbaycan', bcp47: 'az-AZ', regionHint: 'Azərbaycan' },
  { code: 'kk', name: 'Kazakh', nativeName: 'Қазақша', bcp47: 'kk-KZ', regionHint: 'Қазақстан' },
  { code: 'uz', name: 'Uzbek', nativeName: 'Oʻzbek', bcp47: 'uz-UZ', regionHint: 'Oʻzbekiston' },
  { code: 'ky', name: 'Kyrgyz', nativeName: 'Кыргызча', bcp47: 'ky-KG', regionHint: 'Кыргызстан' },
  { code: 'tg', name: 'Tajik', nativeName: 'Тоҷикӣ', bcp47: 'tg-TJ', regionHint: 'Тоҷикистон' },
  { code: 'tk', name: 'Turkmen', nativeName: 'Türkmençe', bcp47: 'tk-TM', regionHint: 'Türkmenistan' },
  { code: 'mn', name: 'Mongolian', nativeName: 'Монгол', bcp47: 'mn-MN', regionHint: 'Монгол Улс' },
  { code: 'my', name: 'Burmese', nativeName: 'မြန်မာ', bcp47: 'my-MM', regionHint: 'မြန်မာ · Myanmar' },
  { code: 'km', name: 'Khmer', nativeName: 'ខ្មែរ', bcp47: 'km-KH', regionHint: 'កម្ពុជា · Cambodia' },
  { code: 'lo', name: 'Lao', nativeName: 'ລາວ', bcp47: 'lo-LA', regionHint: 'ລາວ · Laos' },
  { code: 'ps', name: 'Pashto', nativeName: 'پښتو', bcp47: 'ps-AF', rtl: true, regionHint: 'افغانستان' },
  { code: 'ku', name: 'Kurdish', nativeName: 'Kurdî', bcp47: 'ku-TR', regionHint: 'Kurdistan' },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', bcp47: 'sd-PK', rtl: true, regionHint: 'سنڌ · Pakistan' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', bcp47: 'sw-KE', regionHint: 'Kenya · Tanzania · East Africa' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', bcp47: 'am-ET', regionHint: 'ኢትዮጵያ · Ethiopia' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', bcp47: 'ha-NG', regionHint: 'Nigeria · Niger' },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', bcp47: 'yo-NG', regionHint: 'Nigeria · Benin' },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo', bcp47: 'ig-NG', regionHint: 'Nigeria' },
  { code: 'zu', name: 'Zulu', nativeName: 'isiZulu', bcp47: 'zu-ZA', regionHint: 'South Africa' },
  { code: 'xh', name: 'Xhosa', nativeName: 'isiXhosa', bcp47: 'xh-ZA', regionHint: 'South Africa' },
  { code: 'af', name: 'Afrikaans', nativeName: 'Afrikaans', bcp47: 'af-ZA', regionHint: 'South Africa · Namibia' },
  { code: 'so', name: 'Somali', nativeName: 'Soomaali', bcp47: 'so-SO', regionHint: 'Soomaaliya · Somalia' },
  { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', bcp47: 'rw-RW', regionHint: 'Rwanda' },
  { code: 'mg', name: 'Malagasy', nativeName: 'Malagasy', bcp47: 'mg-MG', regionHint: 'Madagasikara' },
  { code: 'sn', name: 'Shona', nativeName: 'chiShona', bcp47: 'sn-ZW', regionHint: 'Zimbabwe' },
  { code: 'ca', name: 'Catalan', nativeName: 'Català', bcp47: 'ca-ES', regionHint: 'Catalunya · Andorra' },
  { code: 'gl', name: 'Galician', nativeName: 'Galego', bcp47: 'gl-ES', regionHint: 'Galicia' },
  { code: 'eu', name: 'Basque', nativeName: 'Euskara', bcp47: 'eu-ES', regionHint: 'Euskal Herria' },
  { code: 'ga', name: 'Irish', nativeName: 'Gaeilge', bcp47: 'ga-IE', regionHint: 'Éire · Ireland' },
  { code: 'cy', name: 'Welsh', nativeName: 'Cymraeg', bcp47: 'cy-GB', regionHint: 'Cymru · Wales' },
  { code: 'gd', name: 'Scottish Gaelic', nativeName: 'Gàidhlig', bcp47: 'gd-GB', regionHint: 'Alba · Scotland' },
  { code: 'mt', name: 'Maltese', nativeName: 'Malti', bcp47: 'mt-MT', regionHint: 'Malta' },
  { code: 'lb', name: 'Luxembourgish', nativeName: 'Lëtzebuergesch', bcp47: 'lb-LU', regionHint: 'Lëtzebuerg' },
  { code: 'ht', name: 'Haitian Creole', nativeName: 'Kreyòl Ayisyen', bcp47: 'ht-HT', regionHint: 'Ayiti · Haiti' },
  { code: 'mi', name: 'Maori', nativeName: 'Te Reo Māori', bcp47: 'mi-NZ', regionHint: 'Aotearoa · New Zealand' },
  { code: 'sm', name: 'Samoan', nativeName: 'Gagana Samoa', bcp47: 'sm-WS', regionHint: 'Samoa' },
  { code: 'haw', name: 'Hawaiian', nativeName: 'ʻŌlelo Hawaiʻi', bcp47: 'haw-US', regionHint: 'Hawaiʻi' },
  { code: 'jw', name: 'Javanese', nativeName: 'Basa Jawa', bcp47: 'jv-ID', regionHint: 'Jawa · Indonesia' },
  { code: 'su', name: 'Sundanese', nativeName: 'Basa Sunda', bcp47: 'su-ID', regionHint: 'Sunda · Indonesia' },
  { code: 'ceb', name: 'Cebuano', nativeName: 'Binisaya', bcp47: 'ceb-PH', regionHint: 'Visayas · Philippines' },
  { code: 'yi', name: 'Yiddish', nativeName: 'ייִדיש', bcp47: 'yi', rtl: true, regionHint: 'Global' },
  { code: 'eo', name: 'Esperanto', nativeName: 'Esperanto', bcp47: 'eo', regionHint: 'International' },
  { code: 'la', name: 'Latin', nativeName: 'Latina', bcp47: 'la', regionHint: 'Vatican · Classical' },
]

const LANGUAGE_MAP: Record<string, LanguageMeta> = Object.fromEntries(
  WORLD_LANGUAGES.map((l) => [l.code, l]),
)

const LEGACY_LANG_ALIASES: Record<string, string> = {
  English: 'en',
  Español: 'es',
  Français: 'fr',
  Deutsch: 'de',
  Português: 'pt',
  Italiano: 'it',
  Nederlands: 'nl',
  Русский: 'ru',
  العربية: 'ar',
  हिन्दी: 'hi',
  বাংলা: 'bn',
  中文: 'zh',
  日本語: 'ja',
  한국어: 'ko',
  Türkçe: 'tr',
  'Bahasa Indonesia': 'id',
  'Tiếng Việt': 'vi',
  fil: 'tl',
  jv: 'jw',
  nb: 'no',
  nn: 'no',
  iw: 'he',
}

export function normalizeLanguageCode(raw: string): string {
  if (LANGUAGE_MAP[raw]) return raw
  if (LEGACY_LANG_ALIASES[raw]) return LEGACY_LANG_ALIASES[raw]
  const lower = raw.toLowerCase()
  if (lower.startsWith('zh-tw') || lower.startsWith('zh-hk') || lower.startsWith('zh-mo') || lower.startsWith('zh-hant')) {
    return 'zh-TW'
  }
  const base = lower.split('-')[0]
  if (LEGACY_LANG_ALIASES[base]) return LEGACY_LANG_ALIASES[base]
  if (LANGUAGE_MAP[base]) return base
  return 'en'
}

export function getLanguageMeta(code: string): LanguageMeta {
  const norm = normalizeLanguageCode(code)
  return LANGUAGE_MAP[norm] || WORLD_LANGUAGES[0]
}

export type RegionPreset = {
  countryCode: string
  countryName: string
  flag: string
  currency: CurrencyCode
  language: LanguageCode
}

export function flagFromCountryCode(countryCode: string): string {
  const code = countryCode.trim().toUpperCase()
  if (!/^[A-Z]{2}$/.test(code)) return '🌐'
  return String.fromCodePoint(127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1))
}

let regionDisplay: Intl.DisplayNames | null = null
export function countryNameFromCode(countryCode: string): string {
  const code = countryCode.trim().toUpperCase()
  try {
    if (!regionDisplay && typeof Intl !== 'undefined' && Intl.DisplayNames) {
      regionDisplay = new Intl.DisplayNames(['en'], { type: 'region' })
    }
    return regionDisplay?.of(code) || code
  } catch {
    return code
  }
}

let currencyDisplay: Intl.DisplayNames | null = null
export function currencyLabelFromCode(code: string): string {
  if (CURRENCY_CONFIG[code]) return CURRENCY_CONFIG[code].label
  try {
    if (!currencyDisplay && typeof Intl !== 'undefined' && Intl.DisplayNames) {
      currencyDisplay = new Intl.DisplayNames(['en'], { type: 'currency' })
    }
    return currencyDisplay?.of(code) || code
  } catch {
    return code
  }
}

const EUROZONE_COUNTRIES = [
  'AD', 'AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT',
  'LU', 'MT', 'MC', 'ME', 'NL', 'PT', 'SM', 'SK', 'SI', 'ES', 'VA',
]

const COUNTRY_TO_CURRENCY: Record<string, string> = {
  US: 'USD', PR: 'USD', VI: 'USD', GU: 'USD', AS: 'USD', EC: 'USD', SV: 'USD', PA: 'USD', TL: 'USD',
  CA: 'CAD',
  GB: 'GBP', GG: 'GBP', JE: 'GBP', IM: 'GBP',
  IN: 'INR',
  AU: 'AUD', NZ: 'NZD', FJ: 'FJD', PG: 'PGK', WS: 'WST',
  JP: 'JPY',
  CN: 'CNY', HK: 'HKD', MO: 'MOP', TW: 'TWD',
  KR: 'KRW',
  SG: 'SGD', MY: 'MYR', ID: 'IDR', TH: 'THB', VN: 'VND', PH: 'PHP', KH: 'KHR', LA: 'LAK', MM: 'MMK', BN: 'BND',
  PK: 'PKR', BD: 'BDT', LK: 'LKR', NP: 'NPR', AF: 'AFN', MV: 'MVR', BT: 'BTN',
  AE: 'AED', SA: 'SAR', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR', JO: 'JOD', LB: 'LBP', IQ: 'IQD', YE: 'YER', SY: 'SYP',
  IL: 'ILS', TR: 'TRY', IR: 'IRR',
  EG: 'EGP', MA: 'MAD', DZ: 'DZD', TN: 'TND', LY: 'LYD', SD: 'SDG', SO: 'SOS',
  NG: 'NGN', ZA: 'ZAR', KE: 'KES', GH: 'GHS', ET: 'ETB', TZ: 'TZS', UG: 'UGX', RW: 'RWF', SN: 'XOF', CI: 'XOF', CM: 'XAF', ZW: 'USD', MG: 'MGA',
  BR: 'BRL', MX: 'MXN', AR: 'ARS', CL: 'CLP', CO: 'COP', PE: 'PEN', UY: 'UYU', PY: 'PYG', BO: 'BOB', VE: 'VES', DO: 'DOP', GT: 'GTQ', CR: 'CRC', HN: 'HNL', NI: 'NIO', CU: 'CUP', JM: 'JMD', TT: 'TTD', HT: 'HTG',
  CH: 'CHF', LI: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', IS: 'ISK', PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', BG: 'BGN', RS: 'RSD', BA: 'BAM', MK: 'MKD', AL: 'ALL', MD: 'MDL', UA: 'UAH', BY: 'BYN', GE: 'GEL', AM: 'AMD', AZ: 'AZN',
  RU: 'RUB', KZ: 'KZT', UZ: 'UZS', KG: 'KGS', TJ: 'TJS', TM: 'TMT', MN: 'MNT',
}

for (const cc of EUROZONE_COUNTRIES) {
  COUNTRY_TO_CURRENCY[cc] = 'EUR'
}

const COUNTRY_TO_LANGUAGE: Record<string, string> = {
  // South Asia
  BD: 'bn', IN: 'hi', PK: 'ur', LK: 'si', NP: 'ne', AF: 'ps',
  // Spanish
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es',
  GT: 'es', CU: 'es', BO: 'es', DO: 'es', HN: 'es', PY: 'es', SV: 'es', NI: 'es',
  CR: 'es', PA: 'es', UY: 'es', PR: 'es', GQ: 'es',
  // French
  FR: 'fr', BE: 'fr', MC: 'fr', LU: 'fr', SN: 'fr', CI: 'fr', ML: 'fr', BF: 'fr',
  NE: 'fr', TG: 'fr', BJ: 'fr', GN: 'fr', CD: 'fr', CG: 'fr', GA: 'fr', CM: 'fr',
  // German
  DE: 'de', AT: 'de', CH: 'de', LI: 'de',
  // Portuguese
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt', CV: 'pt', GW: 'pt',
  // European & Eurasia
  IT: 'it', SM: 'it', VA: 'it', NL: 'nl', SR: 'nl',
  PL: 'pl', UA: 'uk', RU: 'ru', BY: 'be', KZ: 'kk', KG: 'ky', UZ: 'uz', TJ: 'tg', TM: 'tk',
  GE: 'ka', AM: 'hy', AZ: 'az', MN: 'mn',
  SE: 'sv', NO: 'no', DK: 'da', FI: 'fi', IS: 'is',
  CZ: 'cs', SK: 'sk', HU: 'hu', RO: 'ro', MD: 'ro', BG: 'bg', GR: 'el', CY: 'el',
  HR: 'hr', RS: 'sr', BA: 'bs', SI: 'sl', LT: 'lt', LV: 'lv', EE: 'et', AL: 'sq', MK: 'mk',
  MT: 'mt', IE: 'en', AD: 'ca',
  // Middle East & North Africa
  AE: 'ar', SA: 'ar', EG: 'ar', QA: 'ar', KW: 'ar', BH: 'ar', OM: 'ar', JO: 'ar',
  LB: 'ar', IQ: 'ar', YE: 'ar', SY: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar', LY: 'ar', SD: 'ar', PS: 'ar',
  IR: 'fa', IL: 'he', TR: 'tr',
  // Sub-Saharan Africa
  KE: 'sw', TZ: 'sw', UG: 'sw', RW: 'rw', ET: 'am', SO: 'so', MG: 'mg', ZW: 'sn',
  // East & Southeast Asia + Oceania
  CN: 'zh', SG: 'zh', TW: 'zh-TW', HK: 'zh-TW', MO: 'zh-TW',
  JP: 'ja', KR: 'ko', ID: 'id', MY: 'ms', BN: 'ms', TH: 'th', VN: 'vi', PH: 'tl',
  MM: 'my', KH: 'km', LA: 'lo', HT: 'ht', WS: 'sm',
}

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  // Americas
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US',
  'America/Phoenix': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'America/Detroit': 'US',
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA',
  'America/Halifax': 'CA', 'America/St_Johns': 'CA', 'America/Montreal': 'CA',
  'America/Mexico_City': 'MX', 'America/Cancun': 'MX', 'America/Monterrey': 'MX', 'America/Tijuana': 'MX',
  'America/Sao_Paulo': 'BR', 'America/Manaus': 'BR', 'America/Recife': 'BR', 'America/Fortaleza': 'BR',
  'America/Argentina/Buenos_Aires': 'AR', 'America/Buenos_Aires': 'AR',
  'America/Santiago': 'CL', 'America/Bogota': 'CO', 'America/Lima': 'PE', 'America/Caracas': 'VE',
  'America/Guayaquil': 'EC', 'America/La_Paz': 'BO', 'America/Montevideo': 'UY', 'America/Asuncion': 'PY',
  'America/Panama': 'PA', 'America/Costa_Rica': 'CR', 'America/Guatemala': 'GT', 'America/Havana': 'CU',
  'America/Santo_Domingo': 'DO', 'America/Jamaica': 'JM', 'America/Puerto_Rico': 'PR', 'America/Port-au-Prince': 'HT',
  // Europe
  'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Lisbon': 'PT', 'Europe/Madrid': 'ES',
  'Europe/Paris': 'FR', 'Europe/Brussels': 'BE', 'Europe/Amsterdam': 'NL', 'Europe/Luxembourg': 'LU',
  'Europe/Berlin': 'DE', 'Europe/Munich': 'DE', 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH',
  'Europe/Rome': 'IT', 'Europe/Oslo': 'NO', 'Europe/Stockholm': 'SE', 'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI', 'Atlantic/Reykjavik': 'IS', 'Europe/Warsaw': 'PL', 'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU', 'Europe/Bucharest': 'RO', 'Europe/Sofia': 'BG', 'Europe/Athens': 'GR',
  'Europe/Istanbul': 'TR', 'Asia/Istanbul': 'TR', 'Europe/Kiev': 'UA', 'Europe/Kyiv': 'UA',
  'Europe/Moscow': 'RU', 'Asia/Yekaterinburg': 'RU', 'Asia/Novosibirsk': 'RU', 'Asia/Vladivostok': 'RU',
  'Europe/Belgrade': 'RS', 'Europe/Zagreb': 'HR', 'Europe/Bratislava': 'SK', 'Europe/Ljubljana': 'SI',
  'Europe/Tallinn': 'EE', 'Europe/Riga': 'LV', 'Europe/Vilnius': 'LT', 'Europe/Minsk': 'BY', 'Europe/Tirane': 'AL',
  'Europe/Skopje': 'MK', 'Europe/Sarajevo': 'BA', 'Europe/Malta': 'MT',
  // Middle East & Africa
  'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW',
  'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Asia/Amman': 'JO', 'Asia/Beirut': 'LB',
  'Asia/Baghdad': 'IQ', 'Asia/Jerusalem': 'IL', 'Asia/Tehran': 'IR', 'Asia/Kabul': 'AF',
  'Africa/Cairo': 'EG', 'Africa/Casablanca': 'MA', 'Africa/Algiers': 'DZ', 'Africa/Tunis': 'TN',
  'Africa/Lagos': 'NG', 'Africa/Johannesburg': 'ZA', 'Africa/Nairobi': 'KE', 'Africa/Accra': 'GH',
  'Africa/Addis_Ababa': 'ET', 'Africa/Dar_es_Salaam': 'TZ', 'Africa/Kampala': 'UG', 'Africa/Kigali': 'RW',
  'Africa/Mogadishu': 'SO', 'Africa/Harare': 'ZW', 'Indian/Antananarivo': 'MG',
  // South, East & Southeast Asia + Oceania
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Dhaka': 'BD', 'Asia/Dacca': 'BD',
  'Asia/Karachi': 'PK', 'Asia/Colombo': 'LK', 'Asia/Kathmandu': 'NP', 'Asia/Katmandu': 'NP',
  'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Shanghai': 'CN', 'Asia/Chongqing': 'CN',
  'Asia/Hong_Kong': 'HK', 'Asia/Taipei': 'TW', 'Asia/Macau': 'MO',
  'Asia/Singapore': 'SG', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Jakarta': 'ID', 'Asia/Makassar': 'ID',
  'Asia/Bangkok': 'TH', 'Asia/Ho_Chi_Minh': 'VN', 'Asia/Saigon': 'VN', 'Asia/Manila': 'PH',
  'Asia/Yangon': 'MM', 'Asia/Rangoon': 'MM', 'Asia/Phnom_Penh': 'KH', 'Asia/Vientiane': 'LA',
  'Asia/Ulaanbaatar': 'MN', 'Asia/Almaty': 'KZ', 'Asia/Tashkent': 'UZ', 'Asia/Baku': 'AZ',
  'Asia/Tbilisi': 'GE', 'Asia/Yerevan': 'AM', 'Asia/Ashgabat': 'TM', 'Asia/Dushanbe': 'TJ', 'Asia/Bishkek': 'KG',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU', 'Pacific/Auckland': 'NZ', 'Pacific/Fiji': 'FJ',
}

const LOCALE_STORAGE_KEY = 'autozpro_user_locale_v3'
const LEGACY_LOCALE_KEY = 'autozpro_user_locale_v2'
const FX_CACHE_KEY = 'autozpro_fx_rates_v1'

export function saveUserLocaleOverride(currency: CurrencyCode, language: LanguageCode) {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, JSON.stringify({ currency, language: normalizeLanguageCode(language) }))
  } catch {
    // Ignore storage errors
  }
}

export function loadUserLocaleOverride(): { currency: CurrencyCode; language: LanguageCode } | null {
  try {
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY) || localStorage.getItem(LEGACY_LOCALE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { currency?: string; language?: string }
    if (!parsed.currency || !parsed.language) return null
    return {
      currency: parsed.currency.toUpperCase(),
      language: normalizeLanguageCode(parsed.language),
    }
  } catch {
    return null
  }
}

export function buildRegionPreset(
  countryCode: string,
  options?: { countryName?: string; currency?: string; preferredBrowserLangs?: readonly string[] },
): RegionPreset {
  const cc = countryCode.trim().toUpperCase() || 'US'
  const countryName = options?.countryName || countryNameFromCode(cc)
  const flag = flagFromCountryCode(cc)
  const currency = (options?.currency || COUNTRY_TO_CURRENCY[cc] || 'USD').toUpperCase()

  let language: string = COUNTRY_TO_LANGUAGE[cc] || 'en'
  const browserLangs = options?.preferredBrowserLangs || []

  if (cc === 'IN' || cc === 'CA' || cc === 'CH' || cc === 'BE' || cc === 'SG' || !COUNTRY_TO_LANGUAGE[cc]) {
    for (const tag of browserLangs) {
      const norm = normalizeLanguageCode(tag)
      if (cc === 'IN' && ['bn', 'hi', 'ta', 'te', 'mr', 'gu', 'pa', 'kn', 'ml', 'or', 'as', 'ur', 'en'].includes(norm)) {
        language = norm
        break
      }
      if (cc === 'CA' && ['fr', 'en'].includes(norm)) {
        language = norm
        break
      }
      if (cc === 'CH' && ['de', 'fr', 'it'].includes(norm)) {
        language = norm
        break
      }
      if (cc === 'BE' && ['nl', 'fr', 'de'].includes(norm)) {
        language = norm
        break
      }
      if (cc === 'SG' && ['en', 'zh', 'ms', 'ta'].includes(norm)) {
        language = norm
        break
      }
      if (!COUNTRY_TO_LANGUAGE[cc] && LANGUAGE_MAP[norm]) {
        language = norm
        break
      }
    }
  }

  return { countryCode: cc, countryName, flag, currency, language }
}

export function detectBrowserLocale(): RegionPreset {
  if (typeof window === 'undefined') return buildRegionPreset('US')
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  const navLangs = navigator.languages?.length ? navigator.languages : [navigator.language || 'en-US']
  const primaryLang = navLangs[0] || 'en-US'

  let cc = TIMEZONE_TO_COUNTRY[tz]
  if (!cc) {
    const regionPart = primaryLang.split('-')[1]?.toUpperCase()
    if (regionPart && /^[A-Z]{2}$/.test(regionPart)) {
      cc = regionPart
    } else {
      const norm = normalizeLanguageCode(primaryLang)
      const reverseEntry = Object.entries(COUNTRY_TO_LANGUAGE).find(([, lang]) => lang === norm)
      cc = reverseEntry?.[0] || 'US'
    }
  }

  return buildRegionPreset(cc, { preferredBrowserLangs: navLangs })
}

export async function detectGeoIpPreset(): Promise<RegionPreset | null> {
  const navLangs =
    typeof navigator !== 'undefined'
      ? navigator.languages?.length
        ? navigator.languages
        : [navigator.language || 'en-US']
      : ['en-US']

  try {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 3200)
    const res = await fetch('https://ipapi.co/json/', { signal: controller.signal })
    window.clearTimeout(timer)
    if (res.ok) {
      const data = (await res.json()) as {
        country_code?: string
        country_name?: string
        currency?: string
      }
      if (data.country_code) {
        return buildRegionPreset(data.country_code, {
          countryName: data.country_name,
          currency: data.currency,
          preferredBrowserLangs: navLangs,
        })
      }
    }
  } catch {
    // Fallback below
  }

  try {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 3200)
    const res = await fetch('https://ipwho.is/', { signal: controller.signal })
    window.clearTimeout(timer)
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean
        country_code?: string
        country?: string
        currency?: { code?: string }
      }
      if (data.success !== false && data.country_code) {
        return buildRegionPreset(data.country_code, {
          countryName: data.country,
          currency: data.currency?.code,
          preferredBrowserLangs: navLangs,
        })
      }
    }
  } catch {
    // Offline
  }

  return null
}

export async function fetchLiveExchangeRates(): Promise<Record<string, number>> {
  try {
    const cachedRaw = sessionStorage.getItem(FX_CACHE_KEY)
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as { ts: number; rates: Record<string, number> }
      if (Date.now() - parsed.ts < 6 * 3600 * 1000 && parsed.rates?.USD) {
        return parsed.rates
      }
    }
  } catch {
    // Ignore
  }

  try {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 3500)
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { signal: controller.signal })
    window.clearTimeout(timer)
    if (!res.ok) return {}
    const data = (await res.json()) as { result?: string; rates?: Record<string, number> }
    if (data.rates?.USD) {
      try {
        sessionStorage.setItem(FX_CACHE_KEY, JSON.stringify({ ts: Date.now(), rates: data.rates }))
      } catch {
        // Ignore
      }
      return data.rates
    }
  } catch {
    // Fallback
  }
  return {}
}

export function getCurrencyMeta(code: string, liveRates: Record<string, number>): CurrencyMeta {
  const upper = code.toUpperCase()
  const base = CURRENCY_CONFIG[upper]
  const rate = liveRates[upper] ?? base?.rate ?? 1

  if (base) {
    return {
      code: upper,
      symbol: base.symbol,
      rate,
      label: base.label,
      decimals: base.decimals,
    }
  }

  let symbol = `${upper} `
  let decimals = 2
  try {
    const parts = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: upper,
    }).formatToParts(0)
    const sym = parts.find((p) => p.type === 'currency')?.value
    if (sym) symbol = sym
    const frac = parts.find((p) => p.type === 'fraction')?.value
    decimals = frac ? frac.length : 0
  } catch {
    // Keep defaults
  }

  return {
    code: upper,
    symbol,
    rate,
    label: currencyLabelFromCode(upper),
    decimals,
  }
}

export function getWorldCurrencies(liveRates: Record<string, number>): CurrencyMeta[] {
  const codes = new Set<string>(Object.keys(CURRENCY_CONFIG))
  try {
    const intl = Intl as typeof Intl & { supportedValuesOf?: (key: string) => string[] }
    if (typeof intl.supportedValuesOf === 'function') {
      for (const c of intl.supportedValuesOf('currency')) {
        codes.add(c.toUpperCase())
      }
    }
  } catch {
    // Ignore
  }
  for (const c of Object.keys(liveRates)) {
    codes.add(c.toUpperCase())
  }

  const featuredOrder = Object.keys(CURRENCY_CONFIG)
  const list = Array.from(codes)
    .filter((c) => /^[A-Z]{3}$/.test(c) && (CURRENCY_CONFIG[c] || liveRates[c]))
    .sort((a, b) => {
      const ia = featuredOrder.indexOf(a)
      const ib = featuredOrder.indexOf(b)
      if (ia !== -1 && ib !== -1) return ia - ib
      if (ia !== -1) return -1
      if (ib !== -1) return 1
      return a.localeCompare(b)
    })

  return list.map((c) => getCurrencyMeta(c, liveRates))
}
