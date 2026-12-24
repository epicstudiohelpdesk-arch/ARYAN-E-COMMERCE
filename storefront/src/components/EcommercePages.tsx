import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Headphones,
  Heart,
  HelpCircle,
  Mail,
  MapPin,
  Package,
  Phone,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
} from 'lucide-react'
import { photo, type CategoryItem, type Product, type Transaction } from '../data'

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
}

export function CartPage({
  items,
  subtotal,
  freeShipThreshold,
  formatMoney,
  onUpdateQty,
  onRemove,
  onOpenProduct,
  onContinueShopping,
  onProceedCheckout,
}: CartPageProps) {
  const shipping = subtotal === 0 || subtotal >= freeShipThreshold ? 0 : 14.95
  const total = subtotal + shipping
  const totalCount = items.reduce((s, i) => s + i.qty, 0)

  return (
    <div className="ecom-page page-width">
      <div className="ecom-page-head">
        <div>
          <button type="button" className="ecom-back-link" onClick={onContinueShopping}>
            <ArrowLeft size={15} /> Continue Shopping
          </button>
          <h1>Shopping Cart ({totalCount})</h1>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="ecom-empty-card">
          <ShoppingCart size={44} strokeWidth={1.5} />
          <h2>Your shopping cart is empty</h2>
          <p>Browse our forged agricultural &amp; garden tools to add items to your cart.</p>
          <button type="button" className="pdp-btn-primary" onClick={onContinueShopping}>
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="ecom-two-col">
          <div className="ecom-list-card">
            {items.map(({ product, qty }) => (
              <div className="ecom-cart-row" key={product.id}>
                <button
                  type="button"
                  className="ecom-cart-thumb"
                  onClick={() => onOpenProduct(product)}
                >
                  <img src={photo(product.image, 320)} alt={product.name} />
                </button>
                <div className="ecom-cart-info">
                  <button
                    type="button"
                    className="ecom-cart-title"
                    onClick={() => onOpenProduct(product)}
                  >
                    {product.name}
                  </button>
                  <div className="ecom-cart-meta">
                    <span>SKU: {product.sku}</span>
                    <span>·</span>
                    <span>{product.category}</span>
                  </div>
                  <div className="ecom-cart-actions">
                    <div className="pdp-qty-stepper sm">
                      <button type="button" onClick={() => onUpdateQty(product.id, -1)}>
                        −
                      </button>
                      <span>{qty}</span>
                      <button type="button" onClick={() => onUpdateQty(product.id, 1)}>
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="ecom-remove-btn"
                      onClick={() => onRemove(product.id)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
                <div className="ecom-cart-price">
                  <strong>{formatMoney(product.price * qty)}</strong>
                  <small>{formatMoney(product.price)} each</small>
                </div>
              </div>
            ))}
          </div>

          <aside className="ecom-summary-card">
            <h3>Order Summary</h3>
            <div className="ecom-summary-row">
              <span>Items ({totalCount})</span>
              <b>{formatMoney(subtotal)}</b>
            </div>
            <div className="ecom-summary-row">
              <span>Shipping</span>
              <b>{shipping === 0 ? 'FREE' : formatMoney(shipping)}</b>
            </div>
            {subtotal < freeShipThreshold && (
              <p className="ecom-ship-hint">
                Add {formatMoney(freeShipThreshold - subtotal)} more for free shipping.
              </p>
            )}
            <div className="ecom-summary-total">
              <span>Total</span>
              <strong>{formatMoney(total)}</strong>
            </div>
            <button type="button" className="pdp-btn-primary full" onClick={onProceedCheckout}>
              Proceed to Checkout
            </button>
            <div className="ecom-trust-mini">
              <ShieldCheck size={15} />
              <span>100% Secure Checkout &amp; Factory Warranty</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}

type CheckoutPageProps = {
  items: CartItemEntry[]
  subtotal: number
  freeShipThreshold: number
  defaultEmail: string
  defaultName: string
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
  freeShipThreshold,
  defaultEmail,
  defaultName,
  formatMoney,
  onUpdateQty,
  onBackToCart,
  onPlaceOrder,
}: CheckoutPageProps) {
  const [fullName, setFullName] = useState(defaultName || 'Recipient')
  const [email, setEmail] = useState(defaultEmail || 'buyer@company.com')
  const [phone, setPhone] = useState('(+1) 555-2645-1999')
  const [address, setAddress] = useState('Road 03, Industrial Supply Park')
  const [city, setCity] = useState('Chicago, IL')
  const [editingAddress, setEditingAddress] = useState(false)
  const [deliverySpeed, setDeliverySpeed] = useState<'standard' | 'express'>('standard')
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery')
  const [promoCodeInput, setPromoCodeInput] = useState('23KPROMOCODE')
  const [promoApplied, setPromoApplied] = useState(true)

  const baseShipping = subtotal === 0 || subtotal >= freeShipThreshold ? 0 : 14.95
  const shipping = deliverySpeed === 'express' ? 24.0 : baseShipping
  const voucherSavings = promoApplied ? Math.min(subtotal * 0.1, 300) : 0
  const total = Math.max(0, subtotal + shipping - voucherSavings)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (items.length === 0) return
    onPlaceOrder({
      customer: fullName.trim() || 'Guest Buyer',
      email: email.trim() || 'buyer@company.com',
      paymentMethod,
      total,
    })
  }

  return (
    <div className="ecom-page mwire-checkout-page page-width">
      <div className="ecom-page-head mwire-checkout-head">
        <button type="button" className="ecom-back-link mwire-back-btn" onClick={onBackToCart} aria-label="Back to cart">
          <ArrowLeft size={18} /> <span className="desktop-back-txt">Back to Cart</span>
        </button>
        <h1>Check Out</h1>
        <span className="mwire-head-spacer" aria-hidden="true" />
      </div>

      {items.length === 0 ? (
        <div className="ecom-empty-card">
          <ShoppingCart size={44} strokeWidth={1.5} />
          <h2>No items in checkout</h2>
          <p>Add forged hardware tools to your cart first before placing an order.</p>
          <button type="button" className="pdp-btn-primary" onClick={onBackToCart}>
            Go to Cart &amp; Store
          </button>
        </div>
      ) : (
      <form className="ecom-two-col mwire-checkout-form" onSubmit={handleSubmit}>
        <div className="ecom-checkout-steps">
          {/* ORDER SUMMARY (Exact Screen 2 Wireframe Layout) */}
          <section className="mwire-chk-section">
            <h3 className="mwire-chk-label">ORDER SUMMARY</h3>
            <div className="mwire-chk-items">
              {items.map(({ product, qty }) => (
                <div className="mwire-chk-item" key={product.id}>
                  <div className="mwire-chk-thumb">
                    <img src={photo(product.image, 240)} alt={product.name} />
                  </div>
                  <div className="mwire-chk-item-body">
                    <b>{product.name}</b>
                    <small>{product.category}</small>
                    <div className="mwire-chk-item-foot">
                      <strong>{formatMoney(product.price * qty)}</strong>
                      {onUpdateQty && (
                        <div className="mwire-qty-pill">
                          <button type="button" onClick={() => onUpdateQty(product.id, -1)} aria-label="Decrease quantity">
                            −
                          </button>
                          <span>{qty}</span>
                          <button type="button" onClick={() => onUpdateQty(product.id, 1)} aria-label="Increase quantity">
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* DELIVERY TO (Map Card + Address Summary + Inline Toggle) */}
          <section className="mwire-chk-section">
            <div className="mwire-chk-head-row">
              <h3 className="mwire-chk-label">DELIVERY TO</h3>
              <button
                type="button"
                className="mwire-inline-link"
                onClick={() => setEditingAddress((v) => !v)}
              >
                {editingAddress ? 'Done' : 'Edit'}
              </button>
            </div>

            {!editingAddress ? (
              <div className="mwire-delivery-card">
                <div className="mwire-mini-map" aria-hidden="true">
                  <MapPin size={20} strokeWidth={2.2} />
                </div>
                <div className="mwire-delivery-info">
                  <b>{fullName}</b>
                  <small>Contact: {phone}</small>
                  <small>Address: {address}, {city}</small>
                </div>
              </div>
            ) : (
              <div className="ecom-form-grid" style={{ marginTop: 8 }}>
                <label>
                  Recipient Name
                  <input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </label>
                <label>
                  Email
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label>
                  Phone
                  <input required value={phone} onChange={(e) => setPhone(e.target.value)} />
                </label>
                <label>
                  City / Postal Code
                  <input required value={city} onChange={(e) => setCity(e.target.value)} />
                </label>
                <label className="full">
                  Street Address
                  <input required value={address} onChange={(e) => setAddress(e.target.value)} />
                </label>
                <div className="full ecom-radio-grid">
                  <label className={`ecom-radio-card ${deliverySpeed === 'standard' ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliverySpeed === 'standard'}
                      onChange={() => setDeliverySpeed('standard')}
                    />
                    <Truck size={16} />
                    <div>
                      <b>Standard Parcel</b>
                      <small>{baseShipping === 0 ? 'FREE' : formatMoney(baseShipping)}</small>
                    </div>
                  </label>
                  <label className={`ecom-radio-card ${deliverySpeed === 'express' ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliverySpeed === 'express'}
                      onChange={() => setDeliverySpeed('express')}
                    />
                    <Package size={16} />
                    <div>
                      <b>Express Air</b>
                      <small>{formatMoney(24)}</small>
                    </div>
                  </label>
                </div>
              </div>
            )}
          </section>

          {/* PAYMENT METHOD */}
          <section className="mwire-chk-section">
            <h3 className="mwire-chk-label">PAYMENT METHOD</h3>
            <div className="mwire-pay-stack">
              {[
                { label: 'Cash on Delivery', icon: Truck },
                { label: 'Digital Payment', icon: CreditCard },
              ].map((opt) => {
                const IconC = opt.icon
                const active = paymentMethod === opt.label
                return (
                  <label
                    key={opt.label}
                    className={`mwire-pay-row ${active ? 'is-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={active}
                      onChange={() => setPaymentMethod(opt.label)}
                    />
                    <span className="mwire-pay-left">
                      <IconC size={18} />
                      <b>{opt.label}</b>
                    </span>
                    <span className={`mwire-radio-ring ${active ? 'is-checked' : ''}`} />
                  </label>
                )
              })}
            </div>
          </section>

          {/* Promo Code Row matching Screen 2 */}
          <div className="mwire-promo-pill">
            <input
              type="text"
              aria-label="Promo code"
              placeholder="Enter voucher code..."
              value={promoCodeInput}
              onChange={(e) => {
                setPromoCodeInput(e.target.value.toUpperCase())
                setPromoApplied(false)
              }}
            />
            {promoApplied && <CheckCircle2 size={17} className="mwire-promo-check" />}
            <button
              type="button"
              className="mwire-promo-toggle"
              onClick={() => {
                if (promoApplied) {
                  setPromoApplied(false)
                  setPromoCodeInput('')
                } else if (promoCodeInput.trim()) {
                  setPromoApplied(true)
                }
              }}
            >
              {promoApplied ? 'Remove' : 'Apply'}
            </button>
          </div>
        </div>

        {/* Summary Ledger + Full-Width CTA */}
        <aside className="ecom-summary-card mwire-chk-ledger">
          <div className="ecom-summary-row">
            <span>Sub Total</span>
            <b>{formatMoney(subtotal)}</b>
          </div>
          <div className="ecom-summary-row">
            <span>Delivery Fee</span>
            <b>{shipping === 0 ? formatMoney(0) : formatMoney(shipping)}</b>
          </div>
          <div className="ecom-summary-row">
            <span>Discount</span>
            <b>{formatMoney(0)}</b>
          </div>
          <div className="ecom-summary-row">
            <span>Voucher Code</span>
            <b>{voucherSavings > 0 ? `-${formatMoney(voucherSavings)}` : formatMoney(0)}</b>
          </div>
          <div className="ecom-summary-total">
            <span>Total <small>(incl. VAT)</small></span>
            <strong>{formatMoney(total)}</strong>
          </div>
          <button
            type="submit"
            className="pdp-btn-primary full mwire-place-btn"
            disabled={items.length === 0}
          >
            <span>Place Order</span>
            <strong>{formatMoney(total)}</strong>
          </button>
        </aside>
      </form>
      )}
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
