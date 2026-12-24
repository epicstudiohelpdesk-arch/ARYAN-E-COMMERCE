import { useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  Headphones,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react'
import { photo, type Product } from '../data'

type ProductDetailPageProps = {
  product: Product
  relatedProducts: Product[]
  isFavorite: boolean
  formatMoney: (usd: number) => string
  onBackHome: () => void
  onSelectCategory: (category: string) => void
  onAddToCart: (product: Product, qty: number) => void
  onBuyNow: (product: Product, qty: number) => void
  onToggleFavorite: (id: number) => void
  onOpenProduct: (product: Product) => void
}

const FINISH_OPTIONS = [
  { name: 'Factory Red / Steel', hex: '#d9482b' },
  { name: 'Forged Matte Black', hex: '#1e293b' },
  { name: 'Natural Ash / Steel', hex: '#c28e5c' },
  { name: 'Export Cobalt', hex: '#1d4ed8' },
]

const SAMPLE_REVIEWS = [
  {
    author: 'Rajesh K.',
    rating: 5,
    title: 'Heavy-duty forged steel, zero flex',
    body: 'Ordered a batch for our hardware distribution yard. Clean powder coating, sharp bevel, and consistent gauge across every carton.',
  },
  {
    author: 'Michael T.',
    rating: 5,
    title: 'Built for daily contractor abuse',
    body: 'Socket weld and blade temper are top-notch. Holds an edge through rocky soil and clay without rolling.',
  },
  {
    author: 'Carlos M.',
    rating: 4,
    title: 'Great FCL packing & fast dispatch',
    body: 'Arrived well-packed with zero transit scuffs. Exact dimensions matched the catalog spec sheet.',
  },
]

const DEFAULT_FAQS = [
  {
    q: 'What steel grade & heat treatment is used?',
    a: 'All Junqiao blades and heads are stamped or drop-forged from high-carbon / 65Mn spring steel, heat-treated and tempered for maximum impact resistance and edge retention.',
  },
  {
    q: 'What is the standard export carton & 20ft FCL capacity?',
    a: 'Each SKU ships in reinforced export cartons or woven bundles. Check the Specifications accordion for exact dimensions and 20ft FCL dozen/carton counts.',
  },
  {
    q: 'Can I order mixed SKUs or request custom handle/color finishes?',
    a: 'Yes — OEM powder-coat colors, laser/stamped branding (KING TOMBOW, Rhyme Elephant, KING RABBIT, or your private label), and mixed container loads are supported.',
  },
  {
    q: 'What is your warranty and return policy?',
    a: 'Every shipment carries a 100% manufacturing defect guarantee with 30-day easy replacement or credit on verified quality claims.',
  },
]

export function ProductDetailPage({
  product,
  relatedProducts,
  isFavorite,
  formatMoney,
  onBackHome,
  onSelectCategory,
  onAddToCart,
  onBuyNow,
  onToggleFavorite,
  onOpenProduct,
}: ProductDetailPageProps) {
  const [qty, setQty] = useState(1)
  const [selectedFinish, setSelectedFinish] = useState(0)
  const [activeThumb, setActiveThumb] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [openAccordion, setOpenAccordion] = useState<'specs' | 'box' | null>('specs')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const hasDiscount = typeof product.oldPrice === 'number' && product.oldPrice > product.price
  const discountPct = hasDiscount
    ? Math.round(((product.oldPrice! - product.price) / product.oldPrice!) * 100)
    : 0
  const savings = hasDiscount ? product.oldPrice! - product.price : 0

  const mainImg = photo(product.image, 900)
  const thumbs = [mainImg, mainImg, mainImg, mainImg]

  const deliveryStart = new Date(Date.now() + 3 * 86400000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
  const deliveryEnd = new Date(Date.now() + 6 * 86400000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  const reviewCount = Number(product.reviews) || 24

  return (
    <div className="pdp-page page-width">
      {/* Breadcrumb */}
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <button type="button" onClick={onBackHome}>
          Home
        </button>
        <ChevronRight size={14} />
        <button type="button" onClick={() => onSelectCategory(product.category)}>
          {product.category}
        </button>
        <ChevronRight size={14} />
        <span>{product.name}</span>
      </nav>

      {/* Main 2-Column Product Hero */}
      <div className="pdp-hero-grid">
        {/* Left: Gallery */}
        <div className="pdp-gallery">
          <div className={`pdp-main-image ${zoomed ? 'is-zoomed' : ''}`}>
            {hasDiscount && <span className="pdp-discount-badge">-{discountPct}%</span>}
            <img src={thumbs[activeThumb]} alt={product.name} />
            <button
              type="button"
              className="pdp-zoom-btn"
              aria-label="Toggle zoom"
              onClick={() => setZoomed((z) => !z)}
            >
              <ZoomIn size={16} />
            </button>
          </div>
          <div className="pdp-thumbs">
            {thumbs.map((src, idx) => (
              <button
                type="button"
                key={idx}
                className={`pdp-thumb ${activeThumb === idx ? 'is-active' : ''}`}
                onClick={() => setActiveThumb(idx)}
              >
                <img src={src} alt={`${product.name} view ${idx + 1}`} />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Buy Box */}
        <div className="pdp-buybox">
          <div className="pdp-sku-line">
            <span>SKU: {product.sku}</span>
            <span>·</span>
            <span className={product.stock > 0 ? 'in-stock' : 'out-stock'}>
              {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
            </span>
          </div>

          <h1 className="pdp-title">{product.name}</h1>

          <div className="pdp-rating-row">
            <div className="pdp-stars" aria-label={`Rated ${product.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={15}
                  fill={i < Math.round(product.rating) ? '#f59e0b' : 'none'}
                  stroke="#f59e0b"
                />
              ))}
            </div>
            <span className="pdp-rating-score">{product.rating.toFixed(1)}</span>
            <a href="#pdp-reviews" className="pdp-review-link">
              ({reviewCount} Reviews)
            </a>
          </div>

          <div className="pdp-price-block">
            <div className="pdp-price-main">
              <strong>{formatMoney(product.price)}</strong>
              {hasDiscount && <del>{formatMoney(product.oldPrice!)}</del>}
            </div>
            {hasDiscount && (
              <span className="pdp-savings">
                You save {formatMoney(savings)} ({discountPct}%)
              </span>
            )}
          </div>

          <div className="pdp-variant-block">
            <label>
              Finish: <strong>{FINISH_OPTIONS[selectedFinish].name}</strong>
            </label>
            <div className="pdp-swatches">
              {FINISH_OPTIONS.map((opt, idx) => (
                <button
                  type="button"
                  key={opt.name}
                  title={opt.name}
                  className={`pdp-swatch ${selectedFinish === idx ? 'is-active' : ''}`}
                  style={{ background: opt.hex }}
                  onClick={() => setSelectedFinish(idx)}
                />
              ))}
            </div>
          </div>

          <div className="pdp-qty-block">
            <label>Quantity:</label>
            <div className="pdp-qty-stepper">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => q + 1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="pdp-cta-stack">
            <div className="pdp-cta-row">
              <button
                type="button"
                className="pdp-btn-primary"
                onClick={() => onAddToCart(product, qty)}
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>
              <button
                type="button"
                className={`pdp-btn-wish ${isFavorite ? 'is-active' : ''}`}
                aria-label="Save to wishlist"
                onClick={() => onToggleFavorite(product.id)}
              >
                <Heart size={19} fill={isFavorite ? '#e11d48' : 'none'} />
              </button>
            </div>
            <button
              type="button"
              className="pdp-btn-secondary"
              onClick={() => onBuyNow(product, qty)}
            >
              Buy Now
            </button>
          </div>

          <div className="pdp-delivery-note">
            <Check size={15} />
            <span>
              Order now to get it by <strong>{deliveryStart} – {deliveryEnd}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* 4-Column Trust Strip */}
      <div className="pdp-trust-strip">
        <div className="pdp-trust-item">
          <Truck size={20} />
          <div>
            <b>Free Shipping</b>
            <small>Free shipping on qualifying orders</small>
          </div>
        </div>
        <div className="pdp-trust-item">
          <RotateCcw size={20} />
          <div>
            <b>Easy Returns</b>
            <small>30 days easy return policy</small>
          </div>
        </div>
        <div className="pdp-trust-item">
          <ShieldCheck size={20} />
          <div>
            <b>Secure Payment</b>
            <small>100% secure checkout</small>
          </div>
        </div>
        <div className="pdp-trust-item">
          <Headphones size={20} />
          <div>
            <b>Live Support</b>
            <small>24/7 export & order support</small>
          </div>
        </div>
      </div>

      {/* 3-Column Details, Customer Reviews, FAQ */}
      <div className="pdp-lower-grid">
        {/* Column 1: Description & Accordions */}
        <section className="pdp-info-card">
          <h3>Product Description</h3>
          <p className="pdp-desc-text">{product.description}</p>
          <ul className="pdp-highlights">
            <li>Spec & Packing: {product.fit}</li>
            <li>Factory-direct forged & heat-treated carbon steel</li>
            <li>Corrosion-resistant industrial powder-coat finish</li>
            <li>Warehouse Bin: {product.binLocation} · Verified Export Grade</li>
          </ul>

          <div className="pdp-accordion">
            <button
              type="button"
              className="pdp-acc-head"
              onClick={() => setOpenAccordion((v) => (v === 'specs' ? null : 'specs'))}
            >
              <span>Specifications</span>
              <ChevronDown size={16} className={openAccordion === 'specs' ? 'rotated' : ''} />
            </button>
            {openAccordion === 'specs' && (
              <div className="pdp-acc-body">
                <div><span>SKU</span><b>{product.sku}</b></div>
                <div><span>Category</span><b>{product.category}</b></div>
                <div><span>Dimensions / FCL</span><b>{product.fit}</b></div>
                <div><span>Bin Location</span><b>{product.binLocation}</b></div>
              </div>
            )}

            <button
              type="button"
              className="pdp-acc-head"
              onClick={() => setOpenAccordion((v) => (v === 'box' ? null : 'box'))}
            >
              <span>What&apos;s in the box</span>
              <ChevronDown size={16} className={openAccordion === 'box' ? 'rotated' : ''} />
            </button>
            {openAccordion === 'box' && (
              <div className="pdp-acc-body">
                <p>
                  1 × {product.name} ({product.sku}) with protective anti-rust coating and export
                  quality inspection tag.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Column 2: Customer Reviews */}
        <section className="pdp-info-card" id="pdp-reviews">
          <h3>Customer Reviews</h3>
          <div className="pdp-reviews-summary">
            <div className="pdp-big-score">
              <strong>{product.rating.toFixed(1)}</strong>
              <Star size={20} fill="#f59e0b" stroke="#f59e0b" />
            </div>
            <small>Based on {reviewCount} reviews</small>
            <div className="pdp-rating-bars">
              {[
                { star: 5, pct: 84 },
                { star: 4, pct: 12 },
                { star: 3, pct: 3 },
                { star: 2, pct: 1 },
                { star: 1, pct: 0 },
              ].map((row) => (
                <div className="pdp-bar-row" key={row.star}>
                  <span>{row.star} ★</span>
                  <div className="pdp-bar-track">
                    <div className="pdp-bar-fill" style={{ width: `${row.pct}%` }} />
                  </div>
                  <small>{row.pct}%</small>
                </div>
              ))}
            </div>
          </div>

          <div className="pdp-review-list">
            {SAMPLE_REVIEWS.map((rev, idx) => (
              <article className="pdp-review-item" key={idx}>
                <div className="pdp-review-head">
                  <span className="pdp-stars-sm">
                    {'★'.repeat(rev.rating)}
                  </span>
                  <strong>{rev.title}</strong>
                </div>
                <p>{rev.body}</p>
                <small>
                  {rev.author} · <span className="verified">Verified Purchase</span>
                </small>
              </article>
            ))}
          </div>
        </section>

        {/* Column 3: FAQ */}
        <section className="pdp-info-card">
          <h3>Frequently Asked Questions</h3>
          <div className="pdp-faq-list">
            {DEFAULT_FAQS.map((item, idx) => (
              <div className="pdp-faq-item" key={idx}>
                <button
                  type="button"
                  className="pdp-faq-q"
                  onClick={() => setOpenFaq((cur) => (cur === idx ? null : idx))}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={15} className={openFaq === idx ? 'rotated' : ''} />
                </button>
                {openFaq === idx && <p className="pdp-faq-a">{item.a}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="pdp-related">
          <div className="pdp-related-head">
            <h3>Related Products</h3>
            <button type="button" onClick={() => onSelectCategory(product.category)}>
              View all in {product.category} <ChevronRight size={15} />
            </button>
          </div>
          <div className="pdp-related-grid">
            {relatedProducts.slice(0, 5).map((rel) => (
              <article className="pdp-rel-card" key={rel.id}>
                <button
                  type="button"
                  className="pdp-rel-img"
                  onClick={() => onOpenProduct(rel)}
                >
                  <img src={photo(rel.image, 420)} alt={rel.name} />
                </button>
                <div className="pdp-rel-body">
                  <button
                    type="button"
                    className="pdp-rel-title"
                    onClick={() => onOpenProduct(rel)}
                  >
                    {rel.name}
                  </button>
                  <div className="pdp-rel-meta">
                    <span className="pdp-stars-sm">★★★★★</span>
                    <small>({rel.reviews})</small>
                  </div>
                  <div className="pdp-rel-foot">
                    <strong>{formatMoney(rel.price)}</strong>
                    <button
                      type="button"
                      className="pdp-rel-cart"
                      aria-label={`Add ${rel.name} to cart`}
                      onClick={() => onAddToCart(rel, 1)}
                    >
                      <ShoppingCart size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
