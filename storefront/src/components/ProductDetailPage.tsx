import { useEffect, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react'
import { photo, type Product } from '../data'

type ProductDetailPageProps = {
  product: Product
  relatedProducts: Product[]
  stillLookingProducts: Product[]
  customerFirstName?: string | null
  favorites?: number[]
  isFavorite: boolean
  formatMoney: (usd: number) => string
  onBackHome: () => void
  onSelectCategory: (category: string) => void
  onAddToCart: (product: Product, qty: number) => void
  onBuyNow: (product: Product, qty: number) => void
  onToggleFavorite: (id: number) => void
  onOpenProduct: (product: Product) => void
}

function CartPlusIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
  stillLookingProducts,
  customerFirstName,
  favorites = [],
  isFavorite,
  formatMoney,
  onBackHome,
  onSelectCategory,
  onAddToCart,
  onBuyNow,
  onToggleFavorite,
  onOpenProduct,
}: ProductDetailPageProps) {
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

  useEffect(() => {
    const prevTitle = document.title
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    const prevDesc = metaDesc?.getAttribute('content') || ''

    document.title = `${product.name} | GuptaForge`
    if (metaDesc && product.description) {
      metaDesc.setAttribute('content', product.description.slice(0, 155))
    }

    const scriptId = 'pdp-product-jsonld'
    let ldEl = document.getElementById(scriptId) as HTMLScriptElement | null
    if (!ldEl) {
      ldEl = document.createElement('script')
      ldEl.id = scriptId
      ldEl.type = 'application/ld+json'
      document.head.appendChild(ldEl)
    }
    ldEl.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: product.name,
          sku: product.sku,
          image: [mainImg],
          description: product.description,
          category: product.category,
          brand: {
            '@type': 'Brand',
            name: 'GuptaForge',
          },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: product.price,
            availability:
              product.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount,
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: DEFAULT_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    })

    return () => {
      document.title = prevTitle
      if (metaDesc && prevDesc) {
        metaDesc.setAttribute('content', prevDesc)
      }
      document.getElementById(scriptId)?.remove()
    }
  }, [product, mainImg, reviewCount])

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
            <button
              type="button"
              className={`pdp-image-wish-btn ${isFavorite ? 'is-active' : ''}`}
              aria-label="Save to wishlist"
              onClick={() => onToggleFavorite(product.id)}
            >
              <Heart size={18} fill={isFavorite ? '#e11d48' : 'none'} />
            </button>
            <img src={thumbs[activeThumb]} alt={product.name} />
            <button
              type="button"
              className="pdp-zoom-btn"
              aria-label="Toggle expand"
              onClick={() => setZoomed((z) => !z)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 4h6v6" />
                <path d="M10 20H4v-6" />
              </svg>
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
          <div className="pdp-title-row">
            <h1 className="pdp-title">{product.name}</h1>
            <span className={product.stock > 0 ? 'pdp-low-stock-tag' : 'pdp-out-stock-tag'}>
              {product.stock > 0 ? 'Only few left' : 'Out of Stock'}
            </span>
          </div>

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
            <span className="pdp-review-link">
              ({reviewCount} Reviews)
            </span>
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

          <div className="pdp-cta-stack">
            <div className="pdp-cta-row">
              <button
                type="button"
                className="pdp-btn-primary pdp-btn-buy-dark"
                onClick={() => onBuyNow(product, 1)}
              >
                Buy Now
              </button>
              <button
                type="button"
                className="pdp-btn-wish"
                aria-label="Add to cart"
                onClick={() => onAddToCart(product, 1)}
              >
                <CartPlusIcon size={21} />
              </button>
            </div>
          </div>

          <div className="pdp-delivery-note">
            <Truck size={15} className="pdp-delivery-icon" />
            <span>
              Order now for delivery by <strong>{deliveryStart} – {deliveryEnd}</strong>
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
                <small className="pdp-review-author">
                  <span>{rev.author}</span>
                  <svg
                    className="pdp-meta-verified"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    aria-label="Verified"
                    role="img"
                  >
                    <path
                      fill="#0084ff"
                      d="M12 1.5l2.4 2.1 3.1-.6 1.1 3 2.9 1.4-.5 3.1 1.9 2.5-1.9 2.5.5 3.1-2.9 1.4-1.1 3-3.1-.6L12 22.5l-2.4-2.1-3.1.6-1.1-3-2.9-1.4.5-3.1L1.1 13 3 10.5l-.5-3.1 2.9-1.4 1.1-3 3.1.6L12 1.5z"
                    />
                    <path
                      d="M8.5 12.2l2.3 2.3 4.8-5"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </small>
              </article>
            ))}
          </div>
        </section>

        {/* Column 3: FAQ */}
        <section className="pdp-info-card pdp-faq-card">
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
                      <CartPlusIcon size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Still Looking For This (Trending Now Style - Below Related Products) */}
      {stillLookingProducts.length > 0 && (
        <section className="pdp-trending-like">
          <div className="pdp-trending-motion-bg" aria-hidden="true">
            <span className="pdp-motion-orb pdp-motion-orb-a" />
            <span className="pdp-motion-orb pdp-motion-orb-b" />
            <span className="pdp-motion-beam" />
          </div>
          <div className="pdp-trending-like-head">
            <h3>
              {customerFirstName
                ? `${customerFirstName}, still looking for this?`
                : 'Are you still looking for this?'}
            </h3>
          </div>
          <div className="pdp-trending-like-strip">
            {stillLookingProducts.slice(0, 6).map((item) => {
              const isItemFav = favorites.includes(item.id)
              return (
                <article key={`still-${item.id}`} className="pdp-trending-like-card">
                  <div className="pdp-trending-like-media" onClick={() => onOpenProduct(item)}>
                    <span className="pdp-trending-like-rate">
                      <Star size={10} fill="#f0b526" stroke="#f0b526" />
                      {item.rating.toFixed(1)}({item.reviews})
                    </span>
                    <button
                      type="button"
                      className={`pdp-trending-like-heart ${isItemFav ? 'is-active' : ''}`}
                      aria-label={isItemFav ? 'Remove from saved' : 'Save product'}
                      onClick={(e) => {
                        e.stopPropagation()
                        onToggleFavorite(item.id)
                      }}
                    >
                      <Heart size={16} strokeWidth={2.1} fill={isItemFav ? '#e1444b' : 'none'} />
                    </button>
                    <img src={photo(item.image, 360)} alt={item.name} loading="lazy" draggable={false} />
                  </div>
                  <button
                    type="button"
                    className="pdp-trending-like-title"
                    onClick={() => onOpenProduct(item)}
                  >
                    {item.name}
                  </button>
                  <div className="pdp-trending-like-price">
                    <strong>{formatMoney(item.price)}</strong>
                    {typeof item.oldPrice === 'number' && item.oldPrice > item.price && (
                      <del>{formatMoney(item.oldPrice)}</del>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* AEO / GEO Answer-First Factory Specification Table */}
      <section className="pdp-aeo-section" aria-label="Technical Export Summary">
        <h3>Factory Export &amp; Specification Summary</h3>
        <p className="pdp-aeo-summary">
          <strong>{product.name}</strong> ({product.sku}) is manufactured by GuptaForge from
          heat-treated high-carbon and 65Mn spring steel under the {product.category} line. Supplied
          as {product.fit}, every unit ships factory-direct with OEM finish support, 20ft/40ft FCL
          loading compatibility, and a 30-day defect replacement guarantee.
        </p>
        <div className="pdp-aeo-table-wrap">
          <table className="pdp-aeo-table">
            <tbody>
              <tr>
                <th scope="row">Model / SKU</th>
                <td>{product.sku}</td>
              </tr>
              <tr>
                <th scope="row">Category</th>
                <td>{product.category}</td>
              </tr>
              <tr>
                <th scope="row">Steel Grade</th>
                <td>High-Carbon / 65Mn Tempered Spring Steel</td>
              </tr>
              <tr>
                <th scope="row">Spec &amp; Container Fit</th>
                <td>{product.fit}</td>
              </tr>
              <tr>
                <th scope="row">Finish &amp; OEM Options</th>
                <td>Corrosion-Resistant Powder Coat · Private-Label Stamping</td>
              </tr>
              <tr>
                <th scope="row">Dispatch &amp; Warranty</th>
                <td>
                  Direct Factory Dispatch ({deliveryStart} – {deliveryEnd}) · 30-Day Replacement
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
