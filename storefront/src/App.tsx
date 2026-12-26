import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { FooterMonolith } from './components/FooterMonolith'
import {
  MobileAddAddressPage,
  MobileAddressModal,
  loadSavedAddresses,
  loadSelectedAddressId,
  saveAddressesToStorage,
  type DeliveryAddress,
} from './components/MobileAddressFlow'
import { SplashScreen } from './components/SplashScreen'
import {
  MobileAppHeader,
  MobileBottomNav,
  MobileExploreView,
  MobileHomeFeed,
  MobileLocaleModal,
  MobileSearchPage,
  ProfileHubPage,
  useMobileScrollChrome,
} from './components/MobileWireframeShell'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cog,
  Eye,
  EyeOff,
  Globe,
  Headphones,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  Lock,
  Mail,
  Menu,
  Package,
  PackageOpen,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  User,
  Wrench,
  X,
} from 'lucide-react'
import {
  CATEGORY_ICONS,
  photo,
  searchScopeAliases,
  type CurrencyCode,
  type Product,
} from './data'
import {
  STATIC_TRANSLATIONS,
  WORLD_LANGUAGES,
  detectBrowserLocale,
  detectGeoIpPreset,
  fetchLiveExchangeRates,
  getCurrencyMeta,
  getLanguageMeta,
  getLocalizedProductCopy,
  getWorldCurrencies,
  loadCachedDynamicProducts,
  loadCachedDynamicUI,
  loadUserLocaleOverride,
  normalizeLanguageCode,
  saveUserLocaleOverride,
  translateStorefrontToLanguage,
  type LanguageCode,
  type LocalizedProductCopy,
  type RegionPreset,
  type UIStrings,
} from './i18n'
import { useStoreSync } from '../shared/useStoreSync'
const ProductDetailPage = lazy(() =>
  import('./components/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
)
import {
  CartPage,
  CategoryPage,
  CheckoutPage,
  ContactPage,
  HelpCenterPage,
  OrdersPage,
  WishlistPage,
} from './components/EcommercePages'

function Icons8Icon({
  src,
  fallback: Fallback,
  size = 34,
  alt = '',
}: {
  src: string
  fallback: LucideIcon
  size?: number
  alt?: string
}) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return <Fallback size={Math.round(size * 0.78)} strokeWidth={1.75} />
  }
  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      style={{ width: size, height: size, objectFit: 'contain' }}
    />
  )
}

function App() {
  const { products: storeProducts, categories, siteContent, transactions, mutateStore } = useStoreSync()

  const products = useMemo(
    () => storeProducts.filter((p) => p.status === 'Active'),
    [storeProducts],
  )

  const [search, setSearch] = useState('')
  const [searchScope, setSearchScope] = useState('All Categories')
  const [activeCategory, setActiveCategory] = useState('All parts')

  const [favorites, setFavorites] = useState<number[]>([])
  const [cart, setCart] = useState<Record<number, number>>({})
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>([])

  const [cartOpen, setCartOpen] = useState(false)
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [helpModalOpen, setHelpModalOpen] = useState(false)
  const [guidesModalOpen, setGuidesModalOpen] = useState(false)
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null)
  const [quickViewQty, setQuickViewQty] = useState(1)
  const [mobileLocaleOpen, setMobileLocaleOpen] = useState(false)
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [addAddressMode, setAddAddressMode] = useState<'current' | 'away'>('current')
  const [checkoutDone, setCheckoutDone] = useState<string | null>(null)

  const [userName, setUserName] = useState<string | null>(null)
  const [authEmail, setAuthEmail] = useState('')
  const [authName, setAuthName] = useState('')
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin')
  const [authPassword, setAuthPassword] = useState('')
  const [authCompany, setAuthCompany] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [initialLocale] = useState(() => {
    const detected = detectBrowserLocale()
    const saved = loadUserLocaleOverride()
    return {
      region: detected,
      currency: saved?.currency ?? detected.currency,
      language: saved?.language ?? detected.language,
      hasSavedOverride: Boolean(saved),
    }
  })

  const [region, setRegion] = useState<RegionPreset>(initialLocale.region)
  const [savedAddresses, setSavedAddresses] = useState<DeliveryAddress[]>(() =>
    loadSavedAddresses(initialLocale.region),
  )
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() => loadSelectedAddressId())

  const activeDeliveryAddress = useMemo(
    () => savedAddresses.find((a) => a.id === selectedAddressId) || savedAddresses[0],
    [savedAddresses, selectedAddressId],
  )

  useEffect(() => {
    saveAddressesToStorage(savedAddresses, selectedAddressId)
  }, [savedAddresses, selectedAddressId])
  const [currency, setCurrency] = useState<CurrencyCode>(initialLocale.currency)
  const [language, setLanguage] = useState<LanguageCode>(() => normalizeLanguageCode(initialLocale.language))
  const [liveRates, setLiveRates] = useState<Record<string, number>>({})
  const [currencySearch, setCurrencySearch] = useState('')
  const [languageSearch, setLanguageSearch] = useState('')
  const [currencyOpen, setCurrencyOpen] = useState(false)
  const [languageOpen, setLanguageOpen] = useState(false)
  const [translatingLang, setTranslatingLang] = useState(false)
  const [dynamicUIMap, setDynamicUIMap] = useState<Record<string, UIStrings>>({})
  const [dynamicProductMap, setDynamicProductMap] = useState<Record<string, Record<number, LocalizedProductCopy>>>({})
  const [heroIndex, setHeroIndex] = useState(0)
  const [dealPage, setDealPage] = useState(0)

  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterDone, setNewsletterDone] = useState(false)
  const [toast, setToast] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(127 * 86400 + 15 * 3600 + 59 * 60 + 51)

  const categoryMenuRef = useRef<HTMLDivElement>(null)
  const localeMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setInterval(
      () => setSecondsLeft((s) => (s > 0 ? s - 1 : 127 * 86400 + 15 * 3600 + 59 * 60 + 51)),
      1000,
    )
    return () => window.clearInterval(timer)
  }, [])

  const heroProducts = useMemo(
    () => products.filter((p) => p.placement === 'hero').slice(0, 3),
    [products],
  )
  const currentHeroProduct = heroProducts.length ? heroProducts[heroIndex % heroProducts.length] : null

  useEffect(() => {
    if (heroProducts.length <= 1) return
    const slideTimer = window.setInterval(() => {
      setHeroIndex((idx) => (idx + 1) % heroProducts.length)
    }, 6500)
    return () => window.clearInterval(slideTimer)
  }, [heroProducts.length])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('.search-field input')?.focus()
      }
      if (event.key === 'Escape') {
        setCategoryMenuOpen(false)
        setCurrencyOpen(false)
        setLanguageOpen(false)
        setCartOpen(false)
        setWishlistOpen(false)
        setMobileMenuOpen(false)
        setAuthModalOpen(false)
        setHelpModalOpen(false)
        setGuidesModalOpen(false)
        setQuickViewProduct(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(event.target as Node)) {
        setCategoryMenuOpen(false)
      }
      if (localeMenuRef.current && !localeMenuRef.current.contains(event.target as Node)) {
        setCurrencyOpen(false)
        setLanguageOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchLiveExchangeRates().then((rates) => {
      if (!cancelled && Object.keys(rates).length > 0) {
        setLiveRates(rates)
      }
    })
    detectGeoIpPreset().then((geoPreset) => {
      if (cancelled || !geoPreset) return
      setRegion(geoPreset)
      if (!initialLocale.hasSavedOverride) {
        setCurrency(geoPreset.currency)
        setLanguage(geoPreset.language)
      }
    })
    return () => {
      cancelled = true
    }
  }, [initialLocale.hasSavedOverride])

  useEffect(() => {
    const meta = getLanguageMeta(language)
    document.documentElement.lang = meta.bcp47
    document.documentElement.dir = meta.rtl ? 'rtl' : 'ltr'
  }, [language])

  useEffect(() => {
    const code = normalizeLanguageCode(language)
    if (STATIC_TRANSLATIONS[code] || dynamicUIMap[code]) return

    const cachedUi = loadCachedDynamicUI(code)
    const cachedProds = loadCachedDynamicProducts(code)
    if (cachedUi) {
      setDynamicUIMap((prev) => ({ ...prev, [code]: cachedUi }))
      if (cachedProds) {
        setDynamicProductMap((prev) => ({ ...prev, [code]: cachedProds }))
      }
      return
    }

    let cancelled = false
    setTranslatingLang(true)
    translateStorefrontToLanguage(code, STATIC_TRANSLATIONS.en, products).then((translated) => {
      if (cancelled) return
      setTranslatingLang(false)
      if (translated) {
        setDynamicUIMap((prev) => ({ ...prev, [code]: translated.ui }))
        setDynamicProductMap((prev) => ({ ...prev, [code]: translated.products }))
      }
    })
    return () => {
      cancelled = true
    }
  }, [language, products, dynamicUIMap])

  const currentLangMeta = useMemo(() => getLanguageMeta(language), [language])
  const filteredLanguages = useMemo(() => {
    const q = languageSearch.trim().toLowerCase()
    if (!q) return WORLD_LANGUAGES
    return WORLD_LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.regionHint.toLowerCase().includes(q),
    )
  }, [languageSearch])

  const worldCurrencies = useMemo(() => getWorldCurrencies(liveRates), [liveRates])
  const filteredCurrencies = useMemo(() => {
    const q = currencySearch.trim().toLowerCase()
    if (!q) return worldCurrencies
    return worldCurrencies.filter(
      (c) => c.code.toLowerCase().includes(q) || c.label.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q),
    )
  }, [currencySearch, worldCurrencies])

  const currentCurrencyMeta = useMemo(
    () => getCurrencyMeta(currency, liveRates),
    [currency, liveRates],
  )

  const formatMoney = (usdAmount: number) => {
    const amount = usdAmount * currentCurrencyMeta.rate
    try {
      return new Intl.NumberFormat(currentLangMeta.bcp47, {
        style: 'currency',
        currency: currentCurrencyMeta.code,
        minimumFractionDigits: currentCurrencyMeta.decimals,
        maximumFractionDigits: currentCurrencyMeta.decimals,
      }).format(amount)
    } catch {
      const formatted = amount.toLocaleString('en-US', {
        minimumFractionDigits: currentCurrencyMeta.decimals,
        maximumFractionDigits: currentCurrencyMeta.decimals,
      })
      return `${currentCurrencyMeta.symbol}${formatted}`
    }
  }

  const normalizedLang = normalizeLanguageCode(language)
  const t = STATIC_TRANSLATIONS[normalizedLang] || dynamicUIMap[normalizedLang] || STATIC_TRANSLATIONS.en
  const localizeCat = (name: string) => t.categoryNames[name] || name
  const localizeCatCount = (categoryName: string) => {
    const count = products.filter((p) => matchesCategoryName(p.category, categoryName)).length
    return `${count} ${t.productsSuffix}`
  }
  const localizeProduct = (product: Product) => {
    const copy = getLocalizedProductCopy(product, normalizedLang, dynamicProductMap[normalizedLang])
    let badge = product.badge
    if (badge === 'POPULAR') badge = t.popular
    else if (badge === 'NEW') badge = t.newBadge
    return {
      ...product,
      localizedName: copy.name,
      localizedFit: copy.fit,
      localizedDescription: copy.description,
      localizedCategory: localizeCat(product.category),
      localizedBadge: badge || t.topRated,
    }
  }

  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const subtotal = products.reduce((sum, product) => sum + product.price * (cart[product.id] || 0), 0)
  const freeShippingThreshold = 75
  const freeShippingRemaining = Math.max(0, freeShippingThreshold - subtotal)
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100)

  const matchesCategoryName = (productCategory: string, targetCategory: string) => {
    if (targetCategory === 'All parts' || targetCategory === 'All Categories') return true
    const prodLower = productCategory.toLowerCase()
    const targetLower = targetCategory.toLowerCase()
    if (prodLower.includes(targetLower) || targetLower.includes(prodLower)) return true
    const aliases = searchScopeAliases[targetCategory]
    if (aliases) {
      return aliases.some(
        (alias) => prodLower.includes(alias.toLowerCase()) || alias.toLowerCase().includes(prodLower),
      )
    }
    return false
  }

  const visibleProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesCat = matchesCategoryName(product.category, activeCategory)
        const loc = getLocalizedProductCopy(product, language)
        const matchesSearch =
          !search ||
          `${product.name} ${loc.name} ${product.category} ${localizeCat(product.category)} ${product.fit} ${loc.fit} ${product.sku}`
            .toLowerCase()
            .includes(search.toLowerCase())
        const matchesScope =
          searchScope === 'All Categories' || matchesCategoryName(product.category, searchScope)
        return matchesCat && matchesSearch && matchesScope
      }),
    [activeCategory, search, searchScope, products, language],
  )

  const dealProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.placement === 'deals' ||
          (p.oldPrice !== undefined && p.oldPrice > p.price),
      ),
    [products],
  )

  const totalDealPages = Math.max(1, Math.ceil(dealProducts.length / 2))

  const promoSlot1 = useMemo(
    () => products.find((p) => p.placement === 'promo-yellow') || null,
    [products],
  )
  const promoSlot2 = useMemo(
    () => products.find((p) => p.placement === 'promo-blue') || null,
    [products],
  )
  const promoSlot3 = useMemo(
    () => products.find((p) => p.placement === 'promo-top') || null,
    [products],
  )
  const promoSlot4 = useMemo(
    () => products.find((p) => p.placement === 'promo-bottom') || null,
    [products],
  )
  const workshopProduct = useMemo(
    () => products.find((p) => p.placement === 'workshop') || null,
    [products],
  )
  const bottomBannerProducts = useMemo(
    () => products.filter((p) => p.placement === 'bottom-banner').slice(0, 3),
    [products],
  )

  const getCategoryProducts = (categoryName: string) =>
    products.filter((p) => matchesCategoryName(p.category, categoryName)).slice(0, 4)

  const primaryShowcaseCat = categories[0]?.name || 'Shovel Heads'
  const secondaryShowcaseCat = categories[1]?.name || 'Handle Shovel'
  const primaryShowcase = getCategoryProducts(primaryShowcaseCat)
  const secondaryShowcase = getCategoryProducts(secondaryShowcaseCat)

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [recentlyViewedIds, products],
  )

  const time = {
    days: Math.floor(secondsLeft / 86400),
    hours: Math.floor((secondsLeft % 86400) / 3600),
    minutes: Math.floor((secondsLeft % 3600) / 60),
    seconds: secondsLeft % 60,
  }

  const notify = (message: string) => setToast(message)

  const selectCategoryAndScroll = (category: string) => {
    setActiveCategory(category)
    setSearch('')
    setSearchScope('All Categories')
    setCategoryMenuOpen(false)
    setMobileMenuOpen(false)
    if (category === 'All parts') {
      navigateTo('#/')
      setTimeout(() => {
        document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' })
      }, 60)
      return
    }
    navigateTo(`#/category/${encodeURIComponent(category)}`)
  }

  const addToCart = (product: Product, qty = 1) => {
    if (product.stock <= 0) {
      notify(`${getLocalizedProductCopy(product, normalizedLang, dynamicProductMap[normalizedLang]).name} · Out of stock`)
      return
    }
    const existingQty = cart[product.id] || 0
    if (existingQty + qty > product.stock) {
      setCheckoutDone(null)
      setCart((current) => ({ ...current, [product.id]: product.stock }))
      notify(`Only ${product.stock} in stock (${product.sku})`)
      return
    }
    setCheckoutDone(null)
    setCart((current) => ({ ...current, [product.id]: existingQty + qty }))
  }

  const [heroCardIndex, setHeroCardIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroCardIndex((prev) => (prev + 1) % 3)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [])

  const [routeHash, setRouteHash] = useState<string>(() => window.location.hash || '#/')
  const [lastPlacedOrderId, setLastPlacedOrderId] = useState<string | null>(null)
  const { barsHidden: mobileBarsHidden, miniCatsVisible } = useMobileScrollChrome(routeHash)

  useEffect(() => {
    const onHashChange = () => setRouteHash(window.location.hash || '#/')
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigateTo = (hash: string) => {
    const normalized = hash.startsWith('#') ? hash : `#${hash}`
    if (window.location.hash !== normalized) {
      window.location.hash = normalized
    }
    setRouteHash(normalized)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openQuickView = (product: Product) => {
    setRecentlyViewedIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 4))
    navigateTo(`#/product/${product.id}`)
  }

  const toggleFavorite = (product: Product) => {
    const saved = favorites.includes(product.id)
    setFavorites((current) =>
      saved ? current.filter((id) => id !== product.id) : [...current, product.id],
    )
  }

  const setQuantity = (id: number, delta: number) => {
    const prod = products.find((p) => p.id === id)
    setCart((current) => {
      const next = { ...current }
      const rawQty = (current[id] || 0) + delta
      if (rawQty <= 0) {
        delete next[id]
      } else if (prod && rawQty > prod.stock) {
        next[id] = Math.max(1, prod.stock)
        notify(`Only ${prod.stock} units available`)
      } else {
        next[id] = rawQty
      }
      return next
    })
  }

  const removeFromCart = (id: number) => {
    setCart((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  const submitNewsletter = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!newsletterEmail.trim()) return
    setNewsletterDone(true)
    notify(t.toasts.subscribed)
  }

  const submitAuth = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!authEmail.trim()) return
    const display = authName.trim() || authEmail.split('@')[0]
    setUserName(display)
    setAuthModalOpen(false)
    notify(`${t.toasts.welcomeBack} ${display}`)
  }

  const selectCurrency = (next: CurrencyCode) => {
    setCurrency(next)
    setCurrencyOpen(false)
    setCurrencySearch('')
    saveUserLocaleOverride(next, language)
    const meta = getCurrencyMeta(next, liveRates)
    notify(`${t.toasts.currencySwitched} ${next} (${meta.label})`)
  }

  const selectLanguage = (next: LanguageCode) => {
    const norm = normalizeLanguageCode(next)
    setLanguage(norm)
    setLanguageOpen(false)
    setLanguageSearch('')
    saveUserLocaleOverride(currency, norm)
    const meta = getLanguageMeta(norm)
    const nextT = STATIC_TRANSLATIONS[norm] || dynamicUIMap[norm] || t
    notify(`${nextT.toasts.languageSet} ${meta.nativeName} (${meta.name})`)
  }

  const [splashPhase, setSplashPhase] = useState<'hold' | 'reveal' | 'done'>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return 'done'
    }
    return 'hold'
  })

  useEffect(() => {
    if (splashPhase === 'done') return
    const revealTimer = window.setTimeout(() => setSplashPhase('reveal'), 2050)
    const doneTimer = window.setTimeout(() => setSplashPhase('done'), 2850)
    return () => {
      window.clearTimeout(revealTimer)
      window.clearTimeout(doneTimer)
    }
  }, [])

  return (
    <>
      <SplashScreen phase={splashPhase} />
      <div className={`app theme-${siteContent.themeAccent || 'blue'}`}>
      <div className="topline desktop-topline">
        <div className="topline-bg" aria-hidden="true" />
        <div className="topline-inner">
          <p>
            <span
              className="topline-region-chip"
              title={`${t.detectedLocationPrefix} ${region.countryName}`}
            >
              {region.flag} {region.countryName}
            </span>{' '}
            <span>
              {siteContent.toplineAnnouncement || `${currency} · ${currentLangMeta.nativeName}`}
            </span>
          </p>
          <nav aria-label={t.contactUs}>
            <a
              href="#/contact"
              onClick={(e) => {
                e.preventDefault()
                navigateTo('#/contact')
              }}
            >
              {t.contactUs}
            </a>

            <div className="topline-locale-group" ref={localeMenuRef}>
              <div className="topline-dropdown-wrap">
                <button
                  type="button"
                  className="topline-select-btn"
                  aria-expanded={currencyOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setCurrencyOpen((open) => !open)
                    setLanguageOpen(false)
                  }}
                >
                  <span>{currency}</span>
                  <ChevronDown size={13} className={currencyOpen ? 'rotated' : ''} />
                </button>
                {currencyOpen && (
                  <div
                    className="topline-dropdown-menu topline-currency-menu"
                    role="menu"
                    aria-label="Select currency"
                  >
                    <input
                      type="search"
                      className="topline-currency-search"
                      placeholder={t.searchCurrencyPlaceholder}
                      value={currencySearch}
                      onChange={(e) => setCurrencySearch(e.target.value)}
                      autoFocus
                    />
                    <div className="topline-currency-list">
                      {filteredCurrencies.map((cfg) => (
                        <button
                          key={cfg.code}
                          type="button"
                          role="menuitem"
                          className={`topline-dropdown-item ${currency === cfg.code ? 'is-active' : ''}`}
                          onClick={() => selectCurrency(cfg.code)}
                        >
                          <span>
                            <strong>{cfg.code}</strong> · {cfg.label}
                          </span>
                          <small>{cfg.symbol}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="topline-dropdown-wrap">
                <button
                  type="button"
                  className="topline-select-btn"
                  aria-expanded={languageOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setLanguageOpen((open) => !open)
                    setCurrencyOpen(false)
                  }}
                >
                  <Globe size={13} />
                  <span>{translatingLang ? '...' : currentLangMeta.nativeName}</span>
                  <ChevronDown size={13} className={languageOpen ? 'rotated' : ''} />
                </button>
                {languageOpen && (
                  <div
                    className="topline-dropdown-menu topline-lang-menu"
                    role="menu"
                    aria-label="Select language"
                  >
                    <input
                      type="search"
                      className="topline-currency-search"
                      placeholder={t.searchLanguagePlaceholder || 'Search language or country...'}
                      value={languageSearch}
                      onChange={(e) => setLanguageSearch(e.target.value)}
                      autoFocus
                    />
                    <div className="topline-currency-list">
                      {filteredLanguages.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          role="menuitem"
                          className={`topline-dropdown-item ${normalizedLang === lang.code ? 'is-active' : ''}`}
                          onClick={() => selectLanguage(lang.code)}
                        >
                          <span>
                            <strong>{lang.nativeName}</strong>
                            <small className="lang-hint"> · {lang.name}</small>
                          </span>
                          {normalizedLang === lang.code && <Check size={13} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              className="topline-auth-btn"
              onClick={() => (userName ? setUserName(null) : setAuthModalOpen(true))}
            >
              {userName ? `${t.hiPrefix} ${userName} (${t.signOut})` : t.signInRegister}
            </button>
          </nav>
        </div>
      </div>

      <header className="header-wrap desktop-header">
        <div className="header-main page-width">
          <button
            className="mobile-menu icon-control"
            aria-label="Open navigation"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu size={22} />
          </button>

          <a
            className="brand"
            href="#/"
            aria-label="Home"
            onClick={(e) => {
              e.preventDefault()
              setActiveCategory('All parts')
              navigateTo('#/')
            }}
          >
            <span className="brand-mark">
              <Cog size={30} strokeWidth={2.5} />
            </span>
            <span>
              {siteContent.brandMain || 'GUPTA'}
              <span className="brand-pro">{siteContent.brandHighlight || 'FORGE'}</span>
            </span>
          </a>

          <form
            className="search-field"
            onSubmit={(event) => {
              event.preventDefault()
              document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <div className="category-dropdown-wrap" ref={categoryMenuRef}>
              <button
                type="button"
                className="shop-category"
                aria-expanded={categoryMenuOpen}
                onClick={() => setCategoryMenuOpen((open) => !open)}
              >
                <Menu size={16} />
                <span>
                  {activeCategory === 'All parts'
                    ? t.shopByCategory
                    : localizeCat(activeCategory)}
                </span>
                <ChevronDown size={13} className={categoryMenuOpen ? 'rotated' : ''} />
              </button>

              {categoryMenuOpen && (
                <div className="category-dropdown" role="menu">
                  <button
                    type="button"
                    className={`category-dropdown-item ${activeCategory === 'All parts' ? 'is-active' : ''}`}
                    onClick={() => selectCategoryAndScroll('All parts')}
                  >
                    <span>{t.allCategories}</span>
                    <small>
                      {products.length} {t.itemsSuffix}
                    </small>
                  </button>
                  {categories.map((cat) => {
                    const FallbackIcon = CATEGORY_ICONS[cat.iconKey] || Package
                    return (
                      <button
                        type="button"
                        key={cat.id || cat.name}
                        className={`category-dropdown-item ${activeCategory === cat.name ? 'is-active' : ''}`}
                        onClick={() => selectCategoryAndScroll(cat.name)}
                      >
                        <span className="dropdown-cat-left">
                          <Icons8Icon
                            src={photo(cat.icons8, 80)}
                            fallback={FallbackIcon}
                            size={20}
                          />
                          <span>{localizeCat(cat.name)}</span>
                        </span>
                        <small>{localizeCatCount(cat.name)}</small>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <input
              aria-label="Search parts and accessories"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={siteContent.searchPlaceholder || t.searchPlaceholder}
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <X size={15} />
              </button>
            )}
            <button aria-label="Search" type="submit" className="search-submit">
              <Search size={18} />
            </button>
          </form>

          <div className="header-quicklinks">
            <button className="help-link" onClick={() => navigateTo('#/help')}>
              <Headphones size={20} />
              <span>{t.helpCenter}</span>
            </button>

            <button
              className="header-icon"
              aria-label={`Saved items (${favorites.length})`}
              onClick={() => navigateTo('#/wishlist')}
            >
              <Heart size={20} />
              {favorites.length > 0 && <i>{favorites.length}</i>}
            </button>

            <button
              className="header-cart"
              aria-label={`Cart with ${cartCount} items`}
              onClick={() => navigateTo('#/cart')}
            >
              <span className="cart-icon">
                <ShoppingCart size={21} />
                {cartCount > 0 && <i>{cartCount}</i>}
              </span>
              <span className="cart-label">
                <small>{t.shoppingCart}</small>
                <b>{formatMoney(subtotal)}</b>
              </span>
            </button>
          </div>
        </div>

        <nav className="header-category-strip" aria-label="Shop by category">
          <div className="page-width header-category-inner">
            {categories.map((item) => {
              const FallbackIcon = CATEGORY_ICONS[item.iconKey] || Package
              const isSelected =
                routeHash === `#/category/${encodeURIComponent(item.name)}` ||
                (routeHash === '#/' && activeCategory === item.name)
              return (
                <button
                  type="button"
                  key={item.id || item.name}
                  className={`header-cat-btn ${isSelected ? 'is-active' : ''}`}
                  onClick={() => selectCategoryAndScroll(item.name)}
                >
                  <span className={`header-cat-ico icon-${item.color}`}>
                    <Icons8Icon src={photo(item.icons8, 96)} fallback={FallbackIcon} size={22} />
                  </span>
                  <span>{localizeCat(item.name)}</span>
                </button>
              )
            })}
          </div>
        </nav>
      </header>

      {routeHash !== '#/search' && routeHash !== '#/add-address' && (
        <MobileAppHeader
          region={region}
          currency={currency}
          search={search}
          cartCount={cartCount}
          brandMain={siteContent.brandMain || 'GUPTA'}
          brandHighlight={siteContent.brandHighlight || 'FORGE'}
          categories={categories}
          barsHidden={mobileBarsHidden}
          miniCatsVisible={miniCatsVisible}
          addressLabel={activeDeliveryAddress?.label || 'HOME'}
          addressText={activeDeliveryAddress?.fullLine || `${region.countryName} · Direct Export Hub`}
          onSelectCategory={(catName) => selectCategoryAndScroll(catName)}
          onSearchChange={setSearch}
          onOpenSearchPage={() => navigateTo('#/search')}
          onOpenLocalePicker={() => setMobileLocaleOpen(true)}
          onOpenAddressModal={() => setAddressModalOpen(true)}
          onOpenCart={() => navigateTo('#/cart')}
        />
      )}

      <main id="top">
        {(() => {
          if (routeHash === '#/add-address') {
            return (
              <MobileAddAddressPage
                region={region}
                initialMode={addAddressMode}
                onBack={() => {
                  if (window.history.length > 1) window.history.back()
                  else navigateTo('#/')
                }}
                onSaveNewAddress={(newAddr) => {
                  setSavedAddresses((prev) => [newAddr, ...prev])
                  setSelectedAddressId(newAddr.id)
                  navigateTo('#/')
                }}
              />
            )
          }
          if (routeHash === '#/search') {
            return (
              <MobileSearchPage
                region={region}
                search={search}
                cartCount={cartCount}
                categories={categories}
                products={products}
                favorites={favorites}
                formatMoney={formatMoney}
                localizeProduct={localizeProduct}
                localizeCat={localizeCat}
                onSearchChange={setSearch}
                onBack={() => {
                  if (window.history.length > 1) window.history.back()
                  else navigateTo('#/')
                }}
                onOpenCart={() => navigateTo('#/cart')}
                onExploreAll={() => navigateTo('#/explore')}
                onSelectCategory={(cat) => selectCategoryAndScroll(cat)}
                onOpenProduct={openQuickView}
                onAddToCart={(prod) => addToCart(prod, 1)}
                onToggleFavorite={toggleFavorite}
              />
            )
          }
          if (routeHash === '#/explore') {
            return (
              <MobileExploreView
                products={products}
                categories={categories}
                initialCategory={activeCategory === 'All parts' ? 'All' : activeCategory}
                search={search}
                favorites={favorites}
                localizeProduct={localizeProduct}
                localizeCat={localizeCat}
                formatMoney={formatMoney}
                onBackHome={() => {
                  setActiveCategory('All parts')
                  navigateTo('#/')
                }}
                onSearchChange={setSearch}
                onSelectCategoryRoute={(cat) => selectCategoryAndScroll(cat)}
                onOpenProduct={openQuickView}
                onAddToCart={(prod) => addToCart(prod, 1)}
                onToggleFavorite={toggleFavorite}
              />
            )
          }
          if (routeHash.startsWith('#/category/')) {
            const catName = decodeURIComponent(routeHash.replace('#/category/', ''))
            const catMeta = categories.find(
              (c) => c.name.toLowerCase() === catName.toLowerCase(),
            )
            return (
              <>
                <div className="desktop-only-chrome">
                  <CategoryPage
                    categoryName={catMeta?.name || catName}
                    categoryMeta={catMeta}
                    products={products}
                    favorites={favorites}
                    formatMoney={formatMoney}
                    onBackHome={() => navigateTo('#/')}
                    onOpenProduct={openQuickView}
                    onAddToCart={(prod) => addToCart(prod, 1)}
                    onToggleFavorite={toggleFavorite}
                  />
                </div>
                <div className="mobile-only-chrome">
                  <MobileExploreView
                    products={products}
                    categories={categories}
                    initialCategory={catMeta?.name || catName}
                    search={search}
                    favorites={favorites}
                    localizeProduct={localizeProduct}
                    localizeCat={localizeCat}
                    formatMoney={formatMoney}
                    onBackHome={() => {
                      setActiveCategory('All parts')
                      navigateTo('#/')
                    }}
                    onSearchChange={setSearch}
                    onSelectCategoryRoute={(cat) => selectCategoryAndScroll(cat)}
                    onOpenProduct={openQuickView}
                    onAddToCart={(prod) => addToCart(prod, 1)}
                    onToggleFavorite={toggleFavorite}
                  />
                </div>
              </>
            )
          }
          if (routeHash === '#/contact') {
            return (
              <ContactPage
                brandName={`${siteContent.brandMain || 'GUPTA'} ${siteContent.brandHighlight || 'FORGE'}`}
                phone={siteContent.footer.phone}
                email={siteContent.footer.email}
                hours={siteContent.footer.hours}
                onBackHome={() => navigateTo('#/')}
                onOpenHelp={() => navigateTo('#/help')}
                notify={notify}
              />
            )
          }
          if (routeHash === '#/help') {
            return (
              <HelpCenterPage
                onBackHome={() => navigateTo('#/')}
                onOpenContact={() => navigateTo('#/contact')}
                onOpenOrders={() => navigateTo('#/orders')}
              />
            )
          }
          if (routeHash.startsWith('#/product/')) {
            const pid = Number(routeHash.replace('#/product/', ''))
            const pdpProduct = products.find((p) => p.id === pid) || products[0]
            if (pdpProduct) {
              const related = products
                .filter((p) => p.category === pdpProduct.category && p.id !== pdpProduct.id)
                .slice(0, 5)
              const q = search.trim().toLowerCase()
              const searchedMatches = q
                ? products.filter(
                    (p) =>
                      p.id !== pdpProduct.id &&
                      `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(q),
                  )
                : []
              const viewedOrSearched = [...recentlyViewedProducts, ...searchedMatches].filter(
                (p, idx, arr) =>
                  p.id !== pdpProduct.id && arr.findIndex((x) => x.id === p.id) === idx,
              )
              const relatedIds = new Set(related.map((r) => r.id))
              const stillLooking =
                viewedOrSearched.length > 0
                  ? viewedOrSearched.slice(0, 5)
                  : products
                      .filter((p) => p.id !== pdpProduct.id && !relatedIds.has(p.id))
                      .slice(0, 5)
              const customerFirstName = userName ? userName.trim().split(/\s+/)[0] : null
              return (
                <Suspense fallback={null}>
                  <ProductDetailPage
                    product={pdpProduct}
                    relatedProducts={related}
                    stillLookingProducts={stillLooking}
                    customerFirstName={customerFirstName}
                    favorites={favorites}
                    isFavorite={favorites.includes(pdpProduct.id)}
                    formatMoney={formatMoney}
                    onBackHome={() => navigateTo('#/')}
                    onSelectCategory={(cat) => {
                      navigateTo('#/')
                      selectCategoryAndScroll(cat)
                    }}
                    onAddToCart={(prod, qty) => addToCart(prod, qty)}
                    onBuyNow={(prod, qty) => {
                      addToCart(prod, qty)
                      navigateTo('#/checkout')
                    }}
                    onToggleFavorite={(id) => {
                      const p = products.find((x) => x.id === id)
                      if (p) toggleFavorite(p)
                    }}
                    onOpenProduct={openQuickView}
                  />
                </Suspense>
              )
            }
          }
          if (routeHash === '#/cart') {
            const cartItems = Object.entries(cart)
              .filter(([, q]) => q > 0)
              .map(([id, q]) => ({ product: products.find((p) => p.id === Number(id))!, qty: q }))
              .filter((e) => Boolean(e.product))
            return (
              <CartPage
                items={cartItems}
                subtotal={subtotal}
                freeShipThreshold={freeShippingThreshold}
                formatMoney={formatMoney}
                onUpdateQty={setQuantity}
                onRemove={(id) => setQuantity(id, -9999)}
                onOpenProduct={openQuickView}
                onContinueShopping={() => navigateTo('#/')}
                onProceedCheckout={() => navigateTo('#/checkout')}
                onOpenProfile={() => navigateTo('#/profile')}
              />
            )
          }
          if (routeHash === '#/checkout') {
            const cartItems = Object.entries(cart)
              .filter(([, q]) => q > 0)
              .map(([id, q]) => ({ product: products.find((p) => p.id === Number(id))!, qty: q }))
              .filter((e) => Boolean(e.product))
            return (
              <CheckoutPage
                items={cartItems}
                subtotal={subtotal}
                freeShipThreshold={freeShippingThreshold}
                defaultEmail={authEmail}
                defaultName={authName}
                savedAddresses={savedAddresses}
                selectedAddressId={selectedAddressId}
                onSelectAddress={setSelectedAddressId}
                onOpenAddressModal={() => setAddressModalOpen(true)}
                onOpenProfile={() => navigateTo('#/profile')}
                formatMoney={formatMoney}
                onUpdateQty={setQuantity}
                onBackToCart={() => navigateTo('#/cart')}
                onPlaceOrder={({ customer, email, paymentMethod, total }) => {
                  const ordId = `ORD-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`
                  const summary = cartItems.map((i) => `${i.qty}× ${i.product.sku}`).join(', ')
                  const count = cartItems.reduce((s, i) => s + i.qty, 0)
                  mutateStore((prev) => ({
                    ...prev,
                    transactions: [
                      {
                        id: ordId,
                        customer,
                        email,
                        date: new Date().toISOString().slice(0, 10),
                        itemsCount: count,
                        itemsSummary: summary,
                        total,
                        paymentMethod,
                        status: 'Paid',
                      },
                      ...prev.transactions,
                    ],
                  }))
                  setCart({})
                  setLastPlacedOrderId(ordId)
                  notify(`Order ${ordId} placed!`)
                  navigateTo('#/orders')
                  return ordId
                }}
              />
            )
          }
          if (routeHash === '#/orders') {
            return (
              <OrdersPage
                orders={transactions}
                lastPlacedOrderId={lastPlacedOrderId}
                formatMoney={formatMoney}
                onContinueShopping={() => navigateTo('#/')}
              />
            )
          }
          if (routeHash === '#/profile') {
            return (
              <ProfileHubPage
                userName={userName}
                email={authEmail}
                region={region}
                currency={currency}
                languageName={currentLangMeta.nativeName}
                ordersCount={transactions.length}
                favoritesCount={favorites.length}
                cartCount={cartCount}
                onBackHome={() => navigateTo('#/')}
                onOpenAuth={() => setAuthModalOpen(true)}
                onSignOut={() => setUserName(null)}
                onOpenOrders={() => navigateTo('#/orders')}
                onOpenWishlist={() => navigateTo('#/wishlist')}
                onOpenCart={() => navigateTo('#/cart')}
                onOpenLocale={() => setMobileLocaleOpen(true)}
                onOpenHelp={() => navigateTo('#/help')}
                onOpenContact={() => navigateTo('#/contact')}
              />
            )
          }
          if (routeHash === '#/wishlist') {
            return (
              <WishlistPage
                items={products.filter((p) => favorites.includes(p.id))}
                formatMoney={formatMoney}
                onOpenProduct={openQuickView}
                onAddToCart={(prod) => addToCart(prod, 1)}
                onRemove={(id) => {
                  const p = products.find((x) => x.id === id)
                  if (p) toggleFavorite(p)
                }}
                onContinueShopping={() => navigateTo('#/')}
              />
            )
          }
          return (
            <>
              <MobileHomeFeed
                categories={categories}
                products={products}
                dealProducts={dealProducts}
                siteContent={siteContent}
                favorites={favorites}
                localizeProduct={localizeProduct}
                localizeCat={localizeCat}
                formatMoney={formatMoney}
                onSelectCategory={(catName) => selectCategoryAndScroll(catName)}
                onSeeAllCategories={() => navigateTo('#/explore')}
                onOpenProduct={openQuickView}
                onAddToCart={(prod) => addToCart(prod, 1)}
                onToggleFavorite={toggleFavorite}
                onOpenCheckout={() => navigateTo('#/checkout')}
              />
              <div className="desktop-only-chrome">
        <a href="#deals" className="promo-marquee" aria-label={siteContent.dealsTitle || t.dealsTitle}>
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div className="marquee-group" key={dup} aria-hidden={dup === 1}>
                {siteContent.marqueeText ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 18 }}>
                    <strong>{siteContent.marqueeText}</strong>
                    <span className="marquee-sep">•</span>
                    <strong>{siteContent.marqueeText}</strong>
                    <span className="marquee-sep">•</span>
                  </span>
                ) : products.length > 0 ? (
                  products.slice(0, 6).map((prod) => {
                    const loc = localizeProduct(prod)
                    return (
                      <span
                        key={`${dup}-${prod.id}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 18 }}
                      >
                        <span className="marquee-pill">{loc.localizedBadge}</span>
                        <strong>
                          {loc.localizedName} — {formatMoney(prod.price)}
                        </strong>
                        <span className="marquee-sep">•</span>
                      </span>
                    )
                  })
                ) : (
                  Array.from({ length: 4 }, (_, idx) => (
                    <span key={`${dup}-wf-${idx}`} className="wf-marquee-group">
                      <span className="wf-pill-bar" />
                      <span className="wf-text-bar" />
                      <span className="marquee-sep">•</span>
                    </span>
                  ))
                )}
              </div>
            ))}
          </div>
        </a>

        {(() => {
          const heroSlides = [
            {
              eyebrow: siteContent.hero.eyebrow,
              title: siteContent.hero.title || 'FORGED STEEL TOOLS',
              subtitle: siteContent.hero.subtitle,
              description: siteContent.hero.description,
              ledger: ['KING TOMBOW', 'Rhyme Elephant', 'KING RABBIT', '20ft / 40ft FCL Export'],
              ctaLabel: siteContent.hero.ctaLabel || t.shopParts,
              image: siteContent.hero.image,
              badgeTop: siteContent.hero.badgeTop,
              badgeMain: siteContent.hero.badgeMain,
              badgeBottom: siteContent.hero.badgeBottom,
            },
            {
              eyebrow: 'AGRICULTURAL & CONTRACTOR SERIES',
              title: 'HANDLE SHOVELS & FORKS',
              subtitle: 'D-Grip Ash Wood, Fiberglass & Forged 4-Tine Spading Forks',
              description: 'Engineered for heavy excavation, orchard turning, and landscaping with reinforced riveted sockets.',
              ledger: ['JQ-S501SD', 'JQ-S518-3-7PD', 'JQ-F102MY', '500 Doz / 20ft FCL'],
              ctaLabel: 'Shop Handle Shovel',
              image: '/__uploads/real-JQ-S501SD.png',
              badgeTop: 'SERIES',
              badgeMain: 'HEAVY',
              badgeBottom: 'D-GRIP',
            },
            {
              eyebrow: 'TEMPERED 65MN SPRING STEEL',
              title: 'MACHETES, PICKAXES & HOES',
              subtitle: 'Export Cane Blades, 5 lb Rail-Steel Mattocks & Eye Hoes',
              description: 'Heat-treated cutting edges packed in 48-piece export master cartons for global agricultural distributors.',
              ledger: ['JQ-M204', 'JQ-P401', 'JQ-H301', '48 Pcs / Carton'],
              ctaLabel: 'Shop Machete',
              image: '/__uploads/real-JQ-M204.png',
              badgeTop: '65MN',
              badgeMain: 'FORGED',
              badgeBottom: 'EXPORT',
            },
          ]
          const hasHeroCards = Boolean(siteContent.hero.title || siteContent.hero.image)
          return (
        <div className={`hero-shell page-width${hasHeroCards ? ' hero-has-notch' : ''}`}>
        <section className={`hero hero-slide-${heroCardIndex}`} aria-label={siteContent.dealsTitle || t.dealsTitle}>
          <div className="hero-skyline-backdrop" aria-hidden="true">
            <img src="/__uploads/hero-skyline-bg.png" alt="" />
          </div>
          <div className="hero-diagonal-canvas" aria-hidden="true" />
          {hasHeroCards ? (() => {
            const activeCard = heroSlides[heroCardIndex % heroSlides.length]
            return (
            <>
              <div className="hero-copy" key={`copy-${heroCardIndex}`}>
                {activeCard.eyebrow && (
                  <span className="hero-eyebrow">
                    <span className="hero-eyebrow-bar" />
                    {activeCard.eyebrow}
                  </span>
                )}
                <h1>
                  <strong>{activeCard.title}</strong>
                </h1>
                {activeCard.subtitle && <h2>{activeCard.subtitle}</h2>}
                {activeCard.description && <p>{activeCard.description}</p>}
                <div className="hero-brand-ledger">
                  {activeCard.ledger.map((item, idx) => (
                    <span key={item} className={idx === activeCard.ledger.length - 1 ? 'is-fcl' : ''}>
                      {item}
                    </span>
                  ))}
                </div>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="hero-cta"
                    onClick={() => {
                      const cta = (activeCard.ctaLabel || '').toLowerCase()
                      const matchedCat = categories.find((c) => cta.includes(c.name.toLowerCase()))
                      selectCategoryAndScroll(matchedCat ? matchedCat.name : 'All parts')
                    }}
                  >
                    {activeCard.ctaLabel} <ArrowRight size={16} strokeWidth={2.5} />
                  </button>
                </div>
              </div>

              {activeCard.image ? (
                <div className="hero-oils hero-photo-visual" key={`img-${heroCardIndex}`}>
                  <img
                    className="hero-cutout-img"
                    src={photo(activeCard.image, 900)}
                    alt={activeCard.title}
                  />
                </div>
              ) : (
                <div className="hero-oils hero-wf-media" style={{ right: 40, width: '42%', top: 44 }}>
                  <ImageIcon size={36} strokeWidth={1.5} />
                </div>
              )}

              {activeCard.badgeMain && (
                <div className="hero-spec-stamp">
                  <span>{activeCard.badgeTop}</span>
                  <b>{activeCard.badgeMain}</b>
                  <small>{activeCard.badgeBottom}</small>
                </div>
              )}
            </>
            )
          })() : currentHeroProduct ? (() => {
            const loc = localizeProduct(currentHeroProduct)
            return (
              <>
                <div className="hero-copy">
                  <span className="hero-eyebrow">
                    <span className="hero-eyebrow-bar" />
                    {loc.localizedCategory}
                  </span>
                  <h1>
                    <strong>{loc.localizedName}</strong>
                  </h1>
                  <h2>{loc.localizedFit}</h2>
                  <p>{loc.localizedDescription}</p>
                  <div className="hero-actions">
                    <button
                      type="button"
                      className="hero-cta"
                      onClick={() => openQuickView(currentHeroProduct)}
                    >
                      {formatMoney(currentHeroProduct.price)} · {t.shopParts} <ArrowRight size={15} strokeWidth={2.5} />
                    </button>
                    <button
                      type="button"
                      className="hero-learn"
                      onClick={() => selectCategoryAndScroll(currentHeroProduct.category)}
                    >
                      {t.viewAll} <ArrowRight size={14} />
                    </button>
                  </div>
                </div>

                <div className="hero-oils hero-photo-visual">
                  <img
                    className="hero-cutout-img"
                    src={photo(currentHeroProduct.image, 900)}
                    alt={loc.localizedName}
                  />
                </div>

                <div className="hero-spec-stamp">
                  <span>{currentHeroProduct.sku}</span>
                  <b>{loc.localizedBadge}</b>
                  <small>{formatMoney(currentHeroProduct.price)}</small>
                </div>

                {heroProducts.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="hero-nav hero-prev"
                      aria-label="Previous slide"
                      onClick={() =>
                        setHeroIndex((i) => (i - 1 + heroProducts.length) % heroProducts.length)
                      }
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className="hero-nav hero-next"
                      aria-label="Next slide"
                      onClick={() => setHeroIndex((i) => (i + 1) % heroProducts.length)}
                    >
                      <ChevronRight size={18} />
                    </button>
                    <div className="hero-pagination" role="tablist" aria-label="Featured slides">
                      {heroProducts.map((slideProd, idx) => (
                        <button
                          key={slideProd.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === heroIndex % heroProducts.length}
                          aria-label={slideProd.name}
                          className={idx === heroIndex % heroProducts.length ? 'is-active' : ''}
                          onClick={() => setHeroIndex(idx)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            )
          })() : (
            <div className="hero-wireframe">
              <div className="hero-wf-copy">
                <span className="wf-bar wf-w-120 wf-h-14" />
                <span className="wf-bar wf-w-320 wf-h-36" />
                <span className="wf-bar wf-w-260 wf-h-20" />
                <span className="wf-bar wf-w-340 wf-h-14" />
                <div className="wf-btn-row">
                  <span className="wf-btn-block wf-dark" />
                  <span className="wf-btn-block wf-light" />
                </div>
              </div>
              <div className="hero-wf-media">
                <ImageIcon size={40} strokeWidth={1.5} />
              </div>
            </div>
          )}
        </section>
        {hasHeroCards && (
          <div className="hero-notch" role="tablist" aria-label="Hero showcase slides">
            {heroSlides.map((c, idx) => (
              <button
                type="button"
                key={c.title}
                role="tab"
                aria-selected={heroCardIndex === idx}
                aria-label={`Slide ${idx + 1}: ${c.title}`}
                className={`hero-notch-dot ${heroCardIndex === idx ? 'is-active' : ''}`}
                onClick={() => setHeroCardIndex(idx)}
              />
            ))}
          </div>
        )}
        </div>
          )
        })()}

        <section className="promo-grid page-width" aria-label={t.dealsTitle}>
          {/* Card 1: Preserves exact yellow color (#ffc91f) */}
          <button
            type="button"
            className="promo-tile promo-yellow"
            onClick={() =>
              promoSlot1 ? openQuickView(promoSlot1) : selectCategoryAndScroll(categories[0]?.name || 'All parts')
            }
          >
            {siteContent.promoCards.yellow.title || siteContent.promoCards.yellow.image ? (
              <>
                {siteContent.promoCards.yellow.kicker && (
                  <span className="promo-kicker">{siteContent.promoCards.yellow.kicker}</span>
                )}
                <h2>{siteContent.promoCards.yellow.title}</h2>
                {siteContent.promoCards.yellow.description && (
                  <p>{siteContent.promoCards.yellow.description}</p>
                )}
                {siteContent.promoCards.yellow.ctaLabel && (
                  <span className="promo-button">
                    {siteContent.promoCards.yellow.ctaLabel} <ArrowRight size={14} />
                  </span>
                )}
                {siteContent.promoCards.yellow.image && (
                  <span
                    className="promo-image promo-wheel"
                    style={{
                      backgroundImage: `url('${photo(siteContent.promoCards.yellow.image, 700)}')`,
                    }}
                  />
                )}
              </>
            ) : promoSlot1 ? (() => {
              const loc = localizeProduct(promoSlot1)
              return (
                <>
                  <span className="promo-kicker">{loc.localizedBadge} · {loc.localizedCategory}</span>
                  <h2>{loc.localizedName}</h2>
                  <p>{loc.localizedFit}</p>
                  <span className="promo-button">
                    {formatMoney(promoSlot1.price)} <ArrowRight size={14} />
                  </span>
                  <span
                    className="promo-image promo-wheel"
                    style={{ backgroundImage: `url('${photo(promoSlot1.image, 700)}')` }}
                  />
                </>
              )
            })() : (
              <div className="promo-wf-inner">
                <span className="wf-bar wf-on-yellow wf-w-120 wf-h-12" />
                <span className="wf-bar wf-on-yellow wf-w-200 wf-h-28" />
                <span className="wf-bar wf-on-yellow wf-w-160 wf-h-14" />
                <span className="wf-btn-block wf-light wf-mt-auto" />
                <span className="promo-wf-circle wf-on-yellow-box">
                  <ImageIcon size={28} strokeWidth={1.5} />
                </span>
              </div>
            )}
          </button>

          {/* Card 2: Preserves exact blue color (#465ff0) */}
          <button
            type="button"
            className="promo-tile promo-blue"
            onClick={() =>
              promoSlot2 ? openQuickView(promoSlot2) : selectCategoryAndScroll(categories[1]?.name || 'All parts')
            }
          >
            {siteContent.promoCards.blue.title || siteContent.promoCards.blue.image ? (
              <>
                {siteContent.promoCards.blue.kicker && (
                  <span className="promo-kicker">{siteContent.promoCards.blue.kicker}</span>
                )}
                <h2>{siteContent.promoCards.blue.title}</h2>
                {siteContent.promoCards.blue.description && (
                  <p>{siteContent.promoCards.blue.description}</p>
                )}
                {siteContent.promoCards.blue.ctaLabel && (
                  <span className="promo-button">
                    {siteContent.promoCards.blue.ctaLabel} <ArrowRight size={14} />
                  </span>
                )}
                {siteContent.promoCards.blue.image && (
                  <span
                    className="promo-image promo-gear"
                    style={{
                      backgroundImage: `url('${photo(siteContent.promoCards.blue.image, 700)}')`,
                    }}
                  />
                )}
              </>
            ) : promoSlot2 ? (() => {
              const loc = localizeProduct(promoSlot2)
              return (
                <>
                  <span className="promo-kicker">{loc.localizedBadge} · {loc.localizedCategory}</span>
                  <h2>{loc.localizedName}</h2>
                  <p>{loc.localizedFit}</p>
                  <span className="promo-button">
                    {formatMoney(promoSlot2.price)} <ArrowRight size={14} />
                  </span>
                  <span
                    className="promo-image promo-gear"
                    style={{ backgroundImage: `url('${photo(promoSlot2.image, 700)}')` }}
                  />
                </>
              )
            })() : (
              <div className="promo-wf-inner">
                <span className="wf-bar wf-on-blue wf-w-120 wf-h-12" />
                <span className="wf-bar wf-on-blue wf-w-200 wf-h-28" />
                <span className="wf-bar wf-on-blue wf-w-160 wf-h-14" />
                <span className="wf-btn-block wf-light wf-mt-auto" />
                <span className="promo-wf-media wf-on-blue-box">
                  <ImageIcon size={28} strokeWidth={1.5} />
                </span>
              </div>
            )}
          </button>

          <div className="promo-stack">
            <button
              type="button"
              className="promo-tile promo-black"
              onClick={() =>
                promoSlot3 ? openQuickView(promoSlot3) : selectCategoryAndScroll('All parts')
              }
            >
              {siteContent.promoCards.blackTop.title || siteContent.promoCards.blackTop.image ? (
                <>
                  {siteContent.promoCards.blackTop.kicker && (
                    <span className="promo-kicker">{siteContent.promoCards.blackTop.kicker}</span>
                  )}
                  <h2>{siteContent.promoCards.blackTop.title}</h2>
                  {siteContent.promoCards.blackTop.ctaLabel && (
                    <span className="promo-button">
                      {siteContent.promoCards.blackTop.ctaLabel} <ArrowRight size={13} />
                    </span>
                  )}
                  {siteContent.promoCards.blackTop.image && (
                    <span
                      className="stack-tire"
                      style={{
                        backgroundImage: `url('${photo(siteContent.promoCards.blackTop.image, 500)}')`,
                      }}
                    />
                  )}
                </>
              ) : promoSlot3 ? (() => {
                const loc = localizeProduct(promoSlot3)
                return (
                  <>
                    <span className="promo-kicker">{loc.localizedCategory}</span>
                    <h2>{loc.localizedName}</h2>
                    <span className="promo-button">
                      {formatMoney(promoSlot3.price)} <ArrowRight size={13} />
                    </span>
                    <span
                      className="stack-tire"
                      style={{ backgroundImage: `url('${photo(promoSlot3.image, 500)}')` }}
                    />
                  </>
                )
              })() : (
                <div className="promo-wf-inner">
                  <span className="wf-bar wf-on-dark wf-w-100 wf-h-10" />
                  <span className="wf-bar wf-on-dark wf-w-160 wf-h-20" />
                  <span className="wf-btn-block wf-on-dark wf-mt-auto" />
                </div>
              )}
            </button>

            <button
              type="button"
              className="promo-tile promo-battery"
              onClick={() =>
                promoSlot4 ? openQuickView(promoSlot4) : selectCategoryAndScroll(categories[4]?.name || 'All parts')
              }
            >
              {siteContent.promoCards.blackBottom.title || siteContent.promoCards.blackBottom.image ? (
                <>
                  {siteContent.promoCards.blackBottom.kicker && (
                    <span className="promo-kicker">{siteContent.promoCards.blackBottom.kicker}</span>
                  )}
                  <h2>{siteContent.promoCards.blackBottom.title}</h2>
                  {siteContent.promoCards.blackBottom.ctaLabel && (
                    <span className="promo-button">
                      {siteContent.promoCards.blackBottom.ctaLabel} <ArrowRight size={13} />
                    </span>
                  )}
                  {siteContent.promoCards.blackBottom.image && (
                    <span
                      className="battery-photo"
                      style={{
                        backgroundImage: `url('${photo(siteContent.promoCards.blackBottom.image, 600)}')`,
                      }}
                    />
                  )}
                </>
              ) : promoSlot4 ? (() => {
                const loc = localizeProduct(promoSlot4)
                return (
                  <>
                    <span className="promo-kicker">{loc.localizedCategory}</span>
                    <h2>{loc.localizedName}</h2>
                    <span className="promo-button">
                      {formatMoney(promoSlot4.price)} <ArrowRight size={13} />
                    </span>
                    <span
                      className="battery-photo"
                      style={{ backgroundImage: `url('${photo(promoSlot4.image, 600)}')` }}
                    />
                  </>
                )
              })() : (
                <div className="promo-wf-inner">
                  <span className="wf-bar wf-on-dark wf-w-100 wf-h-10" />
                  <span className="wf-bar wf-on-dark wf-w-160 wf-h-20" />
                  <span className="wf-btn-block wf-on-dark wf-mt-auto" />
                </div>
              )}
            </button>
          </div>
        </section>

        <section className="deals-section page-width" id="deals">
          <div className="deals-main">
            <div className="section-title-line">
              <div>
                <h2>{siteContent.dealsTitle || t.dealsTitle}</h2>
              </div>
              {dealProducts.length > 2 && (
                <div className="deals-controls">
                  <button
                    aria-label="Previous deals"
                    onClick={() => setDealPage((p) => (p - 1 + totalDealPages) % totalDealPages)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    aria-label="Next deals"
                    onClick={() => setDealPage((p) => (p + 1) % totalDealPages)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>
            <div className="deal-products" id="deal-products">
              {dealProducts.length > 0
                ? dealProducts
                    .slice((dealPage % totalDealPages) * 2, (dealPage % totalDealPages) * 2 + 2)
                    .map((product) => (
                      <DealProduct
                        key={product.id}
                        product={product}
                        loc={localizeProduct(product)}
                        t={t}
                        time={time}
                        favorite={favorites.includes(product.id)}
                        toggleFavorite={toggleFavorite}
                        addToCart={addToCart}
                        onQuickView={openQuickView}
                        formatMoney={formatMoney}
                      />
                    ))
                : [0, 1].map((slot) => (
                    <div className="deal-product deal-wf-card" key={`deal-wf-${slot}`}>
                      <div className="wf-box-img">
                        <ImageIcon size={28} strokeWidth={1.5} />
                      </div>
                      <div className="deal-wf-copy">
                        <span className="wf-bar wf-w-100 wf-h-18" />
                        <span className="wf-bar wf-w-180 wf-h-14" />
                        <span className="wf-bar wf-w-120 wf-h-12" />
                        <div className="wf-clock-row">
                          <span className="wf-clock-box" />
                          <span className="wf-clock-box" />
                          <span className="wf-clock-box" />
                          <span className="wf-clock-box" />
                        </div>
                        <span className="wf-btn-full" />
                      </div>
                    </div>
                  ))}
            </div>
          </div>

          <aside className="newsletter">
            <div className="newsletter-art">
              <Icons8Icon
                src="https://img.icons8.com/fluency/96/new-post.png"
                fallback={Mail}
                size={26}
              />
            </div>
            <h3>{newsletterDone ? t.subscribedTitle : siteContent.newsletterTitle || t.subscribeTitle}</h3>
            {newsletterDone ? (
              <div className="newsletter-success">
                <BadgeCheck size={18} /> {newsletterEmail}
              </div>
            ) : (
              <form onSubmit={submitNewsletter}>
                <label className="visually-hidden" htmlFor="newsletter-email">
                  {t.emailAddress}
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  placeholder={t.emailPlaceholder}
                  value={newsletterEmail}
                  onChange={(event) => setNewsletterEmail(event.target.value)}
                  required
                />
                <button type="submit">
                  {t.subscribeBtn} <ArrowRight size={14} />
                </button>
              </form>
            )}
          </aside>
        </section>

        <section className="catalogue-section page-width" id="catalogue">
          {activeCategory !== 'All parts' || search || searchScope !== 'All Categories' ? (
            <div className="filtered-catalogue">
              <div className="section-title-line">
                <div>
                  <h2>
                    {search
                      ? `${t.resultsFor} “${search}”`
                      : activeCategory !== 'All parts'
                        ? localizeCat(activeCategory)
                        : localizeCat(searchScope)}
                  </h2>
                </div>
                <button
                  className="clear-filter"
                  onClick={() => {
                    setActiveCategory('All parts')
                    setSearch('')
                    setSearchScope('All Categories')
                  }}
                >
                  {t.clearFilters} <X size={14} />
                </button>
              </div>
              {visibleProducts.length ? (
                <div className="filtered-product-grid">
                  {visibleProducts.map((product) => (
                    <ProductCard
                      product={product}
                      loc={localizeProduct(product)}
                      t={t}
                      key={product.id}
                      favorite={favorites.includes(product.id)}
                      onFavorite={toggleFavorite}
                      onAdd={addToCart}
                      onQuickView={openQuickView}
                      formatMoney={formatMoney}
                    />
                  ))}
                </div>
              ) : (
                <div className="no-results">
                  <PackageOpen size={28} />
                  <b>{t.noResultsTitle}</b>
                  <button
                    onClick={() => {
                      setActiveCategory('All parts')
                      setSearch('')
                      setSearchScope('All Categories')
                    }}
                  >
                    {t.showAllParts} <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="filtered-catalogue latest-arrivals-block">
                <div className="section-title-line">
                  <div>
                    <h2>{siteContent.catalogTitle || t.shopAllParts}</h2>
                  </div>
                  <button
                    className="clear-filter"
                    onClick={() => selectCategoryAndScroll('All Categories')}
                  >
                    {t.viewAll} ({products.length}) <ArrowRight size={14} />
                  </button>
                </div>
                <div className="filtered-product-grid">
                  {products.slice(0, 8).map((product) => (
                    <ProductCard
                      product={product}
                      loc={localizeProduct(product)}
                      t={t}
                      key={`featured-${product.id}`}
                      favorite={favorites.includes(product.id)}
                      onFavorite={toggleFavorite}
                      onAdd={addToCart}
                      onQuickView={openQuickView}
                      formatMoney={formatMoney}
                    />
                  ))}
                </div>
              </div>

              {primaryShowcase.length > 0 && (
                <CategoryProductSection
                  title={localizeCat(primaryShowcaseCat)}
                  subtitle={`${primaryShowcase.length} featured export SKUs`}
                  category={primaryShowcaseCat}
                  image={photo(primaryShowcase[0].image, 700)}
                  products={primaryShowcase}
                  localizeProduct={localizeProduct}
                  t={t}
                  favorites={favorites}
                  onFavorite={toggleFavorite}
                  onAdd={addToCart}
                  onQuickView={openQuickView}
                  onSelectCategory={selectCategoryAndScroll}
                  formatMoney={formatMoney}
                />
              )}
              {secondaryShowcase.length > 0 && (
                <CategoryProductSection
                  title={localizeCat(secondaryShowcaseCat)}
                  subtitle={`${secondaryShowcase.length} featured export SKUs`}
                  category={secondaryShowcaseCat}
                  image={photo(secondaryShowcase[0].image, 700)}
                  products={secondaryShowcase}
                  localizeProduct={localizeProduct}
                  t={t}
                  favorites={favorites}
                  onFavorite={toggleFavorite}
                  onAdd={addToCart}
                  onQuickView={openQuickView}
                  onSelectCategory={selectCategoryAndScroll}
                  formatMoney={formatMoney}
                />
              )}
            </>
          ) : (
            <div className="filtered-catalogue latest-arrivals-block">
              <div className="section-title-line">
                <div>
                  <h2>{siteContent.catalogTitle || t.shopAllParts}</h2>
                </div>
              </div>
              <div className="filtered-product-grid">
                {Array.from({ length: 8 }, (_, idx) => (
                  <div className="product-card product-wf-card" key={`prod-wf-${idx}`}>
                    <div className="wf-card-img">
                      <ImageIcon size={28} strokeWidth={1.5} />
                    </div>
                    <div className="wf-card-body">
                      <span className="wf-bar wf-w-80 wf-h-10" />
                      <span className="wf-bar wf-w-180 wf-h-16" />
                      <span className="wf-bar wf-w-140 wf-h-12" />
                      <div className="wf-card-foot">
                        <span className="wf-bar wf-w-70 wf-h-18" />
                        <span className="wf-icon-sq" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {recentlyViewedProducts.length > 0 && (
          <section className="recent-section page-width" id="recently-viewed">
            <div className="section-title-line">
              <div>
                <h2>{t.recentlyViewed}</h2>
              </div>
              <button
                className="clear-filter"
                onClick={() => selectCategoryAndScroll('All parts')}
              >
                {t.browseFullCatalogue} <ArrowRight size={14} />
              </button>
            </div>
            <div className="filtered-product-grid recent-grid">
              {recentlyViewedProducts.map((product) => (
                <ProductCard
                  key={`recent-${product.id}`}
                  product={product}
                  loc={localizeProduct(product)}
                  t={t}
                  favorite={favorites.includes(product.id)}
                  onFavorite={toggleFavorite}
                  onAdd={addToCart}
                  onQuickView={openQuickView}
                  formatMoney={formatMoney}
                />
              ))}
            </div>
          </section>
        )}

        <section className="workshop-banner page-width" id="guides">
          {siteContent.workshop.title || siteContent.workshop.image ? (
            <>
              <div className="workshop-copy">
                {siteContent.workshop.eyebrow && (
                  <span className="section-eyebrow">{siteContent.workshop.eyebrow}</span>
                )}
                <h2>{siteContent.workshop.title}</h2>
                {siteContent.workshop.description && <p>{siteContent.workshop.description}</p>}
                {siteContent.workshop.ctaLabel && (
                  <button type="button" onClick={() => setGuidesModalOpen(true)}>
                    {siteContent.workshop.ctaLabel} <ArrowRight size={15} />
                  </button>
                )}
              </div>
              {siteContent.workshop.image ? (
                <div
                  className="workshop-image"
                  style={{
                    backgroundImage: `linear-gradient(90deg, rgba(16,24,32,.45), transparent), url('${photo(siteContent.workshop.image, 1000)}')`,
                  }}
                />
              ) : (
                <div className="workshop-image workshop-wf-image">
                  <Wrench size={34} strokeWidth={1.5} />
                </div>
              )}
            </>
          ) : workshopProduct ? (() => {
            const loc = localizeProduct(workshopProduct)
            return (
              <>
                <div className="workshop-copy">
                  <span className="section-eyebrow">{loc.localizedCategory}</span>
                  <h2>{loc.localizedName}</h2>
                  <p>{loc.localizedDescription}</p>
                  <button type="button" onClick={() => openQuickView(workshopProduct)}>
                    {formatMoney(workshopProduct.price)} · {t.shopParts} <ArrowRight size={15} />
                  </button>
                </div>
                <div
                  className="workshop-image"
                  style={{
                    backgroundImage: `linear-gradient(90deg, rgba(16,24,32,.45), transparent), url('${photo(workshopProduct.image, 1000)}')`,
                  }}
                />
              </>
            )
          })() : (
            <>
              <div className="workshop-copy">
                <span className="wf-bar wf-on-dark wf-w-120 wf-h-12" />
                <span className="wf-bar wf-on-dark wf-w-260 wf-h-28" style={{ marginTop: 14 }} />
                <span className="wf-bar wf-on-dark wf-w-220 wf-h-14" style={{ marginTop: 12 }} />
                <span className="wf-btn-block wf-on-dark" style={{ marginTop: 22 }} />
              </div>
              <div className="workshop-image workshop-wf-image">
                <Wrench size={34} strokeWidth={1.5} />
              </div>
            </>
          )}
        </section>

        <section className="bottom-promos page-width">
          {(['charcoal', 'red', 'slate'] as const).map((tone, idx) => {
            const custom = siteContent.bottomBanners[idx]
            if (custom?.headline || custom?.image) {
              return (
                <button
                  type="button"
                  key={tone}
                  className={`bottom-promo tone-${tone}`}
                  onClick={() => selectCategoryAndScroll('All parts')}
                >
                  <span className="bottom-promo-copy">
                    {custom.kicker && <small>{custom.kicker}</small>}
                    <strong>{custom.headline}</strong>
                    {custom.subline && <b>{custom.subline}</b>}
                    {custom.ctaLabel && (
                      <span>
                        {custom.ctaLabel} <ArrowRight size={13} />
                      </span>
                    )}
                  </span>
                  {custom.image && (
                    <img src={photo(custom.image, 480)} alt={custom.headline} loading="lazy" decoding="async" />
                  )}
                </button>
              )
            }
            const item = bottomBannerProducts[idx]
            if (item) {
              const loc = localizeProduct(item)
              return (
                <button
                  type="button"
                  key={tone}
                  className={`bottom-promo tone-${tone}`}
                  onClick={() => openQuickView(item)}
                >
                  <span className="bottom-promo-copy">
                    <small>{loc.localizedCategory}</small>
                    <strong>{formatMoney(item.price)}</strong>
                    <b>{loc.localizedName}</b>
                    <span>
                      {t.shopParts} <ArrowRight size={13} />
                    </span>
                  </span>
                  <img src={photo(item.image, 480)} alt={loc.localizedName} loading="lazy" decoding="async" />
                </button>
              )
            }
            return (
              <div key={tone} className={`bottom-promo tone-${tone} bottom-promo-wf`}>
                <span className="bottom-promo-copy">
                  <span className="wf-bar wf-on-dark wf-w-80 wf-h-10" />
                  <span className="wf-bar wf-on-dark wf-w-160 wf-h-22" style={{ marginTop: 8 }} />
                  <span className="wf-bar wf-on-dark wf-w-120 wf-h-12" style={{ marginTop: 8 }} />
                </span>
                <span className="promo-wf-thumb">
                  <ImageIcon size={24} strokeWidth={1.5} />
                </span>
              </div>
            )
          })}
        </section>

        <section className="service-strip page-width">
          {(
            [
              { defTitle: t.freeShipping, fallback: Truck },
              { defTitle: t.guaranteedFit, fallback: ShieldCheck },
              { defTitle: t.easyReturns, fallback: RotateCcw },
              { defTitle: t.expertSupport, fallback: Headphones },
            ] as const
          ).map((cfg, idx) => {
            const srv = siteContent.serviceStrip[idx]
            return (
              <ServiceItem
                key={idx}
                icon={
                  <Icons8Icon
                    src={photo(srv?.iconUrl || '', 96)}
                    fallback={cfg.fallback}
                    size={26}
                  />
                }
                title={srv?.title || cfg.defTitle}
                text={srv?.subtitle || ''}
              />
            )
          })}
        </section>
              </div>
            </>
          )
        })()}
      </main>

      <footer
        className={`footer ${routeHash === '#/search' || routeHash === '#/add-address' ? 'mwire-hide-on-search' : ''}`}
        id="footer"
      >
        <svg
          className="footer-uneven-top"
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 48 H1440 V20 C1355 4, 1245 38, 1130 14 C1010 2, 900 36, 780 16 C645 2, 525 38, 395 16 C265 2, 130 34, 0 14 Z"
            fill="#171c21"
          />
        </svg>
        <div className="footer-garden-backdrop" aria-hidden="true">
          <div className="footer-skyline-track">
            {Array.from({ length: 12 }).map((_, i) => (
              <img
                key={i}
                src="/__uploads/footer-construction-skyline.png?v=2"
                alt=""
                className={`footer-skyline-tile ${i % 2 === 1 ? 'is-mirrored' : ''}`}
                draggable={false}
              />
            ))}
          </div>
        </div>
        <div className="footer-top page-width footer-redesign-grid">
          <div className="footer-brand">
            <a
              className="brand footer-logo"
              href="#/"
              onClick={(e) => {
                e.preventDefault()
                navigateTo('#/')
              }}
            >
              <span className="brand-mark">
                <Cog size={26} />
              </span>
              <span>
                {siteContent.brandMain || 'GUPTA'}
                <span className="brand-pro">{siteContent.brandHighlight || 'FORGE'}</span>
              </span>
            </a>
            <p className="footer-tagline">
              {siteContent.footer.tagline || `${t.footerTagline1} ${t.footerTagline2}`}
            </p>
            <div className="footer-direct-meta">
              {siteContent.footer.phone && (
                <a href={`tel:${siteContent.footer.phone}`}>{siteContent.footer.phone}</a>
              )}
              {siteContent.footer.email && (
                <a href={`mailto:${siteContent.footer.email}`}>{siteContent.footer.email}</a>
              )}
              {siteContent.footer.hours && <span>{siteContent.footer.hours}</span>}
            </div>
          </div>

          <FooterColumn
            title={t.shopCol}
            links={categories.slice(0, 5).map((cat) => ({
              label: localizeCat(cat.name),
              onClick: () => selectCategoryAndScroll(cat.name),
            }))}
          />

          <FooterColumn
            title={t.customerCareCol}
            links={[
              { label: t.helpCenter, onClick: () => navigateTo('#/help') },
              { label: t.contactUs, onClick: () => navigateTo('#/contact') },
              { label: 'My Orders', onClick: () => navigateTo('#/orders') },
              { label: t.shoppingCart, onClick: () => navigateTo('#/cart') },
              { label: t.yourWishlist, onClick: () => navigateTo('#/wishlist') },
            ]}
          />

          <FooterColumn
            title={`About ${siteContent.brandMain || 'GUPTA'} ${siteContent.brandHighlight || 'FORGE'}`}
            links={[
              { label: 'Shop All Tools', onClick: () => selectCategoryAndScroll('All parts') },
              {
                label: siteContent.dealsTitle || t.dealsTitle,
                onClick: () => {
                  navigateTo('#/')
                  setTimeout(() => {
                    document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth' })
                  }, 60)
                },
              },
              { label: t.signInRegister, onClick: () => setAuthModalOpen(true) },
              { label: 'Warranty & Returns', onClick: () => navigateTo('#/help') },
            ]}
          />

          <div className="footer-payments-col">
            <span className="footer-title">Verified Payments &amp; Trade</span>
            <p className="footer-pay-note">
              Encrypted checkout &amp; global 20ft / 40ft container T/T wire settlement.
            </p>
            <div className="footer-pay-badges">
              <span className="footer-pay-card" title="Visa">
                <svg viewBox="0 0 64 20" width="46" height="15" aria-label="Visa">
                  <text
                    x="32"
                    y="16"
                    textAnchor="middle"
                    fill="#1A1F71"
                    fontFamily="'Arial Black', Arial, sans-serif"
                    fontWeight="900"
                    fontStyle="italic"
                    fontSize="16"
                    letterSpacing="0.5"
                  >
                    VISA
                  </text>
                </svg>
              </span>
              <span className="footer-pay-card" title="Mastercard">
                <svg viewBox="0 0 56 30" width="44" height="22" aria-label="Mastercard">
                  <circle cx="21" cy="11" r="8.5" fill="#EB001B" />
                  <circle cx="35" cy="11" r="8.5" fill="#F79E1B" fillOpacity="0.92" />
                  <path
                    d="M28 4.4a8.5 8.5 0 0 1 0 13.2 8.5 8.5 0 0 1 0-13.2z"
                    fill="#FF5F00"
                  />
                  <text
                    x="28"
                    y="27"
                    textAnchor="middle"
                    fill="#111827"
                    fontFamily="Arial, sans-serif"
                    fontWeight="700"
                    fontSize="6.5"
                    letterSpacing="0.2"
                  >
                    mastercard
                  </text>
                </svg>
              </span>
              <span className="footer-pay-card" title="Apple Pay">
                <svg viewBox="0 0 68 22" width="52" height="17" aria-label="Apple Pay">
                  <path
                    d="M15.8 5.2c-.6.7-1.6 1.3-2.5 1.2-.1-1 .4-2 1-2.6.6-.7 1.7-1.2 2.4-1.2.1 1-.3 2-.9 2.6zm.9 1.4c-1.4-.1-2.6.8-3.2.8-.7 0-1.7-.8-2.9-.8-1.5 0-2.8.9-3.6 2.2-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.3-.9-2.3-3.4 0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.6-1.7-3-1.7z"
                    fill="#111827"
                    transform="translate(2, 1) scale(0.84)"
                  />
                  <text
                    x="25"
                    y="15.5"
                    fill="#111827"
                    fontFamily="-apple-system, BlinkMacSystemFont, Arial, sans-serif"
                    fontWeight="600"
                    fontSize="12.5"
                  >
                    Pay
                  </text>
                </svg>
              </span>
              <span className="footer-pay-card" title="Google Pay">
                <svg viewBox="0 0 70 22" width="54" height="17" aria-label="Google Pay">
                  <path d="M16.2 11.2c0-.5 0-.9-.1-1.3H10.5v2.5h3.2c-.1.7-.6 1.4-1.2 1.8v1.5h2c1.1-1 1.7-2.6 1.7-4.5z" fill="#4285F4"/>
                  <path d="M10.5 17c1.6 0 3-.5 4-1.4l-2-1.5c-.5.4-1.2.6-2 .6-1.5 0-2.8-1-3.3-2.4H5.2v1.6C6.2 15.8 8.2 17 10.5 17z" fill="#34A853"/>
                  <path d="M7.2 12.3c-.1-.4-.2-.8-.2-1.3s.1-.9.2-1.3V8.1H5.2C4.7 9 4.5 10 4.5 11s.2 2 .7 2.9l2-1.6z" fill="#FBBC04"/>
                  <path d="M10.5 7.3c.9 0 1.7.3 2.3.9l1.7-1.7C13.5 5.6 12.1 5 10.5 5 8.2 5 6.2 6.2 5.2 8.1l2 1.6c.5-1.4 1.8-2.4 3.3-2.4z" fill="#EA4335"/>
                  <text
                    x="22"
                    y="15.2"
                    fill="#3C4043"
                    fontFamily="Arial, sans-serif"
                    fontWeight="600"
                    fontSize="12"
                  >
                    Pay
                  </text>
                </svg>
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom page-width">
          <span>{siteContent.footer.copyright || t.copyright}</span>
          <div>
            <button type="button" className="footer-bottom-link" onClick={() => navigateTo('#/help')}>
              {t.privacy}
            </button>
            <button type="button" className="footer-bottom-link" onClick={() => navigateTo('#/help')}>
              {t.terms}
            </button>
            <button type="button" className="footer-bottom-link" onClick={() => navigateTo('#/contact')}>
              {t.contactUs}
            </button>
          </div>
        </div>

        {/* Monolithic Editorial Brand Stage (100% Vector Tools, Stones & Geometric Typography) */}
        <FooterMonolith />
      </footer>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="drawer-backdrop drawer-left"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setMobileMenuOpen(false)
          }}
        >
          <aside className="mobile-drawer" role="dialog" aria-modal="true" aria-label={t.browseStore}>
            <div className="drawer-heading">
              <div>
                <span className="section-eyebrow">{t.mobileMenuEyebrow}</span>
                <h2>{t.browseStore}</h2>
              </div>
              <button
                className="close-drawer"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="mobile-nav-section">
              <p className="mobile-nav-label">{t.categoriesHeader}</p>
              {categories.map((cat) => {
                const FallbackIcon = CATEGORY_ICONS[cat.iconKey] || Package
                return (
                  <button
                    key={cat.id || cat.name}
                    className="mobile-nav-item"
                    onClick={() => selectCategoryAndScroll(cat.name)}
                  >
                    <Icons8Icon src={photo(cat.icons8, 80)} fallback={FallbackIcon} size={22} />
                    <span>{localizeCat(cat.name)}</span>
                    <ChevronRight size={15} />
                  </button>
                )
              })}
            </div>
            <div className="mobile-nav-section">
              <p className="mobile-nav-label">{t.regionCurrencyLang} ({region.flag} {region.countryName})</p>
              <div className="mobile-locale-row">
                <select
                  aria-label="Currency"
                  value={currency}
                  onChange={(e) => selectCurrency(e.target.value as CurrencyCode)}
                >
                  {worldCurrencies.map((cfg) => (
                    <option key={cfg.code} value={cfg.code}>
                      {cfg.code} ({cfg.symbol})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Language"
                  value={normalizedLang}
                  onChange={(e) => selectLanguage(e.target.value as LanguageCode)}
                >
                  {WORLD_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName} ({lang.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mobile-nav-section">
              <p className="mobile-nav-label">{t.accountHelp}</p>
              <button
                className="mobile-nav-item"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setWishlistOpen(true)
                }}
              >
                <Heart size={18} />
                <span>{t.savedParts} ({favorites.length})</span>
                <ChevronRight size={15} />
              </button>
              <button
                className="mobile-nav-item"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setHelpModalOpen(true)
                }}
              >
                <HelpCircle size={18} />
                <span>{t.helpCenter} & FAQ</span>
                <ChevronRight size={15} />
              </button>
              <button
                className="mobile-nav-item"
                onClick={() => {
                  setMobileMenuOpen(false)
                  setAuthModalOpen(true)
                }}
              >
                <User size={18} />
                <span>{userName ? `${t.signedInAs} ${userName}` : t.signInRegister}</span>
                <ChevronRight size={15} />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Shopping Cart Drawer */}
      {cartOpen && (
        <div
          className="drawer-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setCartOpen(false)
          }}
        >
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={t.shoppingCart}>
            <div className="drawer-heading">
              <div>
                <span className="section-eyebrow">{t.cartEyebrow}</span>
                <h2>
                  {t.yourParts} <small>({cartCount})</small>
                </h2>
              </div>
              <button
                className="close-drawer"
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {checkoutDone ? (
              <div className="cart-empty">
                <span className="success-circle">
                  <BadgeCheck size={30} />
                </span>
                <h3>{checkoutDone} {t.orderConfirmed}</h3>
                <p>{t.orderConfirmedDesc}</p>
                <button
                  onClick={() => {
                    setCheckoutDone(null)
                    setCartOpen(false)
                  }}
                >
                  {t.continueShopping} <ArrowRight size={15} />
                </button>
              </div>
            ) : cartCount ? (
              <>
                <div className="drawer-shipping">
                  <div className="shipping-row">
                    <Truck size={17} />
                    {freeShippingRemaining > 0 ? (
                      <span>
                        {t.addMorePrefix} <strong>{formatMoney(freeShippingRemaining)}</strong> {t.addMoreSuffix}
                      </span>
                    ) : (
                      <span>{t.qualifyFreeShipping}</span>
                    )}
                  </div>
                  <div className="shipping-bar">
                    <div style={{ width: `${freeShippingProgress}%` }} />
                  </div>
                </div>
                <div className="drawer-lines">
                  {products
                    .filter((product) => cart[product.id])
                    .map((product) => {
                      const loc = localizeProduct(product)
                      return (
                        <div className="drawer-line" key={product.id}>
                          <img src={photo(product.image, 200)} alt={loc.localizedName} />
                          <div className="drawer-line-copy">
                            <b>{loc.localizedName}</b>
                            <small>{loc.localizedFit}</small>
                            <div className="drawer-line-actions">
                              <div className="quantity-control">
                                <button
                                  aria-label="Decrease quantity"
                                  onClick={() => setQuantity(product.id, -1)}
                                >
                                  −
                                </button>
                                <span>{cart[product.id]}</span>
                                <button
                                  aria-label="Increase quantity"
                                  onClick={() => setQuantity(product.id, 1)}
                                >
                                  +
                                </button>
                              </div>
                              <button
                                className="remove-line"
                                aria-label={`Remove ${loc.localizedName}`}
                                onClick={() => removeFromCart(product.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          <strong>{formatMoney(product.price * cart[product.id])}</strong>
                        </div>
                      )
                    })}
                </div>
                <div className="drawer-total">
                  <span>{t.subtotal}</span>
                  <b>{formatMoney(subtotal)}</b>
                  <small>{t.shippingTaxesNote}</small>
                </div>
                <button
                  className="checkout-button"
                  onClick={() => {
                    const orderId = `#AZP-${Math.floor(100000 + Math.random() * 900000)}`
                    const purchasedItems = products.filter((p) => cart[p.id])
                    const summary = purchasedItems
                      .map((p) => `${p.name} (×${cart[p.id]})`)
                      .join(', ')
                    const orderTotal = Number(subtotal.toFixed(2))
                    const orderCustomer = userName || 'Guest Driver'
                    const orderEmail = authEmail || 'customer@guptaforge.com'
                    const orderCount = cartCount
                    const cartSnapshot = { ...cart }
                    mutateStore((prev) => ({
                      ...prev,
                      transactions: [
                        {
                          id: orderId,
                          customer: orderCustomer,
                          email: orderEmail,
                          date: 'Just now',
                          itemsCount: orderCount,
                          itemsSummary: summary,
                          total: orderTotal,
                          paymentMethod: 'VISA •••• 4242',
                          status: 'Paid',
                        },
                        ...prev.transactions,
                      ],
                      products: prev.products.map((p) =>
                        cartSnapshot[p.id]
                          ? { ...p, stock: Math.max(0, p.stock - cartSnapshot[p.id]) }
                          : p,
                      ),
                    }))
                    setCart({})
                    setCheckoutDone(orderId)
                    notify(`${orderId} ${t.toasts.orderConfirmedToast}`)
                  }}
                >
                  {t.secureCheckout} <ArrowRight size={16} />
                </button>
                <button className="drawer-continue" onClick={() => setCartOpen(false)}>
                  {t.continueShopping}
                </button>
              </>
            ) : (
              <div className="cart-empty">
                <span>
                  <ShoppingCart size={28} />
                </span>
                <h3>{t.cartEmptyTitle}</h3>
                <p>{t.cartEmptyDesc}</p>
                <button
                  onClick={() => {
                    setCartOpen(false)
                    document.getElementById('catalogue')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  {t.shopParts} <ArrowRight size={15} />
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Wishlist Drawer */}
      {wishlistOpen && (
        <div
          className="drawer-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setWishlistOpen(false)
          }}
        >
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={t.savedParts}>
            <div className="drawer-heading">
              <div>
                <span className="section-eyebrow">{t.wishlistEyebrow}</span>
                <h2>
                  {t.savedParts} <small>({favorites.length})</small>
                </h2>
              </div>
              <button
                className="close-drawer"
                aria-label="Close wishlist"
                onClick={() => setWishlistOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            {favorites.length ? (
              <div className="drawer-lines">
                {products
                  .filter((p) => favorites.includes(p.id))
                  .map((product) => {
                    const loc = localizeProduct(product)
                    return (
                      <div className="drawer-line" key={`fav-${product.id}`}>
                        <img src={photo(product.image, 200)} alt={loc.localizedName} />
                        <div className="drawer-line-copy">
                          <b>{loc.localizedName}</b>
                          <small>{loc.localizedFit}</small>
                          <div className="drawer-line-actions">
                            <button
                              className="wishlist-move-btn"
                              onClick={() => {
                                addToCart(product)
                                setWishlistOpen(false)
                                setCartOpen(true)
                              }}
                            >
                              {t.addToCart}
                            </button>
                            <button
                              className="remove-line"
                              aria-label="Remove from saved"
                              onClick={() => toggleFavorite(product)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <strong>{formatMoney(product.price)}</strong>
                      </div>
                    )
                  })}
              </div>
            ) : (
              <div className="cart-empty">
                <span>
                  <Heart size={28} />
                </span>
                <h3>{t.noSavedTitle}</h3>
                <p>{t.noSavedDesc}</p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Product Quick View Modal */}
      {quickViewProduct && (() => {
        const loc = localizeProduct(quickViewProduct)
        return (
          <div
            className="modal-backdrop"
            onMouseDown={(event) => {
              if (event.currentTarget === event.target) setQuickViewProduct(null)
            }}
          >
            <div className="modal-card quick-view-modal" role="dialog" aria-modal="true">
              <button
                className="close-drawer modal-close"
                aria-label="Close quick view"
                onClick={() => setQuickViewProduct(null)}
              >
                <X size={18} />
              </button>
              <div className="quick-view-grid">
                <div className="quick-view-image">
                  <img src={photo(quickViewProduct.image, 700)} alt={loc.localizedName} />
                  {quickViewProduct.badge && (
                    <span className="product-badge">{loc.localizedBadge}</span>
                  )}
                </div>
                <div className="quick-view-body">
                  <span className="section-eyebrow">
                    {loc.localizedCategory} · {t.skuLabel} {quickViewProduct.sku}
                  </span>
                  <h2>{loc.localizedName}</h2>
                  <Rating rating={quickViewProduct.rating} reviews={quickViewProduct.reviews} />
                  <div className="quick-view-price">
                    <strong>{formatMoney(quickViewProduct.price)}</strong>
                    {quickViewProduct.oldPrice && (
                      <del>{formatMoney(quickViewProduct.oldPrice)}</del>
                    )}
                  </div>
                  <p className="quick-view-desc">{loc.localizedDescription}</p>
                  <div className="quick-view-fit">
                    <ShieldCheck size={17} />
                    <span>{loc.localizedFit}</span>
                  </div>
                  <div className="quick-view-actions">
                    <div className="quantity-control quantity-lg">
                      <button
                        aria-label="Decrease quantity"
                        disabled={quickViewProduct.stock <= 0}
                        onClick={() => setQuickViewQty((q) => Math.max(1, q - 1))}
                      >
                        −
                      </button>
                      <span>{quickViewProduct.stock <= 0 ? 0 : quickViewQty}</span>
                      <button
                        aria-label="Increase quantity"
                        disabled={quickViewProduct.stock <= 0}
                        onClick={() =>
                          setQuickViewQty((q) => Math.min(quickViewProduct.stock, q + 1))
                        }
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="checkout-button quick-view-add"
                      disabled={quickViewProduct.stock <= 0}
                      onClick={() => {
                        addToCart(quickViewProduct, quickViewQty)
                        setQuickViewProduct(null)
                      }}
                    >
                      <ShoppingCart size={16} />{' '}
                      {quickViewProduct.stock <= 0 ? 'Out of stock' : t.addToCart}
                    </button>
                    <button
                      className={`quick-view-fav ${favorites.includes(quickViewProduct.id) ? 'is-favorite' : ''}`}
                      aria-label="Toggle wishlist"
                      onClick={() => toggleFavorite(quickViewProduct)}
                    >
                      <Heart
                        size={18}
                        fill={favorites.includes(quickViewProduct.id) ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {/* Redesigned Split Auth Modal (Sign In / Register) */}
      {authModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setAuthModalOpen(false)
          }}
        >
          <div className="auth-modal-shell" role="dialog" aria-modal="true" aria-label={t.signInRegister}>
            <button
              className="close-drawer modal-close"
              aria-label="Close sign in"
              onClick={() => setAuthModalOpen(false)}
            >
              <X size={18} />
            </button>

            <div className="auth-modal-brand">
              <div className="auth-brand-top">
                <span className="brand-mark">
                  <Cog size={22} />
                </span>
                <b>
                  {siteContent.brandMain || 'GUPTA'} {siteContent.brandHighlight || 'FORGE'}
                </b>
              </div>
              <h2>
                {authMode === 'signin'
                  ? 'Welcome back to your trade account'
                  : 'Create your buyer & wholesale account'}
              </h2>
              <p>
                Fast checkout, saved hardware tool lists, live order tracking, and direct factory quotes.
              </p>
              <ul className="auth-perks">
                <li>
                  <Check size={14} /> Express 1-click checkout &amp; order tracking
                </li>
                <li>
                  <Check size={14} /> Sync wishlist across sessions &amp; devices
                </li>
                <li>
                  <Check size={14} /> 20ft / 40ft FCL export pricing access
                </li>
              </ul>
            </div>

            <div className="auth-modal-panel">
              <div className="auth-mode-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'signin'}
                  className={authMode === 'signin' ? 'is-active' : ''}
                  onClick={() => setAuthMode('signin')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'register'}
                  className={authMode === 'register' ? 'is-active' : ''}
                  onClick={() => setAuthMode('register')}
                >
                  Create Account
                </button>
              </div>

              <form className="auth-form" onSubmit={submitAuth}>
                {authMode === 'register' && (
                  <>
                    <label className="auth-field">
                      <span>Full Name</span>
                      <div className="auth-input-wrap">
                        <User size={16} />
                        <input
                          type="text"
                          required
                          placeholder="Aryan Gupta"
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                        />
                      </div>
                    </label>
                    <label className="auth-field">
                      <span>Company / Distributor (Optional)</span>
                      <div className="auth-input-wrap">
                        <Building2 size={16} />
                        <input
                          type="text"
                          placeholder="Greenfield Hardware Supply"
                          value={authCompany}
                          onChange={(e) => setAuthCompany(e.target.value)}
                        />
                      </div>
                    </label>
                  </>
                )}

                <label className="auth-field">
                  <span>Email Address</span>
                  <div className="auth-input-wrap">
                    <Mail size={16} />
                    <input
                      type="email"
                      required
                      placeholder="buyer@company.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                    />
                  </div>
                </label>

                <label className="auth-field">
                  <span>Password</span>
                  <div className="auth-input-wrap">
                    <Lock size={16} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={4}
                      placeholder="Enter your password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((s) => !s)}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>

                <button type="submit" className="pdp-btn-primary full">
                  {authMode === 'signin' ? 'Sign In' : 'Create Account'} <ArrowRight size={16} />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Help Center / FAQ Modal */}
      {helpModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setHelpModalOpen(false)
          }}
        >
          <div className="modal-card" role="dialog" aria-modal="true" aria-label={t.helpCenter}>
            <button
              className="close-drawer modal-close"
              aria-label="Close help center"
              onClick={() => setHelpModalOpen(false)}
            >
              <X size={18} />
            </button>
            <span className="section-eyebrow">{t.helpCenterFaq}</span>
            <h2>{t.howCanWeHelp}</h2>
            <div className="faq-list">
              {t.faqs.map((item) => (
                <div className="faq-item" key={item.q}>
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Garage Guides Modal */}
      {guidesModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setGuidesModalOpen(false)
          }}
        >
          <div className="modal-card" role="dialog" aria-modal="true" aria-label={t.diyGuidesTitle}>
            <button
              className="close-drawer modal-close"
              aria-label="Close guides"
              onClick={() => setGuidesModalOpen(false)}
            >
              <X size={18} />
            </button>
            <span className="section-eyebrow">{t.garageEyebrow}</span>
            <h2>{t.diyGuidesTitle}</h2>
            <div className="faq-list">
              {t.guides.map((guide) => (
                <div className="faq-item" key={guide.title}>
                  <span className="guide-tag">
                    <BookOpen size={13} /> {guide.tag}
                  </span>
                  <h3>{guide.title}</h3>
                  <p>{guide.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          <span>
            <Check size={15} />
          </span>
          {toast}
        </div>
      )}

      <MobileBottomNav
        routeHash={routeHash}
        favoritesCount={favorites.length}
        cartCount={cartCount}
        hidden={mobileBarsHidden || routeHash === '#/search' || routeHash === '#/add-address'}
        onNavigate={(hash) => {
          if (hash === '#/') setActiveCategory('All parts')
          navigateTo(hash)
        }}
        onOpenAccount={() => navigateTo('#/profile')}
      />

      <MobileAddressModal
        open={addressModalOpen}
        region={region}
        addresses={savedAddresses}
        selectedId={selectedAddressId}
        onClose={() => setAddressModalOpen(false)}
        onSelectAddress={(id) => {
          setSelectedAddressId(id)
        }}
        onDeleteAddress={(id) => {
          setSavedAddresses((prev) => {
            const next = prev.filter((a) => a.id !== id)
            if (selectedAddressId === id && next[0]) {
              setSelectedAddressId(next[0].id)
            }
            return next
          })
        }}
        onSaveDetectedAddress={(addr) => {
          setSavedAddresses((prev) => [addr, ...prev.slice(0, 7)])
          setSelectedAddressId(addr.id)
        }}
        onStartAddFlow={(mode) => {
          setAddAddressMode(mode)
          navigateTo('#/add-address')
        }}
      />

      <MobileLocaleModal
        open={mobileLocaleOpen}
        currency={currency}
        language={normalizedLang}
        currencies={worldCurrencies}
        languages={WORLD_LANGUAGES}
        onClose={() => setMobileLocaleOpen(false)}
        onSelectCurrency={(code) => selectCurrency(code)}
        onSelectLanguage={(code) => selectLanguage(code)}
        onOpenContact={() => navigateTo('#/contact')}
        onOpenHelp={() => navigateTo('#/help')}
        onOpenOrders={() => navigateTo('#/orders')}
      />
    </div>
    </>
  )
}

function DealProduct({
  product,
  loc,
  t,
  time,
  favorite,
  toggleFavorite,
  addToCart,
  onQuickView,
  formatMoney,
}: {
  product: Product
  loc: {
    localizedName: string
    localizedFit: string
    localizedDescription: string
    localizedCategory: string
    localizedBadge: string
  }
  t: {
    dealTag: string
    saleEndsIn: string
    days: string
    hours: string
    min: string
    sec: string
    addToCart: string
  }
  time: { days: number; hours: number; minutes: number; seconds: number }
  favorite: boolean
  toggleFavorite: (product: Product) => void
  addToCart: (product: Product) => void
  onQuickView: (product: Product) => void
  formatMoney: (amount: number) => string
}) {
  return (
    <article className="deal-product">
      <div className="deal-product-image" onClick={() => onQuickView(product)}>
        <img src={photo(product.image, 520)} alt={loc.localizedName} loading="lazy" decoding="async" />
        <span className="deal-tag">{product.badge ? loc.localizedBadge : t.dealTag}</span>
        <button
          aria-label={favorite ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={(e) => {
            e.stopPropagation()
            toggleFavorite(product)
          }}
        >
          <Heart size={18} fill={favorite ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="deal-product-copy">
        <div className="deal-price-line">
          {product.oldPrice && <del>{formatMoney(product.oldPrice)}</del>}
          <strong>{formatMoney(product.price)}</strong>
        </div>
        <h3 onClick={() => onQuickView(product)}>{loc.localizedName}</h3>
        <p>{loc.localizedCategory}</p>
        <Rating rating={product.rating} reviews={product.reviews} />
        <div className="sale-clock">
          <span>{t.saleEndsIn}</span>
          <div>
            <b>
              {time.days}
              <small>{t.days}</small>
            </b>
            <i>:</i>
            <b>
              {String(time.hours).padStart(2, '0')}
              <small>{t.hours}</small>
            </b>
            <i>:</i>
            <b>
              {String(time.minutes).padStart(2, '0')}
              <small>{t.min}</small>
            </b>
            <i>:</i>
            <b>
              {String(time.seconds).padStart(2, '0')}
              <small>{t.sec}</small>
            </b>
          </div>
        </div>
        <button
          className="deal-add"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product)}
        >
          {product.stock <= 0 ? 'Out of stock' : t.addToCart}{' '}
          {product.stock > 0 && <Plus size={15} />}
        </button>
      </div>
    </article>
  )
}

function CategoryProductSection({
  title,
  subtitle,
  category,
  image,
  products: items,
  localizeProduct,
  t,
  favorites,
  onFavorite,
  onAdd,
  onQuickView,
  onSelectCategory,
  formatMoney,
}: {
  title: string
  subtitle: string
  category: string
  image: string
  products: Product[]
  localizeProduct: (product: Product) => {
    localizedName: string
    localizedFit: string
    localizedDescription: string
    localizedCategory: string
    localizedBadge: string
  }
  t: {
    essentialsKicker: string
    bullet1: string
    bullet2: string
    bullet3: string
    viewAll: string
    addToCart: string
  }
  favorites: number[]
  onFavorite: (product: Product) => void
  onAdd: (product: Product) => void
  onQuickView: (product: Product) => void
  onSelectCategory: (category: string) => void
  formatMoney: (amount: number) => string
}) {
  return (
    <section className="category-product-section">
      <div
        className="category-feature"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(18,24,29,.94), rgba(18,24,29,.35)), url('${photo(image, 700)}')`,
        }}
      >
        <span className="category-feature-kicker">{t.essentialsKicker}</span>
        <h2>{title}</h2>
        <ul>
          <li>{t.bullet1}</li>
          <li>{t.bullet2}</li>
          <li>{t.bullet3}</li>
        </ul>
        <button onClick={() => onSelectCategory(category)}>
          {t.viewAll} <ArrowRight size={14} />
        </button>
        <span className="feature-index">
          01 <i /> 04
        </span>
      </div>
      <div className="category-products-head">
        <span>{subtitle}</span>
        <button onClick={() => onSelectCategory(category)}>
          {t.viewAll} <ArrowRight size={14} />
        </button>
      </div>
      <div className="category-product-grid">
        {items
          .filter((product): product is Product => Boolean(product))
          .slice(0, 4)
          .map((product, index) => (
            <ProductCard
              product={product}
              loc={localizeProduct(product)}
              t={t}
              key={`${title}-${product.id}-${index}`}
              favorite={favorites.includes(product.id)}
              onFavorite={onFavorite}
              onAdd={onAdd}
              onQuickView={onQuickView}
              formatMoney={formatMoney}
            />
          ))}
      </div>
    </section>
  )
}

function ProductCard({
  product,
  loc,
  t,
  favorite,
  onFavorite,
  onAdd,
  onQuickView,
  formatMoney,
}: {
  product: Product
  loc: {
    localizedName: string
    localizedFit: string
    localizedDescription: string
    localizedCategory: string
    localizedBadge: string
  }
  t: { addToCart: string }
  favorite: boolean
  onFavorite: (product: Product) => void
  onAdd: (product: Product) => void
  onQuickView: (product: Product) => void
  formatMoney: (amount: number) => string
}) {
  const outOfStock = product.stock <= 0
  const lowStock = product.stock > 0 && product.stock <= product.reorderLevel
  return (
    <article className={`product-card ${outOfStock ? 'is-out-of-stock' : ''}`}>
      <div className="product-card-image" onClick={() => onQuickView(product)}>
        <img src={photo(product.image, 520)} alt={loc.localizedName} loading="lazy" decoding="async" />
        <span className={`product-badge ${outOfStock ? 'badge-oos' : product.badge === 'NEW' ? 'badge-new' : ''}`}>
          {outOfStock ? 'OUT OF STOCK' : loc.localizedBadge}
        </span>
        <button
          className={`product-fav ${favorite ? 'is-favorite' : ''}`}
          aria-label={favorite ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={(e) => {
            e.stopPropagation()
            onFavorite(product)
          }}
        >
          <Heart size={17} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <button
          className="product-add-overlay"
          disabled={outOfStock}
          onClick={(e) => {
            e.stopPropagation()
            onAdd(product)
          }}
        >
          {outOfStock ? 'Out of stock' : <><Plus size={15} /> {t.addToCart}</>}
        </button>
      </div>
      <div className="product-card-info">
        <span className="product-category-label">
          {loc.localizedCategory}
          {lowStock ? ` · ${product.stock} left` : ''}
        </span>
        <h3 onClick={() => onQuickView(product)}>{loc.localizedName}</h3>
        <p>{loc.localizedFit}</p>
        <Rating rating={product.rating} reviews={product.reviews} />
        <div className="product-card-bottom">
          <span className="price">
            {formatMoney(product.price)}{' '}
            {product.oldPrice && <del>{formatMoney(product.oldPrice)}</del>}
          </span>
          <button
            disabled={outOfStock}
            aria-label={outOfStock ? 'Out of stock' : `${t.addToCart}: ${loc.localizedName}`}
            onClick={() => onAdd(product)}
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </article>
  )
}

function Rating({ rating, reviews }: { rating: number; reviews: string }) {
  return (
    <div className="rating">
      <span className="rating-stars" aria-label={`${rating} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, idx) => (
          <Star key={idx} size={13} fill="#f0b526" color="#f0b526" />
        ))}
      </span>
      <b>{rating.toFixed(1)}</b>
      <small>({reviews})</small>
    </div>
  )
}

function ServiceItem({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode
  title: string
  text: string
}) {
  return (
    <div className="service-item">
      <span>{icon}</span>
      <div>
        <b>{title}</b>
        {text && <small>{text}</small>}
      </div>
    </div>
  )
}

function FooterColumn({
  title,
  links,
}: {
  title: string
  links: Array<{ label: string; onClick: () => void }>
}) {
  return (
    <div className="footer-column">
      <b className="footer-title">{title}</b>
      {links.map((link) => (
        <button key={link.label} type="button" className="footer-link-btn" onClick={link.onClick}>
          {link.label}
        </button>
      ))}
    </div>
  )
}

export default App
