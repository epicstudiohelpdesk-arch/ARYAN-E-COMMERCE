import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Cog,
  Globe,
  Heart,
  HelpCircle,
  Home,
  LogOut,
  MapPin,
  MessageSquare,
  Mic,
  Package,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  TrendingUp,
  User,
  X,
} from 'lucide-react'
import {
  CATEGORY_ICONS,
  photo,
  type CategoryItem,
  type CurrencyCode,
  type Product,
  type SiteContent,
} from '../data'
import type { LanguageCode, RegionPreset } from '../i18n'

type LocalizedProduct = {
  localizedName: string
  localizedFit: string
  localizedDescription: string
  localizedCategory: string
  localizedBadge: string
}

export function useMobileScrollChrome(routeHash: string) {
  const [barsHidden, setBarsHidden] = useState(false)
  const [miniCatsVisible, setMiniCatsVisible] = useState(false)
  const lastYRef = useRef(0)
  const hiddenRef = useRef(false)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    setBarsHidden(false)
    hiddenRef.current = false
    setMiniCatsVisible(false)
    lastYRef.current = window.scrollY
  }, [routeHash])

  useEffect(() => {
    lastYRef.current = window.scrollY
    const updateScroll = () => {
      rafRef.current = null
      const y = Math.max(0, window.scrollY)
      const delta = y - lastYRef.current

      if (y <= 44) {
        if (hiddenRef.current) {
          hiddenRef.current = false
          setBarsHidden(false)
        }
        lastYRef.current = y
        return
      }

      if (delta > 14 && y > 96) {
        if (!hiddenRef.current) {
          hiddenRef.current = true
          setBarsHidden(true)
        }
        lastYRef.current = y
      } else if (delta < -14) {
        if (hiddenRef.current) {
          hiddenRef.current = false
          setBarsHidden(false)
        }
        lastYRef.current = y
      }
    }

    const onScroll = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(updateScroll)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  useEffect(() => {
    const isHome = routeHash === '#/' || routeHash === ''
    if (!isHome) {
      setMiniCatsVisible(false)
      return
    }
    const target = document.getElementById('mwire-home-categories')
    if (!target) return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        // Show compact sticky category bar once Product Categories scrolls out above fold
        const scrolledPastTop = !entry.isIntersecting && entry.boundingClientRect.top < 140
        setMiniCatsVisible(scrolledPastTop)
      },
      {
        threshold: 0,
        rootMargin: '-76px 0px 0px 0px',
      },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [routeHash])

  return { barsHidden, miniCatsVisible }
}

type MobileHeaderProps = {
  region: RegionPreset
  currency: CurrencyCode
  search: string
  cartCount: number
  brandMain: string
  brandHighlight: string
  categories: CategoryItem[]
  barsHidden: boolean
  miniCatsVisible: boolean
  onSelectCategory: (catName: string) => void
  onSearchChange: (val: string) => void
  onOpenSearchPage: () => void
  onOpenLocalePicker: () => void
  onOpenAddressModal: () => void
  onOpenCart: () => void
  addressLabel?: string
  addressText?: string
}

const RECENT_SEARCHES_KEY = 'autozpro_recent_searches'
const DEFAULT_RECENT_SEARCHES = ['Shovel Head', 'Forged Pickaxe', 'Machete', 'Hoe']

const HIDDEN_CARD_TAGS = new Set(['HOT', 'NEW', 'FEATURED', 'PRO', 'FREE DELIVERY'])

function getVisibleCardTag(prod: Product): string | null {
  if (prod.stock <= 0) return 'Out of Stock'
  const raw = (prod.badge || '').trim()
  if (!raw || HIDDEN_CARD_TAGS.has(raw.toUpperCase())) return null
  return raw
}

const SEARCH_TICKER_TERMS = [
  'Shovel Heads',
  'Machetes',
  'Pickaxes',
  'Spading Forks',
  'Eye Hoes',
  'Sickles',
  'Handles',
]

function SearchAnimatedPlaceholder({ visible }: { visible: boolean }) {
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    if (!visible) return
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % SEARCH_TICKER_TERMS.length)
    }, 2200)
    return () => window.clearInterval(timer)
  }, [visible])

  if (!visible) return null

  return (
    <span className="mwire-search-ticker" aria-hidden="true">
      <span className="mwire-search-ticker-prefix">Search&nbsp;</span>
      <span className="mwire-search-ticker-window">
        <span key={idx} className="mwire-search-ticker-word">
          &ldquo;{SEARCH_TICKER_TERMS[idx]}&rdquo;
        </span>
      </span>
    </span>
  )
}

function CartAddIcon() {
  return (
    <svg className="mwire-cart-add-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 5.5h2.2l1.9 8.2a1.4 1.4 0 0 0 1.37 1.08h7.7a1.4 1.4 0 0 0 1.36-1.05l1.05-3.93H6.2"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8.6" cy="19" r="1.45" fill="currentColor" />
      <circle cx="15.4" cy="19" r="1.45" fill="currentColor" />
      <path d="M18.5 2.5v6M15.5 5.5h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

function loadRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY)
    if (!raw) return DEFAULT_RECENT_SEARCHES
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed.slice(0, 8) : DEFAULT_RECENT_SEARCHES
  } catch {
    return DEFAULT_RECENT_SEARCHES
  }
}

function persistRecentSearch(term: string, prev: string[]): string[] {
  const clean = term.trim()
  if (!clean) return prev
  const next = [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8)
  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next))
  } catch {
    // ignore storage quota errors
  }
  return next
}

// Module-level speech controller so starting voice on Home and navigating to #/search
// keeps the active SpeechRecognition session alive without aborting on component unmount.
type SpeechRecInstance = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onstart: () => void
  onresult: (e: {
    results: ArrayLike<{ isFinal?: boolean; 0?: { transcript: string } }>
  }) => void
  onerror: (e: { error?: string }) => void
  onend: () => void
  start: () => void
  stop: () => void
  abort: () => void
}

const voiceHub = {
  rec: null as SpeechRecInstance | null,
  listening: false,
  error: null as string | null,
  lastTranscript: '',
  clearTimer: null as number | null,
  onTranscriptCb: null as ((txt: string) => void) | null,
  onFinishCb: null as ((finalTxt: string) => void) | null,
  listeners: new Set<() => void>(),
}

function emitVoiceState() {
  voiceHub.listeners.forEach((fn) => fn())
}

function stopSharedVoiceSearch() {
  if (voiceHub.rec) {
    try {
      voiceHub.rec.stop()
    } catch {
      // ignore
    }
  }
  voiceHub.listening = false
  emitVoiceState()
}

function startSharedVoiceSearch(
  langHint: string,
  onTranscript: (txt: string) => void,
  onFinish?: (finalTxt: string) => void,
) {
  voiceHub.onTranscriptCb = onTranscript
  voiceHub.onFinishCb = onFinish || null
  if (voiceHub.clearTimer !== null) {
    window.clearTimeout(voiceHub.clearTimer)
    voiceHub.clearTimer = null
  }
  voiceHub.error = null

  if (voiceHub.listening && voiceHub.rec) {
    stopSharedVoiceSearch()
    return
  }

  const SpeechRec =
    (
      window as unknown as {
        SpeechRecognition?: new () => unknown
        webkitSpeechRecognition?: new () => unknown
      }
    ).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition

  if (!SpeechRec) {
    voiceHub.error = 'Voice recognition is not supported on this browser. Type to search.'
    emitVoiceState()
    voiceHub.clearTimer = window.setTimeout(() => {
      voiceHub.error = null
      emitVoiceState()
    }, 3500)
    return
  }

  try {
    const rec = new SpeechRec() as SpeechRecInstance
    rec.lang = navigator.language || langHint || 'en-US'
    rec.continuous = false
    rec.interimResults = true
    rec.maxAlternatives = 1
    voiceHub.lastTranscript = ''

    rec.onstart = () => {
      voiceHub.listening = true
      emitVoiceState()
    }
    rec.onresult = (event) => {
      let combined = ''
      for (let i = 0; i < event.results.length; i += 1) {
        const piece = event.results[i]?.[0]?.transcript || ''
        if (piece) combined += (combined ? ' ' : '') + piece.trim()
      }
      const cleaned = combined.trim()
      if (cleaned) {
        voiceHub.lastTranscript = cleaned
        voiceHub.onTranscriptCb?.(cleaned)
      }
    }
    rec.onerror = (event) => {
      voiceHub.listening = false
      voiceHub.rec = null
      if (event?.error === 'not-allowed' || event?.error === 'service-not-allowed') {
        voiceHub.error = 'Microphone access blocked. Allow mic permission in browser settings.'
      } else if (event?.error === 'no-speech') {
        voiceHub.error = 'No speech detected. Tap the mic icon and speak clearly.'
      } else if (event?.error === 'audio-capture') {
        voiceHub.error = 'No microphone detected on this device.'
      } else if (event?.error && event.error !== 'aborted') {
        voiceHub.error = 'Could not capture audio. Please try again.'
      }
      emitVoiceState()
      voiceHub.clearTimer = window.setTimeout(() => {
        voiceHub.error = null
        emitVoiceState()
      }, 3500)
    }
    rec.onend = () => {
      voiceHub.listening = false
      voiceHub.rec = null
      const finalTxt = voiceHub.lastTranscript
      emitVoiceState()
      if (finalTxt) voiceHub.onFinishCb?.(finalTxt)
    }

    voiceHub.rec = rec
    voiceHub.listening = true
    emitVoiceState()
    rec.start()
  } catch {
    voiceHub.listening = false
    voiceHub.rec = null
    voiceHub.error = 'Unable to start microphone. Please type your search.'
    emitVoiceState()
    voiceHub.clearTimer = window.setTimeout(() => {
      voiceHub.error = null
      emitVoiceState()
    }, 3500)
  }
}

function useSharedVoiceState(
  onTranscript: (txt: string) => void,
  onFinish?: (finalTxt: string) => void,
) {
  const [snap, setSnap] = useState({
    isListening: voiceHub.listening,
    voiceError: voiceHub.error,
  })

  useEffect(() => {
    voiceHub.onTranscriptCb = onTranscript
    voiceHub.onFinishCb = onFinish || null
  }, [onTranscript, onFinish])

  useEffect(() => {
    const sync = () => {
      setSnap({
        isListening: voiceHub.listening,
        voiceError: voiceHub.error,
      })
    }
    voiceHub.listeners.add(sync)
    sync()
    return () => {
      voiceHub.listeners.delete(sync)
    }
  }, [])

  return snap
}

export function MobileAppHeader({
  region,
  currency,
  search,
  brandMain,
  brandHighlight,
  categories,
  barsHidden,
  cartCount,
  onSelectCategory,
  onSearchChange,
  onOpenSearchPage,
  onOpenLocalePicker,
  onOpenAddressModal,
  onOpenCart,
  addressLabel,
  addressText,
}: MobileHeaderProps) {
  const langHint =
    region.language && region.countryCode ? `${region.language}-${region.countryCode}` : 'en-US'
  const { isListening } = useSharedVoiceState(onSearchChange)

  const handleVoiceTap = (e: React.MouseEvent) => {
    e.stopPropagation()
    onOpenSearchPage()
    startSharedVoiceSearch(langHint, onSearchChange)
  }

  return (
    <>
      <div className="mwire-header-spacer mobile-only-chrome" aria-hidden="true" />
      <header className={`mwire-header mobile-only-chrome ${barsHidden ? 'is-collapsed' : ''}`}>
        <div className="mwire-collapsible-top">
          <div className="mwire-collapsible-inner">
            <div className="mwire-brand-strip" aria-label="Year End Sale">
              <div className="mwire-strip-track">
                {[0, 1].map((dup) => (
                  <div className="mwire-strip-group" key={dup} aria-hidden={dup === 1}>
                    <span className="mwire-strip-pill">YEAR END SALE</span>
                    <strong>UP TO 40% OFF EXPORT ORDERS</strong>
                    <span className="mwire-strip-sep">•</span>
                    <span>{region.flag} {brandMain || 'GUPTA'} {brandHighlight || 'FORGE'}</span>
                    <span className="mwire-strip-sep">•</span>
                    <strong>WINTER HARDWARE CLEARANCE · 20FT / 40FT FCL</strong>
                    <span className="mwire-strip-sep">•</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mwire-top-row">
              <a
                href="#/"
                className="mwire-top-brand"
                onClick={(e) => {
                  e.preventDefault()
                  window.location.hash = '#/'
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              >
                <span className="mwire-top-brand-ico">
                  <Cog size={20} strokeWidth={2.5} />
                </span>
                <span className="mwire-top-brand-txt">
                  {(brandMain || 'GUPTA').toUpperCase()}
                  <em>{(brandHighlight || 'FORGE').toUpperCase()}</em>
                </span>
              </a>

              <button
                type="button"
                className="mwire-location-btn is-right"
                onClick={onOpenLocalePicker}
                aria-label="Change region, currency, or language"
              >
                <span className="mwire-loc-value">
                  <MapPin size={13} className="mwire-loc-pin" />
                  <b>{region.countryName}</b>
                  <small>· {currency}</small>
                  <ChevronDown size={14} />
                </span>
              </button>
            </div>

            <div className="mwire-address-bar-wrap">
              <button
                type="button"
                className="mwire-address-bar"
                onClick={onOpenAddressModal}
                aria-label="Select delivery address"
              >
                <Home size={13} strokeWidth={2.3} className="mwire-addr-home-ico" />
                <span className="mwire-addr-text">
                  <strong>{addressLabel || 'HOME'}</strong>
                  <span>{addressText || `${region.countryName} · Direct Export Hub`}</span>
                </span>
                <ChevronDown size={14} className="mwire-addr-chev" />
              </button>
            </div>
          </div>
        </div>

        <form
          className="mwire-search-row"
          onSubmit={(e) => {
            e.preventDefault()
            onOpenSearchPage()
          }}
        >
          <div
            className="mwire-search-pill mwire-search-launcher"
            onClick={() => onOpenSearchPage()}
          >
            <Search size={17} className="mwire-search-ico" />
            <div className="mwire-search-input-wrap">
              <input
                type="search"
                readOnly
                aria-label="Search Products"
                placeholder={isListening ? 'Listening... speak product name' : ''}
                value={search}
                onClick={() => onOpenSearchPage()}
                onFocus={() => onOpenSearchPage()}
              />
              <SearchAnimatedPlaceholder visible={!search && !isListening} />
            </div>
            {search && (
              <button
                type="button"
                className="mwire-search-aux"
                aria-label="Clear search"
                onClick={(e) => {
                  e.stopPropagation()
                  onSearchChange('')
                }}
              >
                <X size={15} />
              </button>
            )}
            <button
              type="button"
              className={`mwire-search-aux mwire-mic-btn ${isListening ? 'is-listening' : ''}`}
              aria-label={isListening ? 'Stop voice search' : 'Start voice search'}
              onClick={handleVoiceTap}
            >
              {isListening ? (
                <span className="mwire-eq-bars" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                <Mic size={16} />
              )}
            </button>
          </div>

          <button
            type="button"
            className="mwire-search-cart-btn"
            onClick={onOpenCart}
            aria-label={`Shopping cart with ${cartCount} items`}
          >
            <svg className="mwire-cart-corners" viewBox="0 0 38 38" fill="none" aria-hidden="true">
              <path d="M2 10V6A4 4 0 0 1 6 2H10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M28 2H32A4 4 0 0 1 36 6V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M36 28V32A4 4 0 0 1 32 36H28" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M10 36H6A4 4 0 0 1 2 32V28" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <ShoppingCart size={18} strokeWidth={2} />
            {cartCount > 0 && <span className="mwire-bag-badge">{cartCount}</span>}
          </button>
        </form>

        {/* Compact Categories Row Directly Below Searchbar & Cart Icon */}
        <div className="mwire-sticky-cats-wrap is-visible">
          <div className="mwire-sticky-cats">
            <div className="mwire-sticky-cats-inner">
              {categories.map((cat, idx) => {
                const IconComp = CATEGORY_ICONS[cat.iconKey] || Package
                return (
                  <button
                    key={`sticky-cat-${cat.id || cat.name}`}
                    type="button"
                    title={cat.name}
                    aria-label={cat.name}
                    className={`mwire-sticky-cat-btn ${idx === 0 ? 'is-active' : ''}`}
                    onClick={() => onSelectCategory(cat.name)}
                  >
                    <span className="mwire-sticky-cat-ico">
                      {cat.icons8 ? (
                        <img src={photo(cat.icons8, 84)} alt="" />
                      ) : (
                        <IconComp size={20} strokeWidth={1.9} />
                      )}
                    </span>
                    <span className="mwire-sticky-cat-lbl">{cat.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

type MobileSearchPageProps = {
  region: RegionPreset
  search: string
  cartCount: number
  categories: CategoryItem[]
  products: Product[]
  favorites: number[]
  formatMoney: (usd: number) => string
  localizeProduct: (p: Product) => LocalizedProduct
  localizeCat: (name: string) => string
  onSearchChange: (val: string) => void
  onBack: () => void
  onOpenCart: () => void
  onExploreAll: () => void
  onSelectCategory: (catName: string) => void
  onOpenProduct: (p: Product) => void
  onAddToCart: (p: Product) => void
  onToggleFavorite: (p: Product) => void
}

export function MobileSearchPage({
  region,
  search,
  cartCount,
  categories,
  products,
  favorites,
  formatMoney,
  localizeProduct,
  localizeCat,
  onSearchChange,
  onBack,
  onOpenCart,
  onExploreAll: _onExploreAll,
  onSelectCategory,
  onOpenProduct,
  onAddToCart,
  onToggleFavorite,
}: MobileSearchPageProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [recentSearches, setRecentSearches] = useState<string[]>(loadRecentSearches)
  const langHint =
    region.language && region.countryCode ? `${region.language}-${region.countryCode}` : 'en-US'

  const handleFinishVoice = (finalTxt: string) => {
    setRecentSearches((prev) => persistRecentSearch(finalTxt, prev))
  }
  const { isListening, voiceError } = useSharedVoiceState(onSearchChange, handleFinishVoice)

  useEffect(() => {
    window.scrollTo(0, 0)
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(id)
  }, [])

  const saveTerm = (term: string) => {
    setRecentSearches((prev) => persistRecentSearch(term, prev))
  }

  const removeTerm = (term: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((t) => t !== term)
      try {
        window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const recommendedProducts = useMemo(() => products.slice(0, 4), [products])
  const trendingProducts = useMemo(
    () => [...products].sort((a, b) => b.rating - a.rating).slice(0, 4),
    [products],
  )

  const matchingCategories = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return categories.filter((c) => {
      const localized = localizeCat(c.name).toLowerCase()
      return c.name.toLowerCase().includes(q) || localized.includes(q)
    })
  }, [categories, search, localizeCat])

  const matchingProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return products.filter((p) => {
      const loc = localizeProduct(p)
      return (
        loc.localizedName.toLowerCase().includes(q) ||
        loc.localizedCategory.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        loc.localizedDescription.toLowerCase().includes(q)
      )
    })
  }, [products, search, localizeProduct])

  const renderSearchProductCard = (prod: Product, keyPrefix: string) => {
    const loc = localizeProduct(prod)
    const isFav = favorites.includes(prod.id)
    return (
      <article key={`${keyPrefix}-${prod.id}`} className="mwire-grid-card">
        <div
          className="mwire-card-media mwire-card-media-lg"
          onClick={() => {
            saveTerm(search || loc.localizedName)
            onOpenProduct(prod)
          }}
        >
          <button
            type="button"
            className={`mwire-heart-btn ${isFav ? 'is-active' : ''}`}
            aria-label={isFav ? 'Remove from saved' : 'Save product'}
            onClick={(e) => {
              e.stopPropagation()
              onToggleFavorite(prod)
            }}
          >
            <Heart size={16} strokeWidth={2.1} fill={isFav ? '#e1444b' : 'none'} />
          </button>
          <img src={photo(prod.image, 420)} alt={loc.localizedName} loading="lazy" />
        </div>
        <div className="mwire-rating-line">
          <Star size={11} fill="#f0b526" stroke="#f0b526" />
          <span>
            {prod.rating.toFixed(1)}({prod.reviews})
          </span>
        </div>
        <button
          type="button"
          className="mwire-card-title"
          onClick={() => {
            saveTerm(search || loc.localizedName)
            onOpenProduct(prod)
          }}
        >
          {loc.localizedName}
        </button>
        <div className="mwire-grid-foot">
          <div className="mwire-price-row">
            <strong>{formatMoney(prod.price)}</strong>
            {prod.oldPrice && <del>{formatMoney(prod.oldPrice)}</del>}
          </div>
          <button
            type="button"
            className="mwire-quick-add"
            aria-label={`Add ${loc.localizedName} to cart`}
            disabled={prod.stock <= 0}
            onClick={() => onAddToCart(prod)}
          >
            <CartAddIcon />
          </button>
        </div>
      </article>
    )
  }

  return (
    <div className="mwire-search-page">
      {/* Flipkart-style Top Bar: Back Arrow + Active Searchbar + Cart Icon */}
      <form
        className="mwire-sp-topbar"
        onSubmit={(e) => {
          e.preventDefault()
          saveTerm(search)
          inputRef.current?.blur()
        }}
      >
        <button
          type="button"
          className="mwire-sp-back"
          aria-label="Go back"
          onClick={() => {
            stopSharedVoiceSearch()
            onBack()
          }}
        >
          <ArrowLeft size={20} />
        </button>

        <div className="mwire-search-pill">
          <Search size={17} className="mwire-search-ico" />
          <div className="mwire-search-input-wrap">
            <input
              ref={inputRef}
              type="search"
              enterKeyHint="search"
              aria-label="Search tools, SKUs, categories"
              placeholder={isListening ? 'Listening...' : ''}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <SearchAnimatedPlaceholder visible={!search && !isListening} />
          </div>
          {search && (
            <button
              type="button"
              className="mwire-search-aux"
              aria-label="Clear search"
              onClick={() => {
                onSearchChange('')
                inputRef.current?.focus()
              }}
            >
              <X size={15} />
            </button>
          )}
          <button
            type="button"
            className={`mwire-search-aux mwire-mic-btn ${isListening ? 'is-listening' : ''}`}
            aria-label={isListening ? 'Stop voice search' : 'Start voice search'}
            onClick={() => startSharedVoiceSearch(langHint, onSearchChange, handleFinishVoice)}
          >
            {isListening ? (
              <span className="mwire-eq-bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <Mic size={16} />
            )}
          </button>
        </div>

        <button
          type="button"
          className="mwire-search-cart-btn"
          aria-label={`Shopping cart with ${cartCount} items`}
          onClick={onOpenCart}
        >
          <svg className="mwire-cart-corners" viewBox="0 0 38 38" fill="none" aria-hidden="true">
            <path d="M2 10V6A4 4 0 0 1 6 2H10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M28 2H32A4 4 0 0 1 36 6V10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M36 28V32A4 4 0 0 1 32 36H28" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M10 36H6A4 4 0 0 1 2 32V28" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <ShoppingCart size={18} strokeWidth={2} />
          {cartCount > 0 && <span className="mwire-bag-badge">{cartCount}</span>}
        </button>
      </form>

      {voiceError && (
        <div className="mwire-voice-banner is-error">
          <span>{voiceError}</span>
        </div>
      )}

      {/* Search Results View when text is typed/spoken, OR Discovery View when blank */}
      {search.trim().length > 0 ? (
        <div className="mwire-sp-body">
          {matchingCategories.length > 0 && (
            <div className="mwire-chip-row mwire-sp-cats">
              {matchingCategories.map((cat) => (
                <button
                  key={`sp-cat-${cat.name}`}
                  type="button"
                  className="mwire-chip"
                  onClick={() => onSelectCategory(cat.name)}
                >
                  <span>In {localizeCat(cat.name)}</span>
                  <ChevronRight size={13} />
                </button>
              ))}
            </div>
          )}

          <div className="mwire-sheet-head mwire-sp-results-bar">
            <h3>
              Results for &ldquo;{search.trim()}&rdquo; ({matchingProducts.length})
            </h3>
          </div>

          {matchingProducts.length === 0 ? (
            <div className="mwire-empty-explore mwire-sheet-empty">
              <Package size={36} strokeWidth={1.5} />
              <h3>No matching tools found</h3>
              <p>Try another keyword, category, or factory SKU.</p>
              <button
                type="button"
                className="mwire-offer-btn mwire-reset-btn"
                onClick={() => {
                  onSearchChange('')
                  inputRef.current?.focus()
                }}
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="mwire-grid-2col mwire-sheet-grid">
              {matchingProducts.map((prod) => renderSearchProductCard(prod, 'sp-match'))}
            </div>
          )}
        </div>
      ) : (
        <div className="mwire-sp-body">
          {recentSearches.length > 0 && (
            <section className="mwire-sheet-sec">
              <div className="mwire-sheet-head">
                <h3>
                  <Clock size={14} /> Recent Searches
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setRecentSearches([])
                    try {
                      window.localStorage.setItem(RECENT_SEARCHES_KEY, '[]')
                    } catch {
                      // ignore
                    }
                  }}
                >
                  Clear All
                </button>
              </div>
              <div className="mwire-sp-recent-list">
                {recentSearches.map((term) => (
                  <div key={`sp-recent-${term}`} className="mwire-sp-recent-row">
                    <button
                      type="button"
                      className="mwire-sp-recent-btn"
                      onClick={() => {
                        onSearchChange(term)
                        saveTerm(term)
                      }}
                    >
                      <Clock size={14} className="mwire-sp-recent-ico" />
                      <span>{term}</span>
                    </button>
                    <button
                      type="button"
                      className="mwire-sp-recent-del"
                      aria-label={`Remove ${term}`}
                      onClick={() => removeTerm(term)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="mwire-sheet-sec">
            <div className="mwire-sheet-head">
              <h3>
                <Award size={15} /> Recommended Products
              </h3>
            </div>
            <div className="mwire-sp-hrow">
              {recommendedProducts.map((prod) => renderSearchProductCard(prod, 'sp-rec'))}
            </div>
          </section>

          <section className="mwire-sheet-sec mwire-sp-trending-sec">
            <div className="mwire-sp-trending-bg" aria-hidden="true">
              <span className="mwire-sp-orb mwire-sp-orb-a" />
              <span className="mwire-sp-orb mwire-sp-orb-b" />
              <span className="mwire-sp-beam" />
            </div>
            <div className="mwire-sheet-head mwire-sp-trending-head">
              <h3>
                <TrendingUp size={15} /> Trending Products
              </h3>
            </div>
            <div className="mwire-sp-hrow">
              {trendingProducts.map((prod) => renderSearchProductCard(prod, 'sp-trd'))}
            </div>
          </section>
        </div>
      )}

      {/* Bottom Skyline & Rolling Ashoka Chakra Wheel */}
      <div className="mwire-sp-chakra-dock" aria-hidden="true">
        <div className="mwire-sp-skyline-track">
          <img
            src="/__uploads/search-skyline-construction.jpg"
            alt=""
            className="mwire-sp-skyline-bg"
            draggable={false}
          />
          <img
            src="/__uploads/search-skyline-construction.jpg"
            alt=""
            className="mwire-sp-skyline-bg is-mirrored"
            draggable={false}
          />
          <img
            src="/__uploads/search-skyline-construction.jpg"
            alt=""
            className="mwire-sp-skyline-bg"
            draggable={false}
          />
        </div>
        <div className="mwire-sp-chakra-mover">
          <div className="mwire-sp-chakra-roller">
            <svg className="mwire-sp-chakra-svg" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="3.2" />
              <circle cx="50" cy="50" r="7.5" fill="currentColor" />
              {Array.from({ length: 24 }).map((_, i) => (
                <g key={i}>
                  <line
                    x1="50"
                    y1="50"
                    x2="50"
                    y2="11"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                    transform={`rotate(${i * 15} 50 50)`}
                  />
                  <circle
                    cx="50"
                    cy="11.2"
                    r="1.25"
                    fill="currentColor"
                    transform={`rotate(${i * 15 + 7.5} 50 50)`}
                  />
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}

type MobileHomeFeedProps = {
  categories: CategoryItem[]
  products: Product[]
  dealProducts: Product[]
  siteContent: SiteContent
  favorites: number[]
  localizeProduct: (p: Product) => LocalizedProduct
  localizeCat: (name: string) => string
  formatMoney: (usd: number) => string
  onSelectCategory: (catName: string) => void
  onSeeAllCategories: () => void
  onOpenProduct: (p: Product) => void
  onAddToCart: (p: Product) => void
  onToggleFavorite: (p: Product) => void
  onOpenCheckout: () => void
}

export function MobileHomeFeed({
  categories,
  products,
  dealProducts,
  siteContent,
  favorites,
  localizeProduct,
  localizeCat,
  formatMoney,
  onSelectCategory,
  onSeeAllCategories,
  onOpenProduct,
  onAddToCart,
  onToggleFavorite,
}: MobileHomeFeedProps) {
  const [selectedChip, setSelectedChip] = useState<string>('All')
  const [minRatingFour, setMinRatingFour] = useState(false)
  const [sortLowHigh, setSortLowHigh] = useState<'featured' | 'price-asc' | 'rating'>('featured')
  const [activeAdIdx, setActiveAdIdx] = useState(0)
  const adTrackRef = useRef<HTMLDivElement>(null)
  const adPausedRef = useRef(false)
  const adPhysicalIdxRef = useRef(0)
  const adResetTimerRef = useRef<number | null>(null)
  const adSwipeSettleRef = useRef<number | null>(null)
  const [activeOfferIdx, setActiveOfferIdx] = useState(0)
  const offerTrackRef = useRef<HTMLDivElement>(null)
  const offerPausedRef = useRef(false)

  const promoAdCards = useMemo(
    () => [
      {
        id: 'hoe-bundle',
        tone: 'ad-gold',
        tag: 'DIRECT OEM',
        metric: 'EXPORT SPEC',
        title: 'Forged Eye Hoes',
        sub: 'Seamless Pressed Steel Blade',
        cta: 'Order OEM',
        image: '/__uploads/promo-cutout-hoe.png',
        onClick: () => onSelectCategory('Hoe'),
      },
      {
        id: 'winter-shovel',
        tone: 'ad-winter',
        tag: 'WINTER SALE',
        metric: 'UP TO 35% OFF',
        title: 'Forged Shovel Heads',
        sub: 'Heat-Treated · King Tombow',
        cta: 'Shop Line',
        image: '/__uploads/real-hero-shovel-cutout.png',
        onClick: () => onSelectCategory('Shovel Heads'),
      },
      {
        id: 'yearend-fcl',
        tone: 'ad-cobalt',
        tag: 'FCL EXPORT',
        metric: '20FT · 40FT',
        title: 'Container Bulk Tiers',
        sub: 'Consolidated Mill-Direct Cartons',
        cta: 'View Tiers',
        image: '/__uploads/promo-cutout-shovel-handle.png',
        onClick: () => onSeeAllCategories(),
      },
      {
        id: 'machete-flash',
        tone: 'ad-ember',
        tag: 'HOT DEAL',
        metric: '65MN STEEL',
        title: 'Tempered Machetes',
        sub: 'Full-Tang Export Pack Rates',
        cta: 'Grab Deal',
        image: '/__uploads/promo-cutout-machete.png',
        onClick: () => onSelectCategory('Machete'),
      },
      {
        id: 'pickaxe-pro',
        tone: 'ad-emerald',
        tag: 'NEW FORGING',
        metric: '55 HRC PRO',
        title: 'Rail-Steel Pickaxes',
        sub: 'Heavy Civil & Mining Spec',
        cta: 'Explore',
        image: '/__uploads/promo-cutout-pickaxe.png',
        onClick: () => onSelectCategory('Pickaxe'),
      },
      {
        id: 'garden-forks',
        tone: 'ad-violet',
        tag: 'SEASONAL',
        metric: 'ASH HANDLE',
        title: '4-Tine Spading Forks',
        sub: 'Precision-Balanced Forging',
        cta: 'See Line',
        image: '/__uploads/promo-cutout-fork.png',
        onClick: () => onSelectCategory('Forks'),
      },
    ],
    [onSeeAllCategories, onSelectCategory],
  )

  useEffect(() => {
    const total = promoAdCards.length
    const timer = window.setInterval(() => {
      if (adPausedRef.current) return
      const track = adTrackRef.current
      if (!track) return
      if (adResetTimerRef.current) {
        window.clearTimeout(adResetTimerRef.current)
        adResetTimerRef.current = null
      }
      const nextPhysical = adPhysicalIdxRef.current + 1
      if (nextPhysical > total) {
        track.scrollTo({ left: 0, behavior: 'auto' })
        adPhysicalIdxRef.current = 1
        setActiveAdIdx(1 % total)
        const target = track.children[1] as HTMLElement | undefined
        if (target) track.scrollTo({ left: target.offsetLeft, behavior: 'smooth' })
        return
      }
      adPhysicalIdxRef.current = nextPhysical
      setActiveAdIdx(nextPhysical % total)
      const target = track.children[nextPhysical] as HTMLElement | undefined
      const left = target ? target.offsetLeft : nextPhysical * track.clientWidth
      track.scrollTo({ left, behavior: 'smooth' })
      if (nextPhysical === total) {
        adResetTimerRef.current = window.setTimeout(() => {
          if (adTrackRef.current) {
            adTrackRef.current.scrollTo({ left: 0, behavior: 'auto' })
          }
          adPhysicalIdxRef.current = 0
        }, 520)
      }
    }, 2400)
    return () => {
      window.clearInterval(timer)
      if (adResetTimerRef.current) window.clearTimeout(adResetTimerRef.current)
      if (adSwipeSettleRef.current) window.clearTimeout(adSwipeSettleRef.current)
    }
  }, [promoAdCards.length])

  const jumpToAd = (idx: number) => {
    if (adResetTimerRef.current) {
      window.clearTimeout(adResetTimerRef.current)
      adResetTimerRef.current = null
    }
    adPhysicalIdxRef.current = idx
    setActiveAdIdx(idx)
    const track = adTrackRef.current
    if (track) {
      const target = track.children[idx] as HTMLElement | undefined
      const left = target ? target.offsetLeft : idx * track.clientWidth
      track.scrollTo({ left, behavior: 'smooth' })
    }
  }

  const exclusiveOffers = useMemo(() => {
    const heroImg = siteContent.hero?.image || '/__uploads/real-hero-shovel-cutout.png'
    return [
      {
        id: 'offer-forged',
        tone: 'is-hero-blue',
        kicker: siteContent.hero?.eyebrow || 'TANGSHAN EXPORT',
        stamp: 'FCL READY',
        title: siteContent.hero?.title ? 'FORGED STEEL TOOLS' : 'UP TO 20% OFF',
        subtitle: 'KING TOMBOW · Rhyme Elephant · Direct Port',
        cta: siteContent.hero?.ctaLabel || 'Shop Now',
        image: heroImg,
        onAction: () => onSelectCategory(categories[0]?.name || 'Shovel Heads'),
      },
      {
        id: 'offer-fcl',
        tone: 'is-promo-yellow',
        kicker: 'WHOLESALE TIER',
        stamp: 'MIN $500',
        title: '20FT / 40FT FCL',
        subtitle: 'Consolidated factory carton rates worldwide',
        cta: 'Explore Lineup',
        image: '/__uploads/promo-cutout-shovel-handle.png',
        onAction: () => onSeeAllCategories(),
      },
      {
        id: 'offer-seasonal',
        tone: 'is-promo-cobalt',
        kicker: '65MN TEMPERED',
        stamp: 'EXPORT PACK',
        title: 'SEASONAL DEALS',
        subtitle: 'Machetes, Pickaxes & Forged Eye Hoes',
        cta: 'View Machetes',
        image: '/__uploads/promo-cutout-machete.png',
        onAction: () => onSelectCategory('Machete'),
      },
    ]
  }, [categories, onSeeAllCategories, onSelectCategory, siteContent.hero])

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (offerPausedRef.current) return
      const track = offerTrackRef.current
      if (!track) return
      const pad = parseFloat(window.getComputedStyle(track).paddingLeft) || 16
      setActiveOfferIdx((prev) => {
        const next = (prev + 1) % exclusiveOffers.length
        const target = track.children[next] as HTMLElement | undefined
        const maxLeft = Math.max(0, track.scrollWidth - track.clientWidth)
        const left = next === 0 ? 0 : target ? Math.min(maxLeft, Math.max(0, target.offsetLeft - pad)) : next * track.clientWidth
        track.scrollTo({ left, behavior: 'smooth' })
        return next
      })
    }, 2800)
    return () => window.clearInterval(timer)
  }, [exclusiveOffers.length])

  const jumpToOffer = (idx: number) => {
    setActiveOfferIdx(idx)
    const track = offerTrackRef.current
    if (track) {
      const pad = parseFloat(window.getComputedStyle(track).paddingLeft) || 16
      const target = track.children[idx] as HTMLElement | undefined
      const maxLeft = Math.max(0, track.scrollWidth - track.clientWidth)
      const left = idx === 0 ? 0 : target ? Math.min(maxLeft, Math.max(0, target.offsetLeft - pad)) : idx * track.clientWidth
      track.scrollTo({ left, behavior: 'smooth' })
    }
  }

  const trendingItems = useMemo(() => {
    const pool = dealProducts.length >= 3 ? dealProducts : products
    return pool.slice(0, 8)
  }, [dealProducts, products])

  const justForYouItems = useMemo(() => {
    let list = products.filter((p) => {
      if (minRatingFour && p.rating < 4.0) return false
      if (selectedChip !== 'All' && p.category.toLowerCase() !== selectedChip.toLowerCase()) {
        return false
      }
      return true
    })
    if (sortLowHigh === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price)
    } else if (sortLowHigh === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating)
    }
    return list.slice(0, 12)
  }, [minRatingFour, products, selectedChip, sortLowHigh])

  return (
    <div className="mwire-home mobile-only-chrome">
      {/* Standalone Festive Winter Sale Card Attached Below Upper Header Divider */}
      <div className="mwire-winter-banner" aria-label="Winter Sale Year-End Clearance">
        <div className="mwire-winter-scene" aria-hidden="true">
          {/* Faded Background Construction Site Skyline */}
          <img
            src="/__uploads/splash-construction-skyline.png"
            alt=""
            className="mwire-winter-skyline-bg"
          />

          {/* Soft Snowy Drifts & Golden Stars */}
          <svg
            className="mwire-winter-bg-svg"
            viewBox="0 0 390 96"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M0 78 Q90 66 195 79 T390 74 V96 H0 Z" fill="#e9f4ff" opacity="0.88" />
            <path d="M0 86 Q120 79 250 86 T390 83 V96 H0 Z" fill="#ffffff" opacity="0.95" />
            <path d="M126 14 L128 19 L133 21 L128 23 L126 28 L124 23 L119 21 L124 19 Z" fill="#f59e0b" />
            <path d="M268 18 L269.5 22 L273.5 23.5 L269.5 25 L268 29 L266.5 25 L262.5 23.5 L266.5 22 Z" fill="#60a5fa" />
            <circle cx="96" cy="22" r="2" fill="#ffffff" />
            <circle cx="296" cy="15" r="2" fill="#ffffff" />
          </svg>

          {/* Animated Falling Snowflakes Moving Through & Fading Smoothly at Bottom */}
          <div className="mwire-winter-snow" />

          {/* Footer Basalt Stones Layer */}
          <img src="/__uploads/monolith-rock-corner.png" alt="" className="mwire-winter-stone mwire-ws-left-corner" />
          <img src="/__uploads/monolith-rock-left.png" alt="" className="mwire-winter-stone mwire-ws-left-mid" />
          <img src="/__uploads/monolith-rock-back.png" alt="" className="mwire-winter-stone mwire-ws-right-back" />
          <img src="/__uploads/monolith-rock-right.png" alt="" className="mwire-winter-stone mwire-ws-right-corner" />

          {/* Cartoon-Style Foreground Workers with Forged Tools */}
          <img
            src="/__uploads/winter-worker-left.png"
            alt=""
            className="mwire-winter-worker mwire-winter-worker-left"
          />
          <img
            src="/__uploads/winter-worker-right.png"
            alt=""
            className="mwire-winter-worker mwire-winter-worker-right"
          />
        </div>

        <div className="mwire-winter-center">
          <div className="mwire-winter-headline">
            <span className="mwire-wh-kicker">WINTER HARDWARE SALE</span>
            <strong className="mwire-wh-main">
              YEAR-END <em>40% OFF</em>
            </strong>
          </div>
          <div className="mwire-winter-subpill">
            <span>Clearance Deals in</span>
            <b>EXPORT</b>
            <span className="mwire-winter-subarrow" aria-hidden="true">
              <ChevronRight size={10} strokeWidth={3} />
            </span>
          </div>
        </div>
      </div>

      {/* Swipable Auto-Rotating 6-Card Ad Carousel + Indicators */}
      <section className="mwire-promo-stack" aria-label="Seasonal promotions">
        <div
          ref={adTrackRef}
          className="mwire-ad-carousel"
          onTouchStart={() => {
            adPausedRef.current = true
          }}
          onTouchEnd={() => {
            window.setTimeout(() => {
              adPausedRef.current = false
            }, 2500)
          }}
          onScroll={(e) => {
            const el = e.currentTarget
            const total = promoAdCards.length
            const slideEl = el.children[0] as HTMLElement | undefined
            const step = slideEl ? slideEl.offsetWidth : Math.max(1, el.clientWidth)
            const idx = Math.round(el.scrollLeft / Math.max(1, step))
            if (idx >= 0 && idx <= total) {
              adPhysicalIdxRef.current = idx
              setActiveAdIdx(idx % total)
              if (idx === total) {
                if (adSwipeSettleRef.current) window.clearTimeout(adSwipeSettleRef.current)
                adSwipeSettleRef.current = window.setTimeout(() => {
                  if (adTrackRef.current) {
                    adTrackRef.current.scrollTo({ left: 0, behavior: 'auto' })
                  }
                  adPhysicalIdxRef.current = 0
                }, 180)
              }
            }
          }}
        >
          {[...promoAdCards, { ...promoAdCards[0], id: `${promoAdCards[0].id}-clone`, isClone: true }].map((ad) => (
            <div key={ad.id} className="mwire-ad-slide" aria-hidden={'isClone' in ad ? true : undefined}>
              <button
                type="button"
                className={`mwire-ad-card ${ad.tone}`}
                onClick={ad.onClick}
                tabIndex={'isClone' in ad ? -1 : undefined}
              >
                <svg
                  className="mwire-ad-decor"
                  viewBox="0 0 360 124"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern
                      id={`grid-${ad.id}`}
                      width="18"
                      height="18"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 18 0 L 0 0 0 18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.6"
                        opacity="0.14"
                      />
                    </pattern>
                  </defs>
                  <rect width="360" height="124" fill={`url(#grid-${ad.id})`} />
                  <circle cx="28" cy="18" r="56" fill="currentColor" opacity="0.06" />
                  <path
                    d="M178 -6 L216 -6 L190 130 L152 130 Z"
                    fill="currentColor"
                    opacity="0.08"
                  />
                </svg>

                <div className="mwire-ad-copy">
                  <div className="mwire-ad-badges">
                    <span className="mwire-ad-tag">{ad.tag}</span>
                    <span className="mwire-ad-metric">{ad.metric}</span>
                  </div>
                  <strong className="mwire-ad-title">{ad.title}</strong>
                  <span className="mwire-ad-sub">{ad.sub}</span>
                  <span className="mwire-ad-cta">
                    {ad.cta}
                    <ArrowRight size={11} strokeWidth={2.7} aria-hidden="true" />
                  </span>
                </div>

                <div className="mwire-ad-visual">
                  <span className="mwire-ad-spotlight" aria-hidden="true" />
                  <img
                    src={photo(ad.image, 260)}
                    alt={ad.title}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                  />
                </div>
              </button>
            </div>
          ))}
        </div>

        <div className="mwire-ad-dots" role="tablist" aria-label="Promo card indicators">
          {promoAdCards.map((ad, idx) => (
            <button
              key={`dot-${ad.id}`}
              type="button"
              role="tab"
              aria-selected={activeAdIdx === idx}
              aria-label={`Promo slide ${idx + 1}`}
              className={`mwire-ad-dot ${activeAdIdx === idx ? 'is-active' : ''}`}
              onClick={() => jumpToAd(idx)}
            />
          ))}
        </div>
      </section>

      {/* 1. Trending Now */}
      <section className="mwire-section mwire-trending-section">
        <div className="mwire-sec-head">
          <h2>Trending Now</h2>
          <button
            type="button"
            className="mwire-tabular-arrow-btn"
            onClick={onSeeAllCategories}
            aria-label="View all trending tools"
          >
            <svg
              className="mwire-tabular-arrow-svg"
              viewBox="0 0 28 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1.5 6H23.2"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <path
                d="M19 1.6L25.4 6L19 10.4L20.8 6L19 1.6Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>

        <div className="mwire-trending-strip">
          {trendingItems.map((prod) => {
            const loc = localizeProduct(prod)
            const isFav = favorites.includes(prod.id)
            return (
              <article key={`m-trend-${prod.id}`} className="mwire-trend-card">
                <div className="mwire-card-media" onClick={() => onOpenProduct(prod)}>
                  <span className="mwire-rate-pill">
                    <Star size={10} fill="#f0b526" stroke="#f0b526" />
                    {prod.rating.toFixed(1)}({prod.reviews})
                  </span>
                  <button
                    type="button"
                    className={`mwire-heart-btn ${isFav ? 'is-active' : ''}`}
                    aria-label={isFav ? 'Remove from saved' : 'Save product'}
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleFavorite(prod)
                    }}
                  >
                    <Heart size={16} strokeWidth={2.1} fill={isFav ? '#e1444b' : 'none'} />
                  </button>
                  <img src={photo(prod.image, 360)} alt={loc.localizedName} loading="lazy" draggable={false} />
                </div>
                <button
                  type="button"
                  className="mwire-card-title"
                  onClick={() => onOpenProduct(prod)}
                >
                  {loc.localizedName}
                </button>
                <div className="mwire-price-row">
                  <strong>{formatMoney(prod.price)}</strong>
                  {prod.oldPrice && <del>{formatMoney(prod.oldPrice)}</del>}
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* 3. Exclusive Offers (Positioned after Trending Now) */}
      <section className="mwire-section mwire-offers-section">
        <div className="mwire-sec-head">
          <h2>Exclusive Offers</h2>
        </div>

        <div
          ref={offerTrackRef}
          className="mwire-offers-strip"
          onTouchStart={() => {
            offerPausedRef.current = true
          }}
          onTouchEnd={() => {
            window.setTimeout(() => {
              offerPausedRef.current = false
            }, 2500)
          }}
          onScroll={(e) => {
            const el = e.currentTarget
            const step = Math.max(1, el.scrollWidth / exclusiveOffers.length)
            const idx = Math.round(el.scrollLeft / step)
            if (idx >= 0 && idx < exclusiveOffers.length) {
              setActiveOfferIdx(idx)
            }
          }}
        >
          {exclusiveOffers.map((offer) => (
            <button
              key={offer.id}
              type="button"
              className={`mwire-offer-card ${offer.tone}`}
              onClick={offer.onAction}
            >
              <svg
                className="mwire-offer-decor"
                viewBox="0 0 360 136"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id={`offer-grid-${offer.id}`}
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.6"
                      opacity="0.11"
                    />
                  </pattern>
                </defs>
                <rect width="360" height="136" fill={`url(#offer-grid-${offer.id})`} />
                <circle
                  cx="286"
                  cy="68"
                  r="58"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  opacity="0.16"
                  strokeDasharray="4 4"
                />
                <circle cx="286" cy="68" r="40" fill="currentColor" opacity="0.06" />
                <path d="M214 -10 L248 -10 L204 146 L170 146 Z" fill="currentColor" opacity="0.06" />
              </svg>

              <div className="mwire-offer-copy">
                <div className="mwire-offer-top-row">
                  <span className="mwire-offer-kicker">{offer.kicker}</span>
                  <span className="mwire-offer-stamp">{offer.stamp}</span>
                </div>
                <strong>{offer.title}</strong>
                <p>{offer.subtitle}</p>
                <span className="mwire-offer-btn">
                  {offer.cta}
                  <ArrowRight size={11} strokeWidth={2.7} aria-hidden="true" />
                </span>
              </div>

              <div className="mwire-offer-media">
                <span className="mwire-offer-glow" aria-hidden="true" />
                <img
                  src={photo(offer.image, 420)}
                  alt={offer.title}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </button>
          ))}
        </div>

        <div className="mwire-ad-dots" role="tablist" aria-label="Exclusive offer slide indicators">
          {exclusiveOffers.map((offer, idx) => (
            <button
              key={`offer-dot-${offer.id}`}
              type="button"
              role="tab"
              aria-selected={activeOfferIdx === idx}
              aria-label={`Offer slide ${idx + 1}`}
              className={`mwire-ad-dot ${activeOfferIdx === idx ? 'is-active' : ''}`}
              onClick={() => jumpToOffer(idx)}
            />
          ))}
        </div>
      </section>

      {/* 4. Just For You (10px extra top spacing + Filter Chips + 2-Column Grid) */}
      <section className="mwire-section mwire-jfy-section">
        <div className="mwire-sec-head">
          <h2>Just For You</h2>
          <button
            type="button"
            className="mwire-see-all"
            onClick={onSeeAllCategories}
          >
            Browse All ({products.length})
          </button>
        </div>

        <div className="mwire-chip-row">
          <button
            type="button"
            className={`mwire-chip ${sortLowHigh !== 'featured' ? 'is-active' : ''}`}
            onClick={() =>
              setSortLowHigh((prev) =>
                prev === 'featured' ? 'price-asc' : prev === 'price-asc' ? 'rating' : 'featured',
              )
            }
          >
            <SlidersHorizontal size={13} />
            <span>
              {sortLowHigh === 'price-asc'
                ? 'Price: Low'
                : sortLowHigh === 'rating'
                  ? 'Top Rated'
                  : 'Filter'}
            </span>
            <ChevronDown size={13} />
          </button>

          <button
            type="button"
            className={`mwire-chip ${minRatingFour ? 'is-active' : ''}`}
            onClick={() => setMinRatingFour((v) => !v)}
          >
            <span>Ratings 4.0+</span>
          </button>

          <button
            type="button"
            className={`mwire-chip ${selectedChip === 'All' ? 'is-active' : ''}`}
            onClick={() => setSelectedChip('All')}
          >
            <span>All Tools</span>
          </button>

          {categories.map((cat) => (
            <button
              key={`chip-${cat.name}`}
              type="button"
              className={`mwire-chip ${selectedChip === cat.name ? 'is-active' : ''}`}
              onClick={() =>
                setSelectedChip((curr) => (curr === cat.name ? 'All' : cat.name))
              }
            >
              <span>{localizeCat(cat.name)}</span>
              <ChevronDown size={12} />
            </button>
          ))}
        </div>

        <div className="mwire-grid-2col">
          {justForYouItems.map((prod, idx) => {
            const loc = localizeProduct(prod)
            const isFav = favorites.includes(prod.id)
            const tag = getVisibleCardTag(prod)
            const tagClass =
              prod.stock <= 0 ? 'is-oos' : idx % 2 === 0 ? 'is-brand' : 'is-dark'
            return (
              <Fragment key={`m-jfy-${prod.id}`}>
                <article className="mwire-grid-card">
                  <div className="mwire-card-media mwire-card-media-lg" onClick={() => onOpenProduct(prod)}>
                    {tag && <span className={`mwire-dark-tag ${tagClass}`}>{tag}</span>}
                    <button
                      type="button"
                      className={`mwire-heart-btn ${isFav ? 'is-active' : ''}`}
                      aria-label={isFav ? 'Remove from saved' : 'Save product'}
                      onClick={(e) => {
                        e.stopPropagation()
                        onToggleFavorite(prod)
                      }}
                    >
                      <Heart size={16} strokeWidth={2.1} fill={isFav ? '#e1444b' : 'none'} />
                    </button>
                    <img src={photo(prod.image, 420)} alt={loc.localizedName} loading="lazy" />
                  </div>

                  <div className="mwire-rating-line">
                    <Star size={11} fill="#f0b526" stroke="#f0b526" />
                    <span>
                      {prod.rating.toFixed(1)}({prod.reviews})
                    </span>
                  </div>

                  <button
                    type="button"
                    className="mwire-card-title"
                    onClick={() => onOpenProduct(prod)}
                  >
                    {loc.localizedName}
                  </button>

                  <div className="mwire-grid-foot">
                    <div className="mwire-price-row">
                      <strong>{formatMoney(prod.price)}</strong>
                      {prod.oldPrice && <del>{formatMoney(prod.oldPrice)}</del>}
                    </div>
                    <button
                      type="button"
                      className="mwire-quick-add"
                      aria-label={`Add ${loc.localizedName} to cart`}
                      disabled={prod.stock <= 0}
                      onClick={() => onAddToCart(prod)}
                    >
                      <CartAddIcon />
                    </button>
                  </div>
                </article>

                {idx === 5 && (
                  <button
                    type="button"
                    className="mwire-jfy-mid-card"
                    onClick={onSeeAllCategories}
                  >
                    <svg className="mwire-ad-decor" viewBox="0 0 360 108" preserveAspectRatio="none" aria-hidden="true">
                      <defs>
                        <pattern id="jfy-mid-grid" width="18" height="18" patternUnits="userSpaceOnUse">
                          <path d="M 18 0 L 0 0 0 18" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.14" />
                        </pattern>
                      </defs>
                      <rect width="360" height="108" fill="url(#jfy-mid-grid)" />
                      <circle cx="30" cy="18" r="46" fill="currentColor" opacity="0.07" />
                    </svg>
                    <div className="mwire-jfy-mid-copy">
                      <span className="mwire-jfy-mid-pill">FACTORY DIRECT · OEM</span>
                      <strong>20ft &amp; 40ft Container Orders</strong>
                      <small>48-pc export cartons · Custom heat-treated steel</small>
                      <span className="mwire-jfy-mid-cta">
                        Explore Full Lineup
                        <ArrowRight size={11} strokeWidth={2.7} aria-hidden="true" />
                      </span>
                    </div>
                    <div className="mwire-jfy-mid-visual" aria-hidden="true">
                      <span className="mwire-ad-spotlight" />
                      <img src="/__uploads/real-hero-shovel-cutout.png" alt="" loading="lazy" />
                    </div>
                  </button>
                )}
              </Fragment>
            )
          })}
        </div>
      </section>
    </div>
  )
}

type MobileExploreViewProps = {
  products: Product[]
  categories: CategoryItem[]
  initialCategory?: string
  search: string
  favorites: number[]
  localizeProduct: (p: Product) => LocalizedProduct
  localizeCat: (name: string) => string
  formatMoney: (usd: number) => string
  onBackHome: () => void
  onSearchChange: (val: string) => void
  onSelectCategoryRoute: (catName: string) => void
  onOpenProduct: (p: Product) => void
  onAddToCart: (p: Product) => void
  onToggleFavorite: (p: Product) => void
}

export function MobileExploreView({
  products,
  categories,
  initialCategory = 'All',
  search,
  favorites,
  localizeProduct,
  localizeCat,
  formatMoney,
  onBackHome,
  onSearchChange,
  onSelectCategoryRoute,
  onOpenProduct,
  onAddToCart,
  onToggleFavorite,
}: MobileExploreViewProps) {
  const [selectedCat, setSelectedCat] = useState(initialCategory)
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [minRatingFour, setMinRatingFour] = useState(false)

  useEffect(() => {
    setSelectedCat(initialCategory)
  }, [initialCategory])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = products.filter((p) => {
      if (selectedCat !== 'All' && p.category.toLowerCase() !== selectedCat.toLowerCase()) {
        return false
      }
      if (inStockOnly && p.stock <= 0) return false
      if (minRatingFour && p.rating < 4.0) return false
      if (
        q &&
        !`${p.name} ${p.sku} ${p.category} ${p.fit}`.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
    const copy = [...base]
    if (sortBy === 'price-asc') copy.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') copy.sort((a, b) => b.price - a.price)
    else if (sortBy === 'rating') copy.sort((a, b) => b.rating - a.rating)
    return copy
  }, [inStockOnly, minRatingFour, products, search, selectedCat, sortBy])

  return (
    <div className="mwire-explore page-width">
      <div className="mwire-explore-bar">
        <button type="button" className="ecom-back-link" onClick={onBackHome}>
          <ArrowLeft size={16} /> Home
        </button>
        <strong>{selectedCat === 'All' ? 'Explore All Tools' : localizeCat(selectedCat)}</strong>
        <span className="mwire-explore-count">{filtered.length} SKUs</span>
      </div>

      <div className="mwire-chip-row mwire-explore-chips">
        <label className="mwire-select-chip">
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="featured">Sort By: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Rating: 4.5+</option>
          </select>
          <ChevronDown size={13} />
        </label>

        <label className="mwire-select-chip">
          <select
            aria-label="Filter category"
            value={selectedCat}
            onChange={(e) => {
              const val = e.target.value
              setSelectedCat(val)
              if (val === 'All') onSelectCategoryRoute('All parts')
              else onSelectCategoryRoute(val)
            }}
          >
            <option value="All">Category: All</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {localizeCat(c.name)}
              </option>
            ))}
          </select>
          <ChevronDown size={13} />
        </label>

        <button
          type="button"
          className={`mwire-chip ${inStockOnly ? 'is-active' : ''}`}
          onClick={() => setInStockOnly((v) => !v)}
        >
          In Stock
        </button>

        <button
          type="button"
          className={`mwire-chip ${minRatingFour ? 'is-active' : ''}`}
          onClick={() => setMinRatingFour((v) => !v)}
        >
          Ratings 4.0+
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="mwire-empty-explore">
          <Package size={36} strokeWidth={1.5} />
          <h3>No matching tools found</h3>
          <p>Try another category or clear your search filter.</p>
          <button
            type="button"
            className="mwire-offer-btn mwire-reset-btn"
            onClick={() => {
              setSelectedCat('All')
              setInStockOnly(false)
              setMinRatingFour(false)
              onSearchChange('')
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mwire-grid-2col">
          {filtered.map((prod, idx) => {
            const loc = localizeProduct(prod)
            const isFav = favorites.includes(prod.id)
            const tag = getVisibleCardTag(prod)
            const tagClass =
              prod.stock <= 0 ? 'is-oos' : idx % 2 === 0 ? 'is-brand' : 'is-dark'
            return (
              <article key={`m-exp-${prod.id}`} className="mwire-grid-card">
                <div className="mwire-card-media mwire-card-media-lg" onClick={() => onOpenProduct(prod)}>
                  {tag && <span className={`mwire-dark-tag ${tagClass}`}>{tag}</span>}
                  <button
                    type="button"
                    className={`mwire-heart-btn ${isFav ? 'is-active' : ''}`}
                    aria-label="Save item"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleFavorite(prod)
                    }}
                  >
                    <Heart size={16} strokeWidth={2.1} fill={isFav ? '#e1444b' : 'none'} />
                  </button>
                  <img src={photo(prod.image, 420)} alt={loc.localizedName} loading="lazy" />
                </div>

                <div className="mwire-rating-line">
                  <Star size={11} fill="#f0b526" stroke="#f0b526" />
                  <span>
                    {prod.rating.toFixed(1)}({prod.reviews})
                  </span>
                </div>

                <button
                  type="button"
                  className="mwire-card-title"
                  onClick={() => onOpenProduct(prod)}
                >
                  {loc.localizedName}
                </button>

                <div className="mwire-grid-foot">
                  <div className="mwire-price-row">
                    <strong>{formatMoney(prod.price)}</strong>
                    {prod.oldPrice && <del>{formatMoney(prod.oldPrice)}</del>}
                  </div>
                  <button
                    type="button"
                    className="mwire-quick-add"
                    aria-label={`Add ${loc.localizedName} to cart`}
                    disabled={prod.stock <= 0}
                    onClick={() => onAddToCart(prod)}
                  >
                    <CartAddIcon />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

type ProfileHubPageProps = {
  userName: string | null
  email: string
  region: RegionPreset
  currency: CurrencyCode
  languageName: string
  ordersCount: number
  favoritesCount: number
  cartCount: number
  onBackHome: () => void
  onOpenAuth: () => void
  onSignOut: () => void
  onOpenOrders: () => void
  onOpenWishlist: () => void
  onOpenCart: () => void
  onOpenLocale: () => void
  onOpenHelp: () => void
  onOpenContact: () => void
}

export function ProfileHubPage({
  userName,
  email,
  region,
  currency,
  languageName,
  ordersCount,
  favoritesCount,
  cartCount,
  onBackHome,
  onOpenAuth,
  onSignOut,
  onOpenOrders,
  onOpenWishlist,
  onOpenCart,
  onOpenLocale,
  onOpenHelp,
  onOpenContact,
}: ProfileHubPageProps) {
  return (
    <div className="ecom-page mwire-profile-page page-width">
      <div className="mwire-checkout-head">
        <button type="button" className="ecom-back-link mwire-back-btn" onClick={onBackHome} aria-label="Back Home">
          <ArrowLeft size={18} />
        </button>
        <h1>My Account</h1>
        <span className="mwire-head-spacer" aria-hidden="true" />
      </div>

      <section className="mwire-profile-hero">
        <div className="mwire-profile-avatar">
          <User size={24} />
        </div>
        <div className="mwire-profile-meta">
          <strong>{userName || 'Guest Buyer'}</strong>
          <small>{userName ? email || 'Verified Trade Account' : 'Sign in for FCL pricing & express checkout'}</small>
        </div>
        {userName ? (
          <button type="button" className="mwire-profile-auth-btn is-out" onClick={onSignOut}>
            <LogOut size={15} /> Sign Out
          </button>
        ) : (
          <button type="button" className="mwire-profile-auth-btn" onClick={onOpenAuth}>
            Sign In
          </button>
        )}
      </section>

      <div className="mwire-profile-menu">
        <button type="button" className="mwire-profile-row" onClick={onOpenOrders}>
          <span className="mwire-prow-ico"><Package size={18} /></span>
          <div className="mwire-prow-copy">
            <b>My Orders</b>
            <small>{ordersCount} recorded orders &amp; FCL shipments</small>
          </div>
          <ChevronRight size={16} />
        </button>

        <button type="button" className="mwire-profile-row" onClick={onOpenWishlist}>
          <span className="mwire-prow-ico"><Heart size={18} /></span>
          <div className="mwire-prow-copy">
            <b>Saved Wishlist</b>
            <small>{favoritesCount} saved forged tools</small>
          </div>
          <ChevronRight size={16} />
        </button>

        <button type="button" className="mwire-profile-row" onClick={onOpenCart}>
          <span className="mwire-prow-ico"><ShoppingCart size={18} /></span>
          <div className="mwire-prow-copy">
            <b>Shopping Cart</b>
            <small>{cartCount} items ready for checkout</small>
          </div>
          <ChevronRight size={16} />
        </button>

        <button type="button" className="mwire-profile-row" onClick={onOpenLocale}>
          <span className="mwire-prow-ico"><Globe size={18} /></span>
          <div className="mwire-prow-copy">
            <b>Region, Currency &amp; Language</b>
            <small>{region.flag} {region.countryName} · {currency} · {languageName}</small>
          </div>
          <ChevronRight size={16} />
        </button>

        <button type="button" className="mwire-profile-row" onClick={onOpenHelp}>
          <span className="mwire-prow-ico"><HelpCircle size={18} /></span>
          <div className="mwire-prow-copy">
            <b>Help Center &amp; Export FAQ</b>
            <small>Shipping, steel grades &amp; MOQ answers</small>
          </div>
          <ChevronRight size={16} />
        </button>

        <button type="button" className="mwire-profile-row" onClick={onOpenContact}>
          <span className="mwire-prow-ico"><MessageSquare size={18} /></span>
          <div className="mwire-prow-copy">
            <b>Contact Factory Desk</b>
            <small>Request private OEM quote or sample</small>
          </div>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}

type MobileBottomNavProps = {
  routeHash: string
  favoritesCount: number
  cartCount: number
  hidden?: boolean
  onNavigate: (hash: string) => void
  onOpenAccount: () => void
}

type NavTabIconProps = {
  active: boolean
  tab: 'home' | 'explore' | 'saved' | 'cart' | 'profile'
}

function NavTabIcon({ active, tab }: NavTabIconProps) {
  if (tab === 'home') {
    return (
      <svg className="mbn-svg-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {active ? (
          <path
            d="M3.5 10.6a2 2 0 0 1 .72-1.54l6.5-5.3a2 2 0 0 1 2.56 0l6.5 5.3a2 2 0 0 1 .72 1.54V19a2 2 0 0 1-2 2h-3.75a.75.75 0 0 1-.75-.75v-4.75a2 2 0 0 0-4 0v4.75a.75.75 0 0 1-.75.75H5.5a2 2 0 0 1-2-2v-8.4Z"
            fill="#0f172a"
          />
        ) : (
          <path
            d="M3.75 10.3a1.75 1.75 0 0 1 .64-1.35l6.5-5.25a1.75 1.75 0 0 1 2.22 0l6.5 5.25a1.75 1.75 0 0 1 .64 1.35V19a1.75 1.75 0 0 1-1.75 1.75h-4v-5a2.5 2.5 0 0 0-5 0v5h-4A1.75 1.75 0 0 1 3.75 19v-8.7Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        )}
      </svg>
    )
  }

  if (tab === 'explore') {
    return (
      <svg className="mbn-svg-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {active ? (
          <g fill="#0f172a">
            <rect x="3.5" y="3.5" width="7.25" height="7.25" rx="2" />
            <rect x="13.25" y="3.5" width="7.25" height="7.25" rx="2" />
            <rect x="3.5" y="13.25" width="7.25" height="7.25" rx="2" />
            <rect x="13.25" y="13.25" width="7.25" height="7.25" rx="2" />
          </g>
        ) : (
          <g stroke="currentColor" strokeWidth="1.8">
            <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
            <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
            <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
            <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
          </g>
        )}
      </svg>
    )
  }

  if (tab === 'saved') {
    return (
      <svg className="mbn-svg-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 20.25s-7.75-4.85-7.75-10.35A4.4 4.4 0 0 1 8.65 5.5c1.45 0 2.68.7 3.35 1.8.67-1.1 1.9-1.8 3.35-1.8a4.4 4.4 0 0 1 4.4 4.4c0 5.5-7.75 10.35-7.75 10.35Z"
          fill={active ? '#0f172a' : 'none'}
          stroke={active ? '#0f172a' : 'currentColor'}
          strokeWidth="1.85"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (tab === 'cart') {
    return (
      <svg className="mbn-svg-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {active ? (
          <>
            <path
              d="M2.5 4.25a.9.9 0 0 1 .9-.9h1.85a1.5 1.5 0 0 1 1.46 1.15L7.1 6h12.6a1.1 1.1 0 0 1 1.07 1.36l-1.58 6.45a2.1 2.1 0 0 1-2.04 1.6H8.35a2.1 2.1 0 0 1-2.05-1.63L4.95 7.4 4.58 5.15H3.4a.9.9 0 0 1-.9-.9Z"
              fill="#0f172a"
            />
            <circle cx="9.25" cy="19.25" r="1.75" fill="#0f172a" />
            <circle cx="17.25" cy="19.25" r="1.75" fill="#0f172a" />
          </>
        ) : (
          <>
            <path
              d="M3 4.25h1.8l2.2 9.4a1.5 1.5 0 0 0 1.46 1.16h8.7a1.5 1.5 0 0 0 1.46-1.15l1.38-5.9H6.1"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="9.25" cy="19.25" r="1.45" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="17" cy="19.25" r="1.45" stroke="currentColor" strokeWidth="1.8" />
          </>
        )}
      </svg>
    )
  }

  return (
    <svg className="mbn-svg-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {active ? (
        <>
          <circle cx="12" cy="8.25" r="4" fill="#0f172a" />
          <path d="M4.5 19.75c0-3.3 3.36-5.75 7.5-5.75s7.5 2.45 7.5 5.75v.5a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5v-.5Z" fill="#0f172a" />
        </>
      ) : (
        <>
          <circle cx="12" cy="8.25" r="3.6" stroke="currentColor" strokeWidth="1.8" />
          <path d="M5 19.75c0-3 3.13-5.25 7-5.25s7 2.25 7 5.25" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

export function MobileBottomNav({
  routeHash,
  favoritesCount,
  cartCount,
  hidden = false,
  onNavigate,
  onOpenAccount,
}: MobileBottomNavProps) {
  const isHome = routeHash === '#/' || routeHash === ''
  const isExplore = routeHash === '#/explore' || routeHash.startsWith('#/category/') || routeHash.startsWith('#/product/')
  const isSaved = routeHash === '#/wishlist'
  const isCart = routeHash === '#/cart' || routeHash === '#/checkout'
  const isProfile =
    routeHash === '#/profile' ||
    routeHash === '#/orders' ||
    routeHash === '#/contact' ||
    routeHash === '#/help'

  return (
    <nav
      className={`mobile-bottom-nav ${hidden ? 'is-hidden' : ''}`}
      aria-label="Mobile navigation"
    >
      <button
        type="button"
        className={`mbn-item ${isHome ? 'is-active' : ''}`}
        onClick={() => onNavigate('#/')}
      >
        <NavTabIcon active={isHome} tab="home" />
        <span>Home</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${isExplore ? 'is-active' : ''}`}
        onClick={() => onNavigate('#/explore')}
      >
        <NavTabIcon active={isExplore} tab="explore" />
        <span>Explore</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${isSaved ? 'is-active' : ''}`}
        onClick={() => onNavigate('#/wishlist')}
      >
        <span className="mbn-ico-wrap">
          <NavTabIcon active={isSaved} tab="saved" />
          {favoritesCount > 0 && <i>{favoritesCount}</i>}
        </span>
        <span>Saved</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${isCart ? 'is-active' : ''}`}
        onClick={() => onNavigate('#/cart')}
      >
        <span className="mbn-ico-wrap">
          <NavTabIcon active={isCart} tab="cart" />
          {cartCount > 0 && <i>{cartCount}</i>}
        </span>
        <span>Cart</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${isProfile ? 'is-active' : ''}`}
        onClick={onOpenAccount}
      >
        <NavTabIcon active={isProfile} tab="profile" />
        <span>Profile</span>
      </button>
    </nav>
  )
}

type MobileLocaleModalProps = {
  open: boolean
  currency: CurrencyCode
  language: LanguageCode
  currencies: Array<{ code: CurrencyCode; label: string; symbol: string }>
  languages: Array<{ code: LanguageCode; name: string; nativeName: string }>
  onClose: () => void
  onSelectCurrency: (code: CurrencyCode) => void
  onSelectLanguage: (code: LanguageCode) => void
  onOpenContact: () => void
  onOpenHelp: () => void
  onOpenOrders: () => void
}

export function MobileLocaleModal({
  open,
  currency,
  language,
  currencies,
  languages,
  onClose,
  onSelectCurrency,
  onSelectLanguage,
}: MobileLocaleModalProps) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(false)
  const [openMenu, setOpenMenu] = useState<'currency' | 'language' | null>(null)

  useEffect(() => {
    if (open) {
      setMounted(true)
      setOpenMenu(null)
      const raf = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true))
      })
      return () => window.cancelAnimationFrame(raf)
    }
    setVisible(false)
    setOpenMenu(null)
    const timer = window.setTimeout(() => setMounted(false), 480)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!mounted) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [mounted, onClose])

  if (!mounted) return null

  const activeCurrency = currencies.find((c) => c.code === currency)
  const activeLanguage = languages.find((l) => l.code === language)

  return (
    <div
      className={`mwire-locale-backdrop ${visible ? 'is-open' : ''}`}
      onMouseDown={(e) => {
        if (e.currentTarget === e.target) onClose()
      }}
    >
      <div
        className={`mwire-locale-sheet ${visible ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Region, Currency & Language"
      >
        <div className="mwire-locale-handle" aria-hidden="true" />
        <div className="mwire-locale-top">
          <div className="mwire-locale-title">
            <Globe size={18} />
            <h3>Region, Currency &amp; Language</h3>
          </div>
          <button
            type="button"
            className="mwire-locale-close"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </div>

        <div className="mwire-sheet-fields">
          <div className="mwire-dd-group">
            <span className="mwire-dd-label">Currency</span>
            <button
              type="button"
              className={`mwire-custom-dd-btn ${openMenu === 'currency' ? 'is-open' : ''}`}
              aria-expanded={openMenu === 'currency'}
              onClick={() => setOpenMenu((m) => (m === 'currency' ? null : 'currency'))}
            >
              <span>
                {activeCurrency
                  ? `${activeCurrency.code} — ${activeCurrency.label} (${activeCurrency.symbol})`
                  : currency}
              </span>
              <ChevronDown size={16} className="mwire-dd-chevron" />
            </button>
            {openMenu === 'currency' && (
              <div className="mwire-custom-dd-menu" role="listbox" aria-label="Select currency">
                {currencies.map((c) => {
                  const selected = c.code === currency
                  return (
                    <button
                      key={c.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className={`mwire-custom-dd-opt ${selected ? 'is-selected' : ''}`}
                      onClick={() => {
                        onSelectCurrency(c.code)
                        setOpenMenu(null)
                      }}
                    >
                      <span>
                        {c.code} — {c.label} ({c.symbol})
                      </span>
                      {selected && <Check size={15} />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="mwire-dd-group">
            <span className="mwire-dd-label">Language</span>
            <button
              type="button"
              className={`mwire-custom-dd-btn ${openMenu === 'language' ? 'is-open' : ''}`}
              aria-expanded={openMenu === 'language'}
              onClick={() => setOpenMenu((m) => (m === 'language' ? null : 'language'))}
            >
              <span>
                {activeLanguage
                  ? `${activeLanguage.nativeName} (${activeLanguage.name})`
                  : language}
              </span>
              <ChevronDown size={16} className="mwire-dd-chevron" />
            </button>
            {openMenu === 'language' && (
              <div className="mwire-custom-dd-menu" role="listbox" aria-label="Select language">
                {languages.map((l) => {
                  const selected = l.code === language
                  return (
                    <button
                      key={l.code}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className={`mwire-custom-dd-opt ${selected ? 'is-selected' : ''}`}
                      onClick={() => {
                        onSelectLanguage(l.code)
                        setOpenMenu(null)
                      }}
                    >
                      <span>
                        {l.nativeName} ({l.name})
                      </span>
                      {selected && <Check size={15} />}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
