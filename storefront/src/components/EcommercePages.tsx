import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  BadgePercent,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Headphones,
  Heart,
  HelpCircle,
  Landmark,
  Mail,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react'
import { photo, type CategoryItem, type Product, type Transaction } from '../data'
import type { DeliveryAddress } from './MobileAddressFlow'

export type CartItemEntry = {
  product: Product
  qty: number
}

type CartPageProps = {
  items: CartItemEntry[]
  subtotal: number
  freeShipThreshold: number
  formatMoney: (usd: number) => string
  onUpdateQty: (productId: number, delta: number) => void
  onRemove: (productId: number) => void
  onOpenProduct: (product: Product) => void
  onContinueShopping: () => void
  onProceedCheckout: () => void
  onOpenProfile?: () => void
}

const PROMO_STORAGE_KEY = 'guptaforge_cart_promo_v1'

export function CartPage({
  items,
  subtotal,
  onUpdateQty,
  onOpenProduct,
  onContinueShopping,
  onProceedCheckout,
  formatMoney,
}: CartPageProps) {
  const [promoOpen, setPromoOpen] = useState(false)
  const [promoInput, setPromoInput] = useState(() => {
    try {
      return window.localStorage.getItem(PROMO_STORAGE_KEY) || ''
    } catch {
      return ''
    }
  })
  const [appliedPromo, setAppliedPromo] = useState(() => {
    try {
      return window.localStorage.getItem(PROMO_STORAGE_KEY) || ''
    } catch {
      return ''
    }
  })

  const discount = appliedPromo ? Number((subtotal * 0.1).toFixed(2)) : 0
  const total = Math.max(0, subtotal - discount)

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = promoInput.trim().toUpperCase()
    if (!clean) return
    setAppliedPromo(clean)
    setPromoOpen(false)
    try {
      window.localStorage.setItem(PROMO_STORAGE_KEY, clean)
    } catch {
      // ignore storage failure
    }
  }

  const handleClearPromo = () => {
    setAppliedPromo('')
    setPromoInput('')
    try {
      window.localStorage.removeItem(PROMO_STORAGE_KEY)
    } catch {
      // ignore storage failure
    }
  }

  return (
    <div className="min-flow-wrap">
      <div className="min-flow-page">
        <div className="min-cart-head-bar">
          <button
            type="button"
            className="min-back-arrow-btn"
            onClick={onContinueShopping}
            aria-label="Back to Storefront"
          >
            <ArrowLeft size={22} strokeWidth={2.3} />
          </button>

          <div className="min-cart-heading">
            <span className="min-h-bold">My</span>
            <span className="min-h-light">Cart List</span>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="min-empty-box">
            <div className="min-empty-ico" aria-hidden="true">
              <ShoppingBag size={30} strokeWidth={1.7} />
            </div>
            <h2>Your cart list is empty</h2>
            <p>Browse our forged agricultural &amp; industrial tools to add items.</p>
            <button type="button" className="min-black-cta" onClick={onContinueShopping}>
              Explore Catalog
            </button>
          </div>
        ) : (
          <>
            <div className="min-cart-list">
              {items.map(({ product, qty }) => (
                <div className="min-cart-row" key={product.id}>
                  <button
                    type="button"
                    className="min-cart-thumb"
                    onClick={() => onOpenProduct(product)}
                    aria-label={`View ${product.name}`}
                  >
                    <img src={photo(product.image, 260)} alt={product.name} />
                  </button>

                  <div className="min-cart-info">
                    <button
                      type="button"
                      className="min-cart-name"
                      onClick={() => onOpenProduct(product)}
                    >
                      {product.name}
                    </button>
                    <span className="min-cart-price">{formatMoney(product.price * qty)}</span>
                  </div>

                  <div className="min-vstepper" aria-label={`Quantity for ${product.name}`}>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} strokeWidth={2.5} />
                    </button>
                    <span className="min-vqty">{qty}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(product.id, -1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {!promoOpen ? (
              <div className="min-discount-pill">
                <span className="min-discount-ico" aria-hidden="true">
                  <BadgePercent size={18} strokeWidth={2} />
                </span>
                {appliedPromo ? (
                  <div className="min-discount-applied">
                    <span>
                      Code <b>{appliedPromo}</b> applied (−10%)
                    </span>
                    <button type="button" onClick={handleClearPromo} aria-label="Remove discount code">
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="min-discount-trigger"
                    onClick={() => setPromoOpen(true)}
                  >
                    Do you have any discount code?
                  </button>
                )}
              </div>
            ) : (
              <form className="min-discount-form" onSubmit={handleApplyPromo}>
                <BadgePercent size={18} strokeWidth={2} className="min-discount-ico" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Enter code (e.g. GUPTA10)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                />
                <button type="submit" className="min-discount-apply">
                  Apply
                </button>
                <button
                  type="button"
                  className="min-discount-cancel"
                  onClick={() => setPromoOpen(false)}
                  aria-label="Cancel promo code"
                >
                  <X size={15} />
                </button>
              </form>
            )}

            <div className="min-cart-totals">
              <div className="min-total-row">
                <span>Subtotal</span>
                <b>{formatMoney(subtotal)}</b>
              </div>
              {discount > 0 && (
                <div className="min-total-row is-discount">
                  <span>Discount ({appliedPromo})</span>
                  <b>−{formatMoney(discount)}</b>
                </div>
              )}
              <div className="min-dashed-sep" />
              <div className="min-total-row is-grand">
                <strong>Total</strong>
                <strong>{formatMoney(total)}</strong>
              </div>
            </div>

            <div className="min-cart-cta-wrap">
              <button type="button" className="min-black-cta" onClick={onProceedCheckout}>
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

type CheckoutPageProps = {
  items: CartItemEntry[]
  subtotal: number
  freeShipThreshold: number
  defaultEmail: string
  defaultName: string
  savedAddresses?: DeliveryAddress[]
  selectedAddressId?: string
  onSelectAddress?: (id: string) => void
  onOpenAddressModal?: () => void
  onOpenProfile?: () => void
  formatMoney: (usd: number) => string
  onUpdateQty?: (productId: number, delta: number) => void
  onBackToCart: () => void
  onPlaceOrder: (payload: {
    customer: string
    email: string
    paymentMethod: string
    total: number
  }) => string
}

export function CheckoutPage({
  items,
  subtotal,
  defaultEmail,
  defaultName,
  savedAddresses,
  selectedAddressId,
  onSelectAddress,
  onOpenAddressModal,
  formatMoney,
  onBackToCart,
  onPlaceOrder,
}: CheckoutPageProps) {
  const [localAddressId, setLocalAddressId] = useState(
    selectedAddressId || savedAddresses?.[0]?.id || 'home',
  )
  const [paymentMethod, setPaymentMethod] = useState<'Mastercard' | 'Cash on Delivery' | 'Wire T/T'>(
    'Mastercard',
  )

  const appliedPromo = useMemo(() => {
    try {
      return window.localStorage.getItem(PROMO_STORAGE_KEY) || ''
    } catch {
      return ''
    }
  }, [])

  const discount = appliedPromo ? Number((subtotal * 0.1).toFixed(2)) : 0
  const total = Math.max(0, subtotal - discount)

  const displayAddresses = useMemo(() => {
    if (savedAddresses && savedAddresses.length > 0) return savedAddresses
    return [
      {
        id: 'home',
        label: 'HOME' as const,
        recipientName: defaultName || 'Aryan Gupta',
        phone: '+91 98300 41290',
        houseNo: '300 Post Street',
        streetArea: 'Industrial Supply Park',
        city: 'Kolkata',
        state: 'West Bengal',
        pincode: '700144',
        country: 'India',
        fullLine: '300 Post Street, Kolkata, India 700144',
        lat: 22.36,
        lng: 88.43,
      },
      {
        id: 'work',
        label: 'WORK' as const,
        recipientName: defaultName || 'GuptaForge Depot',
        phone: '+91 98300 41290',
        houseNo: '3891 Export Warehouse',
        streetArea: 'Port Logistics Zone',
        city: 'Haldia',
        state: 'West Bengal',
        pincode: '721602',
        country: 'India',
        fullLine: '3891 Export Warehouse, Haldia 721602',
        lat: 22.06,
        lng: 88.06,
      },
    ]
  }, [defaultName, savedAddresses])

  const activeAddressId = selectedAddressId || localAddressId
  const activeAddress =
    displayAddresses.find((a) => a.id === activeAddressId) || displayAddresses[0]

  const chooseAddress = (id: string) => {
    setLocalAddressId(id)
    onSelectAddress?.(id)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return
    try {
      window.localStorage.removeItem(PROMO_STORAGE_KEY)
    } catch {
      // ignore storage cleanup
    }
    onPlaceOrder({
      customer: activeAddress?.recipientName || defaultName || 'Guest Buyer',
      email: defaultEmail || 'buyer@guptaforge.com',
      paymentMethod,
      total,
    })
  }

  return (
    <div className="min-flow-wrap">
      <div className="min-flow-page">
        <header className="min-flow-topbar">
          <button
            type="button"
            className="min-back-title"
            onClick={onBackToCart}
            aria-label="Back to cart"
          >
            <ArrowLeft size={20} strokeWidth={2.2} />
            <span>Checkout</span>
          </button>
        </header>

        {items.length === 0 ? (
          <div className="min-empty-box">
            <div className="min-empty-ico" aria-hidden="true">
              <ShoppingCart size={28} strokeWidth={1.7} />
            </div>
            <h2>No items in checkout</h2>
            <p>Add forged hardware tools to your cart first before placing an order.</p>
            <button type="button" className="min-black-cta" onClick={onBackToCart}>
              Back to Cart
            </button>
          </div>
        ) : (
          <form className="min-chk-form" onSubmit={handleSubmit}>
            <section className="min-chk-group">
              <div className="min-chk-group-head">
                <h2>Address</h2>
                {onOpenAddressModal && (
                  <button
                    type="button"
                    className="min-chk-add-addr"
                    onClick={onOpenAddressModal}
                  >
                    + Change / Add
                  </button>
                )}
              </div>

              <div className="min-select-stack">
                {displayAddresses.map((addr) => {
                  const selected = addr.id === activeAddress?.id
                  const title =
                    addr.label === 'HOME'
                      ? 'Home'
                      : addr.label === 'WORK'
                        ? 'Office'
                        : 'Warehouse'
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      className={`min-select-card ${selected ? 'is-selected' : ''}`}
                      onClick={() => chooseAddress(addr.id)}
                    >
                      <div className="min-select-copy">
                        <strong>{title}</strong>
                        <span>
                          {[addr.city, addr.country].filter(Boolean).join(', ')}
                        </span>
                        <span>
                          {[addr.houseNo, addr.streetArea, addr.pincode].filter(Boolean).join(' ')}
                        </span>
                      </div>
                      <span className={`min-check-sq ${selected ? 'is-checked' : ''}`} aria-hidden="true">
                        <Check size={16} strokeWidth={2.8} />
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="min-chk-group">
              <div className="min-chk-group-head">
                <h2>Payment</h2>
              </div>

              <div className="min-select-stack">
                <button
                  type="button"
                  className={`min-select-card ${paymentMethod === 'Mastercard' ? 'is-selected' : ''}`}
                  onClick={() => setPaymentMethod('Mastercard')}
                >
                  <div className="min-select-copy">
                    <strong>Mastercard</strong>
                    <span className="min-pay-sub">
                      <svg viewBox="0 0 28 18" width="22" height="14" aria-hidden="true">
                        <circle cx="10" cy="9" r="7" fill="#EB001B" />
                        <circle cx="18" cy="9" r="7" fill="#F79E1B" fillOpacity="0.92" />
                      </svg>
                      <span>•••• 3218</span>
                    </span>
                  </div>
                  <span
                    className={`min-check-sq ${paymentMethod === 'Mastercard' ? 'is-checked' : ''}`}
                    aria-hidden="true"
                  >
                    <Check size={16} strokeWidth={2.8} />
                  </span>
                </button>

                <button
                  type="button"
                  className={`min-select-card ${paymentMethod === 'Cash on Delivery' ? 'is-selected' : ''}`}
                  onClick={() => setPaymentMethod('Cash on Delivery')}
                >
                  <div className="min-select-copy">
                    <strong>Cash on Delivery</strong>
                    <span className="min-pay-sub">
                      <Wallet size={16} strokeWidth={2} />
                      <span>{formatMoney(total)}</span>
                    </span>
                  </div>
                  <span
                    className={`min-check-sq ${paymentMethod === 'Cash on Delivery' ? 'is-checked' : ''}`}
                    aria-hidden="true"
                  >
                    <Check size={16} strokeWidth={2.8} />
                  </span>
                </button>

                <button
                  type="button"
                  className={`min-select-card ${paymentMethod === 'Wire T/T' ? 'is-selected' : ''}`}
                  onClick={() => setPaymentMethod('Wire T/T')}
                >
                  <div className="min-select-copy">
                    <strong>Wire T/T</strong>
                    <span className="min-pay-sub">
                      <Landmark size={16} strokeWidth={2} />
                      <span>Export Container Settlement</span>
                    </span>
                  </div>
                  <span
                    className={`min-check-sq ${paymentMethod === 'Wire T/T' ? 'is-checked' : ''}`}
                    aria-hidden="true"
                  >
                    <Check size={16} strokeWidth={2.8} />
                  </span>
                </button>
              </div>
            </section>

            <footer className="min-chk-footer">
              <div className="min-chk-total-col">
                <span>Total</span>
                <strong>{formatMoney(total)}</strong>
              </div>
              <button type="submit" className="min-black-cta min-place-order">
                Place Order
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>
  )
}

type OrdersPageProps = {
  orders: Transaction[]
  lastPlacedOrderId: string | null
  formatMoney: (usd: number) => string
  onContinueShopping: () => void
}

export function OrdersPage({
  orders,
  lastPlacedOrderId,
  formatMoney,
  onContinueShopping,
}: OrdersPageProps) {
  return (
    <div className="ecom-page page-width">
      <div className="ecom-page-head">
        <div>
          <button type="button" className="ecom-back-link" onClick={onContinueShopping}>
            <ArrowLeft size={15} /> Back to Storefront
          </button>
          <h1>My Orders ({orders.length})</h1>
        </div>
      </div>

      {lastPlacedOrderId && (
        <div className="ecom-order-banner">
          <CheckCircle2 size={22} />
          <div>
            <strong>Order {lastPlacedOrderId} confirmed!</strong>
            <span>Your order has been synced with fulfillment &amp; warehouse operations.</span>
          </div>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="ecom-empty-card">
          <ShoppingBag size={44} strokeWidth={1.5} />
          <h2>No orders placed yet</h2>
          <p>When you place an order, you can track its status and items right here.</p>
          <button type="button" className="pdp-btn-primary" onClick={onContinueShopping}>
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="ecom-orders-list">
          {orders.map((ord) => (
            <article className="ecom-order-card" key={ord.id}>
              <div className="ecom-order-top">
                <div>
                  <strong>Order #{ord.id}</strong>
                  <span>Placed on {ord.date} · {ord.paymentMethod}</span>
                </div>
                <span className={`ecom-status-pill is-${ord.status.toLowerCase()}`}>
                  {ord.status}
                </span>
              </div>
              <div className="ecom-order-body">
                <div>
                  <small>Items ({ord.itemsCount})</small>
                  <p>{ord.itemsSummary}</p>
                </div>
                <div className="ecom-order-total">
                  <small>Total</small>
                  <strong>{formatMoney(ord.total)}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

type WishlistPageProps = {
  items: Product[]
  formatMoney: (usd: number) => string
  onOpenProduct: (product: Product) => void
  onAddToCart: (product: Product) => void
  onRemove: (productId: number) => void
  onContinueShopping: () => void
}

export function WishlistPage({
  items,
  formatMoney,
  onOpenProduct,
  onAddToCart,
  onRemove,
  onContinueShopping,
}: WishlistPageProps) {
  return (
    <div className="ecom-page page-width">
      <div className="ecom-page-head">
        <div>
          <button type="button" className="ecom-back-link" onClick={onContinueShopping}>
            <ArrowLeft size={15} /> Back to Storefront
          </button>
          <h1>Saved Wishlist ({items.length})</h1>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="ecom-empty-card">
          <Heart size={44} strokeWidth={1.5} />
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart icon on any product to save it here for quick reordering.</p>
          <button type="button" className="pdp-btn-primary" onClick={onContinueShopping}>
            Browse Products
          </button>
        </div>
      ) : (
        <div className="pdp-related-grid">
          {items.map((item) => (
            <article className="pdp-rel-card" key={item.id}>
              <button
                type="button"
                className="pdp-rel-img"
                onClick={() => onOpenProduct(item)}
              >
                <img src={photo(item.image, 420)} alt={item.name} />
              </button>
              <div className="pdp-rel-body">
                <button
                  type="button"
                  className="pdp-rel-title"
                  onClick={() => onOpenProduct(item)}
                >
                  {item.name}
                </button>
                <div className="pdp-rel-foot">
                  <strong>{formatMoney(item.price)}</strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="pdp-rel-cart"
                      title="Move to Cart"
                      onClick={() => onAddToCart(item)}
                    >
                      <ShoppingCart size={14} />
                    </button>
                    <button
                      type="button"
                      className="pdp-rel-cart"
                      title="Remove"
                      onClick={() => onRemove(item.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}


type CategoryPageProps = {
  categoryName: string
  categoryMeta?: CategoryItem
  products: Product[]
  favorites: number[]
  formatMoney: (usd: number) => string
  onBackHome: () => void
  onOpenProduct: (product: Product) => void
  onAddToCart: (product: Product) => void
  onToggleFavorite: (product: Product) => void
}

export function CategoryPage({
  categoryName,
  categoryMeta,
  products,
  favorites,
  formatMoney,
  onBackHome,
  onOpenProduct,
  onAddToCart,
  onToggleFavorite,
}: CategoryPageProps) {
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = products.filter(
      (p) =>
        p.category.toLowerCase() === categoryName.toLowerCase() &&
        (!q || `${p.name} ${p.sku} ${p.fit}`.toLowerCase().includes(q)),
    )
    const copy = [...base]
    if (sortBy === 'price-asc') copy.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-desc') copy.sort((a, b) => b.price - a.price)
    else if (sortBy === 'rating') copy.sort((a, b) => b.rating - a.rating)
    return copy
  }, [products, categoryName, query, sortBy])

  return (
    <div className="ecom-page page-width">
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={onBackHome}>
          Home
        </button>
        <ChevronRight size={14} />
        <span>{categoryName}</span>
      </nav>

      <section className="catpage-hero">
        <div className="catpage-hero-left">
          {categoryMeta?.icons8 && (
            <div className="catpage-icon-box">
              <img src={photo(categoryMeta.icons8, 160)} alt={categoryName} />
            </div>
          )}
          <div>
            <span className="catpage-kicker">DEDICATED CATEGORY CATALOG</span>
            <h1>{categoryName}</h1>
            <p>
              Showing {filtered.length} forged industrial SKU{filtered.length === 1 ? '' : 's'} in{' '}
              <strong>{categoryName}</strong>. Click any tool for full specifications &amp; FCL packing.
            </p>
          </div>
        </div>
        <div className="catpage-controls">
          <div className="catpage-search">
            <Search size={15} />
            <input
              placeholder={`Search within ${categoryName}...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            aria-label="Sort category products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
          </select>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="ecom-empty-card">
          <Package size={44} strokeWidth={1.5} />
          <h2>No matching items in {categoryName}</h2>
          <p>Try clearing your filter query or explore another product category.</p>
          <button type="button" className="pdp-btn-primary" onClick={onBackHome}>
            Back to All Categories
          </button>
        </div>
      ) : (
        <div className="catpage-grid">
          {filtered.map((item) => {
            const isFav = favorites.includes(item.id)
            const hasOld = typeof item.oldPrice === 'number' && item.oldPrice > item.price
            const pct = hasOld ? Math.round(((item.oldPrice! - item.price) / item.oldPrice!) * 100) : 0
            return (
              <article className="catpage-card" key={item.id}>
                <div className="catpage-card-media" onClick={() => onOpenProduct(item)}>
                  {hasOld && <span className="catpage-disc">-{pct}%</span>}
                  <img src={photo(item.image, 520)} alt={item.name} loading="lazy" />
                  <button
                    type="button"
                    className={`catpage-fav ${isFav ? 'is-active' : ''}`}
                    aria-label="Toggle wishlist"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleFavorite(item)
                    }}
                  >
                    <Heart size={16} fill={isFav ? '#e11d48' : 'none'} />
                  </button>
                </div>
                <div className="catpage-card-body">
                  <small className="catpage-sku">SKU: {item.sku}</small>
                  <button
                    type="button"
                    className="catpage-title"
                    onClick={() => onOpenProduct(item)}
                  >
                    {item.name}
                  </button>
                  <p className="catpage-fit">{item.fit}</p>
                  <div className="catpage-rating">
                    <Star size={13} fill="#f59e0b" stroke="#f59e0b" />
                    <b>{item.rating.toFixed(1)}</b>
                    <span>({item.reviews} reviews)</span>
                  </div>
                  <div className="catpage-foot">
                    <div className="catpage-price">
                      <strong>{formatMoney(item.price)}</strong>
                      {hasOld && <del>{formatMoney(item.oldPrice!)}</del>}
                    </div>
                    <button
                      type="button"
                      className="catpage-add"
                      onClick={() => onAddToCart(item)}
                    >
                      <ShoppingCart size={15} /> Add
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

type ContactPageProps = {
  brandName: string
  phone: string
  email: string
  hours: string
  onBackHome: () => void
  onOpenHelp: () => void
  notify: (msg: string) => void
}

export function ContactPage({
  brandName,
  phone,
  email,
  hours,
  onBackHome,
  onOpenHelp,
  notify,
}: ContactPageProps) {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [senderEmail, setSenderEmail] = useState('')
  const [topic, setTopic] = useState('FCL Bulk Quote / Export Inquiry')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    notify('Inquiry received — our export team will reply within 1 business day.')
    setMessage('')
  }

  return (
    <div className="ecom-page page-width">
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={onBackHome}>
          Home
        </button>
        <ChevronRight size={14} />
        <span>Contact Us</span>
      </nav>

      <div className="ecom-page-head">
        <h1>Contact {brandName}</h1>
        <p className="ecom-sublead">
          Direct factory desk for 20ft / 40ft FCL quotations, OEM private labeling, and order support.
        </p>
      </div>

      <div className="ecom-two-col">
        <section className="ecom-step-card">
          {submitted && (
            <div className="ecom-order-banner" style={{ marginBottom: 16 }}>
              <CheckCircle2 size={20} />
              <div>
                <strong>Message sent to our export team!</strong>
                <span>We have logged your request and will respond via email shortly.</span>
              </div>
            </div>
          )}
          <h3>Send an Inquiry</h3>
          <form className="ecom-form-grid" onSubmit={handleSubmit}>
            <label>
              Full Name
              <input
                required
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label>
              Company / Distributor Name
              <input
                placeholder="Company or store name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </label>
            <label>
              Work Email
              <input
                type="email"
                required
                placeholder="buyer@company.com"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
              />
            </label>
            <label>
              Inquiry Topic
              <select value={topic} onChange={(e) => setTopic(e.target.value)} className="ecom-select">
                <option>FCL Bulk Quote / Export Inquiry</option>
                <option>Custom OEM Color &amp; Branding</option>
                <option>Order Status &amp; Tracking</option>
                <option>Warranty &amp; Replacement Claim</option>
              </select>
            </label>
            <label className="full">
              Message / Target SKUs &amp; Quantities
              <textarea
                required
                rows={5}
                className="ecom-textarea"
                placeholder="Share SKU numbers (e.g. JQ-S503-2, JQ-M204), container size, or questions..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
            <div className="full">
              <button type="submit" className="pdp-btn-primary">
                <Send size={16} /> Submit Message
              </button>
            </div>
          </form>
        </section>

        <aside className="contact-side-stack">
          <div className="ecom-summary-card">
            <h3>Direct Contact Channels</h3>
            <div className="contact-info-item">
              <Phone size={18} />
              <div>
                <small>Export &amp; Trade Desk</small>
                <b>{phone || '+86 315-820-4800'}</b>
              </div>
            </div>
            <div className="contact-info-item">
              <Mail size={18} />
              <div>
                <small>Official Email</small>
                <b>{email || 'export@tsjqwj-tools.com'}</b>
              </div>
            </div>
            <div className="contact-info-item">
              <Clock size={18} />
              <div>
                <small>Business Hours</small>
                <b>{hours || 'Mon–Sat · 08:30–18:00 CST'}</b>
              </div>
            </div>
            <div className="contact-info-item">
              <MapPin size={18} />
              <div>
                <small>Manufacturing Facility</small>
                <b>Tangshan Junqiao Hardware Industrial Zone, Hebei, China</b>
              </div>
            </div>
          </div>

          <div className="ecom-summary-card">
            <h3>Looking for quick answers?</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>
              Check shipping times, container MOQs, steel grades, and return steps in our Help Center.
            </p>
            <button type="button" className="pdp-btn-secondary" onClick={onOpenHelp}>
              <HelpCircle size={16} /> Visit Help Center
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

type HelpCenterPageProps = {
  onBackHome: () => void
  onOpenContact: () => void
  onOpenOrders: () => void
}

const HELP_FAQS = [
  {
    cat: 'Shipping & FCL',
    q: 'How long do parcel & container export orders take?',
    a: 'Sample & stock parcel orders dispatch within 24–48 hours (3–6 business days transit). 20ft and 40ft FCL factory production orders typically ship in 14–21 days from Tangshan Port.',
  },
  {
    cat: 'Wholesale & OEM',
    q: 'Can we order mixed tool categories in one shipment?',
    a: 'Yes! You can combine Shovel Heads, Handle Shovels, Forks, Machetes, Pickaxes, Hoes, Handles, and Sickles into a single consolidated order or export container.',
  },
  {
    cat: 'Quality & Materials',
    q: 'What steel and handle grades are supplied?',
    a: 'Heads & blades use heat-treated 65Mn spring steel, manganese steel, or rail-grade carbon steel. Handles are kiln-dried ash/beech hardwood or pultruded heavy fiberglass.',
  },
  {
    cat: 'Returns & Claims',
    q: 'How do warranty and return claims work?',
    a: 'Every item carries a 100% manufacturing warranty. Submit photos with your Order ID via Contact Us within 30 days for priority replacement or credit.',
  },
]

export function HelpCenterPage({
  onBackHome,
  onOpenContact,
  onOpenOrders,
}: HelpCenterPageProps) {
  const [searchQ, setSearchQ] = useState('')
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  const matchingFaqs = HELP_FAQS.filter(
    (f) =>
      !searchQ.trim() ||
      `${f.cat} ${f.q} ${f.a}`.toLowerCase().includes(searchQ.trim().toLowerCase()),
  )

  return (
    <div className="ecom-page page-width">
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={onBackHome}>
          Home
        </button>
        <ChevronRight size={14} />
        <span>Help Center</span>
      </nav>

      <section className="help-hero-box">
        <span className="catpage-kicker">CUSTOMER CARE &amp; EXPORT SUPPORT</span>
        <h1>How can we help you today?</h1>
        <div className="help-search-bar">
          <Search size={18} />
          <input
            placeholder="Search shipping, MOQ, FCL packing, steel grade, returns..."
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
        </div>
      </section>

      <div className="pdp-trust-strip" style={{ marginTop: 22 }}>
        <div className="pdp-trust-item" onClick={onOpenOrders} style={{ cursor: 'pointer' }}>
          <Package size={20} />
          <div>
            <b>Track Your Orders</b>
            <small>View status &amp; dispatch info</small>
          </div>
        </div>
        <div className="pdp-trust-item">
          <Truck size={20} />
          <div>
            <b>FCL &amp; Parcel Freight</b>
            <small>Global shipping guidelines</small>
          </div>
        </div>
        <div className="pdp-trust-item">
          <ShieldCheck size={20} />
          <div>
            <b>Factory Warranty</b>
            <small>30-day verified guarantee</small>
          </div>
        </div>
        <div className="pdp-trust-item" onClick={onOpenContact} style={{ cursor: 'pointer' }}>
          <Headphones size={20} />
          <div>
            <b>Talk to Export Desk</b>
            <small>Submit a direct inquiry</small>
          </div>
        </div>
      </div>

      <section className="ecom-step-card">
        <h3>Frequently Asked Questions</h3>
        <div className="pdp-faq-list">
          {matchingFaqs.map((item, idx) => (
            <div className="pdp-faq-item" key={item.q}>
              <button
                type="button"
                className="pdp-faq-q"
                onClick={() => setOpenIdx((c) => (c === idx ? null : idx))}
              >
                <span>
                  <small className="help-cat-pill">{item.cat}</small> {item.q}
                </span>
                <ChevronDown size={16} className={openIdx === idx ? 'rotated' : ''} />
              </button>
              {openIdx === idx && <p className="pdp-faq-a">{item.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
