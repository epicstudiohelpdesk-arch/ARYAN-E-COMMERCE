import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Globe,
  Headphones,
  Heart,
  HelpCircle,
  Home,
  LayoutGrid,
  LogOut,
  MapPin,
  MessageSquare,
  Mic,
  Package,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Star,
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

type MobileHeaderProps = {
  region: RegionPreset
  currency: CurrencyCode
  search: string
  cartCount: number
  brandMain: string
  brandHighlight: string
  onSearchChange: (val: string) => void
  onSearchSubmit: () => void
  onOpenLocalePicker: () => void
  onOpenFilter: () => void
  onOpenCart: () => void
}

export function MobileAppHeader({
  region,
  currency,
  search,
  cartCount,
  brandMain,
  brandHighlight,
  onSearchChange,
  onSearchSubmit,
  onOpenLocalePicker,
  onOpenFilter,
  onOpenCart,
}: MobileHeaderProps) {
  return (
    <header className="mwire-header mobile-only-chrome">
      <div className="mwire-brand-strip">
        <span className="mwire-brand-badge">
          {region.flag} <strong>{brandMain || 'JUNQIAO'}</strong>{' '}
          <em>{brandHighlight || 'TOOLS'}</em>
        </span>
        <span className="mwire-strip-note">20ft / 40ft Factory Direct</span>
      </div>

      <div className="mwire-top-row">
        <button
          type="button"
          className="mwire-location-btn"
          onClick={onOpenLocalePicker}
          aria-label="Change location, currency, or language"
        >
          <span className="mwire-loc-label">Current Location</span>
          <span className="mwire-loc-value">
            <MapPin size={13} className="mwire-loc-pin" />
            <b>{region.countryName}</b>
            <small>· {currency}</small>
            <ChevronDown size={14} />
          </span>
        </button>

        <button
          type="button"
          className="mwire-bag-btn"
          onClick={onOpenCart}
          aria-label={`Shopping bag with ${cartCount} items`}
        >
          <ShoppingBag size={20} strokeWidth={2} />
          {cartCount > 0 && <span className="mwire-bag-badge">{cartCount}</span>}
        </button>
      </div>

      <form
        className="mwire-search-row"
        onSubmit={(e) => {
          e.preventDefault()
          onSearchSubmit()
        }}
      >
        <div className="mwire-search-pill">
          <Search size={17} className="mwire-search-ico" />
          <input
            type="search"
            aria-label="Search Products"
            placeholder="Search tools, SKUs, categories..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {search ? (
            <button
              type="button"
              className="mwire-search-aux"
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
            >
              <X size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="mwire-search-aux"
              aria-label="Search catalog"
              onClick={onSearchSubmit}
            >
              <Mic size={16} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="mwire-filter-circle"
          onClick={onOpenFilter}
          aria-label="Explore and filter products"
        >
          <SlidersHorizontal size={17} />
        </button>
      </form>
    </header>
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

  const exclusiveOffers = useMemo(() => {
    const heroImg = siteContent.hero?.image || '/__uploads/real-hero-shovel-cutout.png'
    return [
      {
        tone: 'is-hero-blue',
        kicker: siteContent.hero?.eyebrow || 'TANGSHAN JUNQIAO EXPORT',
        title: siteContent.hero?.title ? 'FORGED STEEL TOOLS' : 'UP TO 20% OFF',
        subtitle: 'KING TOMBOW · Rhyme Elephant · Direct FCL',
        cta: siteContent.hero?.ctaLabel || 'Shop Now',
        image: heroImg,
        onAction: () => onSelectCategory(categories[0]?.name || 'Shovel Heads'),
      },
      {
        tone: 'is-promo-yellow',
        kicker: 'ORDER OVER $500 · WHOLESALE',
        title: '20FT / 40FT FCL',
        subtitle: 'Consolidated factory carton rates worldwide',
        cta: 'Explore Lineup',
        image: '/__uploads/real-JQ-S501SD.png',
        onAction: () => onSeeAllCategories(),
      },
      {
        tone: 'is-promo-cobalt',
        kicker: '65MN TEMPERED BLADES',
        title: 'SEASONAL DEALS',
        subtitle: 'Machetes, Pickaxes & Forged Eye Hoes',
        cta: 'View Machetes',
        image: '/__uploads/real-JQ-M204.png',
        onAction: () => onSelectCategory('Machete'),
      },
    ]
  }, [categories, onSeeAllCategories, onSelectCategory, siteContent.hero])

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
      {/* 1. Product Categories (Desktop tint accents inside circular tiles) */}
      <section className="mwire-section">
        <div className="mwire-sec-head">
          <h2>Product Categories</h2>
          <button type="button" className="mwire-see-all" onClick={onSeeAllCategories}>
            See All
          </button>
        </div>

        <div className="mwire-cat-strip">
          {categories.map((cat) => {
            const IconComp = CATEGORY_ICONS[cat.iconKey] || Package
            return (
              <button
                key={cat.id || cat.name}
                type="button"
                className="mwire-cat-circle-item"
                onClick={() => onSelectCategory(cat.name)}
              >
                <span className={`mwire-cat-circle icon-${cat.color || 'blue'}`}>
                  <IconComp size={22} strokeWidth={1.9} />
                </span>
                <span className="mwire-cat-name">{localizeCat(cat.name)}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 2. Exclusive Offers (Desktop Cobalt Blue, Yellow & Royal Blue Cards) */}
      <section className="mwire-section">
        <div className="mwire-sec-head">
          <h2>Exclusive Offers</h2>
        </div>

        <div className="mwire-offers-strip">
          {exclusiveOffers.map((offer) => (
            <button
              key={offer.title}
              type="button"
              className={`mwire-offer-card ${offer.tone}`}
              onClick={offer.onAction}
            >
              <div className="mwire-offer-copy">
                <span className="mwire-offer-kicker">{offer.kicker}</span>
                <strong>{offer.title}</strong>
                <p>{offer.subtitle}</p>
                <span className="mwire-offer-btn">{offer.cta}</span>
              </div>
              <div className="mwire-offer-media">
                <img src={photo(offer.image, 420)} alt={offer.title} loading="lazy" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Trending Now (3-card snap strip with desktop rating gold & blue price) */}
      <section className="mwire-section">
        <div className="mwire-sec-head">
          <h2>Trending Now</h2>
          <button type="button" className="mwire-see-all" onClick={onSeeAllCategories}>
            See All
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
                    <Heart size={13} fill={isFav ? '#e1444b' : 'none'} />
                  </button>
                  <img src={photo(prod.image, 360)} alt={loc.localizedName} loading="lazy" />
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

      {/* 4. Just For You (Filter Chips + 2-Column Grid) */}
      <section className="mwire-section">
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
            const tag =
              prod.stock <= 0
                ? 'Out of Stock'
                : prod.badge || (idx % 2 === 0 ? 'Featured' : 'Free Delivery')
            const tagClass =
              prod.stock <= 0 ? 'is-oos' : idx % 2 === 0 ? 'is-brand' : 'is-dark'
            return (
              <article key={`m-jfy-${prod.id}`} className="mwire-grid-card">
                <div className="mwire-card-media mwire-card-media-lg" onClick={() => onOpenProduct(prod)}>
                  <span className={`mwire-dark-tag ${tagClass}`}>{tag}</span>
                  <button
                    type="button"
                    className={`mwire-heart-btn ${isFav ? 'is-active' : ''}`}
                    aria-label={isFav ? 'Remove from saved' : 'Save product'}
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleFavorite(prod)
                    }}
                  >
                    <Heart size={14} fill={isFav ? '#e1444b' : 'none'} />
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
                    <Plus size={15} />
                  </button>
                </div>
              </article>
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
            const tag =
              prod.stock <= 0
                ? 'Out of Stock'
                : prod.badge || (idx % 2 === 0 ? 'Featured' : 'Free Delivery')
            const tagClass =
              prod.stock <= 0 ? 'is-oos' : idx % 2 === 0 ? 'is-brand' : 'is-dark'
            return (
              <article key={`m-exp-${prod.id}`} className="mwire-grid-card">
                <div className="mwire-card-media mwire-card-media-lg" onClick={() => onOpenProduct(prod)}>
                  <span className={`mwire-dark-tag ${tagClass}`}>{tag}</span>
                  <button
                    type="button"
                    className={`mwire-heart-btn ${isFav ? 'is-active' : ''}`}
                    aria-label="Save item"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleFavorite(prod)
                    }}
                  >
                    <Heart size={14} fill={isFav ? '#e1444b' : 'none'} />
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
                    <Plus size={15} />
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
  onNavigate: (hash: string) => void
  onOpenAccount: () => void
}

export function MobileBottomNav({
  routeHash,
  favoritesCount,
  cartCount,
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
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button
        type="button"
        className={`mbn-item ${isHome ? 'is-active' : ''}`}
        onClick={() => onNavigate('#/')}
      >
        <Home size={20} strokeWidth={isHome ? 2.4 : 1.85} />
        <span>Home</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${isExplore ? 'is-active' : ''}`}
        onClick={() => onNavigate('#/explore')}
      >
        <LayoutGrid size={20} strokeWidth={isExplore ? 2.4 : 1.85} />
        <span>Explore</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${isSaved ? 'is-active' : ''}`}
        onClick={() => onNavigate('#/wishlist')}
      >
        <span className="mbn-ico-wrap">
          <Heart size={20} strokeWidth={isSaved ? 2.4 : 1.85} />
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
          <ShoppingCart size={20} strokeWidth={isCart ? 2.4 : 1.85} />
          {cartCount > 0 && <i>{cartCount}</i>}
        </span>
        <span>Cart</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${isProfile ? 'is-active' : ''}`}
        onClick={onOpenAccount}
      >
        <User size={20} strokeWidth={isProfile ? 2.4 : 1.85} />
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
  onOpenContact,
  onOpenHelp,
  onOpenOrders,
}: MobileLocaleModalProps) {
  if (!open) return null
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.currentTarget === e.target) onClose()
      }}
    >
      <div className="modal-card mwire-locale-sheet" role="dialog" aria-modal="true" aria-label="Region & Language">
        <button type="button" className="close-drawer modal-close" aria-label="Close" onClick={onClose}>
          <X size={18} />
        </button>
        <div className="mwire-sheet-head">
          <Globe size={18} />
          <h3>Region, Currency &amp; Language</h3>
        </div>

        <div className="mwire-sheet-fields">
          <label>
            Currency
            <select
              value={currency}
              onChange={(e) => onSelectCurrency(e.target.value as CurrencyCode)}
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.label} ({c.symbol})
                </option>
              ))}
            </select>
          </label>

          <label>
            Language
            <select
              value={language}
              onChange={(e) => onSelectLanguage(e.target.value as LanguageCode)}
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mwire-sheet-links">
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenOrders()
            }}
          >
            <span><Package size={15} /> Track My Orders</span>
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenHelp()
            }}
          >
            <span><HelpCircle size={15} /> Help Center &amp; Trade FAQ</span>
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            onClick={() => {
              onClose()
              onOpenContact()
            }}
          >
            <span><Headphones size={15} /> Contact Export Desk</span>
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
