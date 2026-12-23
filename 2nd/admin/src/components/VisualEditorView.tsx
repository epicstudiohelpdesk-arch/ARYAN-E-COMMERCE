import { useRef, useState } from 'react'
import {
  ChevronDown,
  ExternalLink,
  Image as ImageIcon,
  ImagePlus,
  RotateCcw,
  Search,
  ShoppingCart,
  Trash2,
} from 'lucide-react'
import {
  CATEGORY_ICONS,
  DEFAULT_SITE_CONTENT,
  imagePresets,
  photo,
  type CategoryItem,
  type Product,
  type SiteContent,
} from '../../../shared/data'
import { uploadProductImage } from '../../../shared/useStoreSync'

type SectionId =
  | 'header'
  | 'marquee'
  | 'hero'
  | 'categories'
  | 'promo-yellow'
  | 'promo-blue'
  | 'promo-top'
  | 'promo-bottom'
  | 'deals'
  | 'catalog'
  | 'workshop'
  | 'bottom-0'
  | 'bottom-1'
  | 'bottom-2'
  | 'service'
  | 'footer'

type VisualEditorViewProps = {
  siteContent: SiteContent
  categories: CategoryItem[]
  products: Product[]
  onUpdateSiteContent: (updater: (prev: SiteContent) => SiteContent) => void
  onNavigateCategories: () => void
  onNavigateProducts: () => void
  onBackToStore: (hash?: string) => void
  notify: (message: string) => void
}

const SECTION_LABELS: Record<SectionId, string> = {
  header: 'Header, Brand & Theme',
  marquee: 'Top Blue Scrolling Marquee',
  hero: 'Hero Main Banner',
  categories: 'Category Icon Rail',
  'promo-yellow': 'Promo Card 1 · Yellow (#ffc91f)',
  'promo-blue': 'Promo Card 2 · Blue (#465ff0)',
  'promo-top': 'Promo Card 3 · Dark Top',
  'promo-bottom': 'Promo Card 4 · Dark Bottom',
  deals: 'Deals of the Month & Newsletter',
  catalog: 'Catalog Grid Title',
  workshop: 'Workshop Spotlight Banner',
  'bottom-0': 'Bottom Card 1 (Dark)',
  'bottom-1': 'Bottom Card 2 (Red)',
  'bottom-2': 'Bottom Card 3 (Slate)',
  service: 'Service Highlights Strip',
  footer: 'Footer Info & Copyright',
}

export function VisualEditorView({
  siteContent,
  categories,
  products,
  onUpdateSiteContent,
  onNavigateCategories,
  onNavigateProducts,
  onBackToStore,
  notify,
}: VisualEditorViewProps) {
  const [selected, setSelected] = useState<SectionId>('hero')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleUploadFor = async (
    files: FileList | null,
    onUrl: (url: string) => void,
  ) => {
    const file = files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      notify('Please pick an image file (PNG, JPG, WebP)')
      return
    }
    setUploading(true)
    try {
      const url = await uploadProductImage(file)
      onUrl(url)
      notify(`Uploaded & synced image "${file.name}"`)
    } catch {
      notify('Failed to upload image')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const updateHero = (patch: Partial<SiteContent['hero']>) =>
    onUpdateSiteContent((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }))

  const updatePromo = (
    key: keyof SiteContent['promoCards'],
    patch: Partial<SiteContent['promoCards']['yellow']>,
  ) =>
    onUpdateSiteContent((prev) => ({
      ...prev,
      promoCards: {
        ...prev.promoCards,
        [key]: { ...prev.promoCards[key], ...patch },
      },
    }))

  const updateBottom = (
    idx: 0 | 1 | 2,
    patch: Partial<SiteContent['bottomBanners'][0]>,
  ) =>
    onUpdateSiteContent((prev) => {
      const next: SiteContent['bottomBanners'] = [...prev.bottomBanners] as SiteContent['bottomBanners']
      next[idx] = { ...next[idx], ...patch }
      return { ...prev, bottomBanners: next }
    })

  const updateService = (
    idx: 0 | 1 | 2 | 3,
    patch: Partial<SiteContent['serviceStrip'][0]>,
  ) =>
    onUpdateSiteContent((prev) => {
      const next: SiteContent['serviceStrip'] = [...prev.serviceStrip] as SiteContent['serviceStrip']
      next[idx] = { ...next[idx], ...patch }
      return { ...prev, serviceStrip: next }
    })

  const renderImageUploader = (value: string, onChange: (v: string) => void) => (
    <div className="ve-image-box">
      <div
        className="erp-upload-dropzone"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          handleUploadFor(e.dataTransfer.files, onChange)
        }}
        onClick={() => fileRef.current?.click()}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => handleUploadFor(e.target.files, onChange)}
        />
        {value ? (
          <img
            src={photo(value, 300)}
            alt="Section visual"
            style={{ width: 46, height: 46, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
          />
        ) : (
          <ImagePlus size={20} />
        )}
        <div>
          <strong>{uploading ? 'Uploading image...' : 'Upload section image'}</strong>
          <span>Click or drag PNG / JPG / WebP</span>
        </div>
      </div>

      <div className="ve-preset-strip">
        {imagePresets.slice(0, 4).map((p) => (
          <button
            key={p.id}
            type="button"
            className={value === p.id ? 'is-selected' : ''}
            onClick={() => onChange(p.id)}
            title={p.label}
          >
            <img src={photo(p.id, 120)} alt={p.label} />
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 6 }}>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Image URL or /__uploads/..."
          style={{ flex: 1 }}
        />
        {value && (
          <button
            type="button"
            className="erp-btn-ghost"
            title="Clear image"
            onClick={() => onChange('')}
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </div>
  )

  const activeProducts = products.filter((p) => p.status === 'Active')
  const heroObj = siteContent.hero
  const yellowObj = siteContent.promoCards.yellow
  const blueObj = siteContent.promoCards.blue
  const topDarkObj = siteContent.promoCards.blackTop
  const btmDarkObj = siteContent.promoCards.blackBottom
  const workshopObj = siteContent.workshop

  const previewClass = (id: SectionId, extra = '') =>
    `ve-block ${selected === id ? 'is-selected' : ''} ${extra}`.trim()

  return (
    <div className="erp-stack">
      <div className="erp-page-head">
        <div>
          <h1>Live Storefront Visual Editor</h1>
          <p>
            Click any section, card, text, or image on the storefront preview below to edit &amp; sync
            instantly to your live website
          </p>
        </div>
        <div className="erp-head-actions">
          <button
            type="button"
            className="erp-btn-secondary"
            onClick={() => {
              onUpdateSiteContent(() => DEFAULT_SITE_CONTENT)
              notify('Reset custom website texts & images back to clean wireframes')
            }}
          >
            <RotateCcw size={15} /> Reset Wireframes
          </button>
          <button
            type="button"
            className="erp-btn-primary"
            onClick={() => onBackToStore()}
          >
            <ExternalLink size={15} /> Open Live Website
          </button>
        </div>
      </div>

      <div className="ve-workspace">
        {/* Left: Interactive Full Website Preview Mirror */}
        <div className={`ve-canvas ve-theme-${siteContent.themeAccent}`}>
          {/* Topline & Header */}
          <div
            className={previewClass('header', 've-header-zone')}
            onClick={() => setSelected('header')}
          >
            <span className="ve-tag">Header &amp; Search</span>
            <div className="ve-mini-topline">
              <span>{siteContent.toplineAnnouncement || '🌐 Global Auto-Locale · Region · Currency · Language'}</span>
              <span className="ve-mini-auth">Sign in / Register</span>
            </div>
            <div className="ve-mini-header">
              <strong className="ve-mini-brand">
                {siteContent.brandMain || 'AUTOZ'}
                <span>{siteContent.brandHighlight || 'PRO'}</span>
              </strong>
              <div className="ve-mini-searchbar">
                <span className="ve-mini-cat-btn">
                  Shop by Category <ChevronDown size={11} />
                </span>
                <span className="ve-mini-search-txt">
                  {siteContent.searchPlaceholder || 'Search products, brands, SKU...'}
                </span>
                <span className="ve-mini-search-go">
                  <Search size={12} />
                </span>
              </div>
              <span className="ve-mini-cart">
                <ShoppingCart size={13} /> 0
              </span>
            </div>
          </div>

          {/* Scrolling Blue Marquee */}
          <div
            className={previewClass('marquee', 've-marquee-zone')}
            onClick={() => setSelected('marquee')}
          >
            <span className="ve-tag">Blue Marquee</span>
            {siteContent.marqueeText ? (
              <strong>{siteContent.marqueeText}</strong>
            ) : (
              <div className="ve-wf-inline">
                <i />
                <span />
                <i />
                <span />
              </div>
            )}
          </div>

          {/* Hero Banner */}
          <div
            className={previewClass('hero', 've-hero-zone')}
            onClick={() => setSelected('hero')}
          >
            <span className="ve-tag">Hero Banner</span>
            {heroObj.title || heroObj.image ? (
              <div className="ve-hero-filled">
                <div>
                  {heroObj.eyebrow && <small>{heroObj.eyebrow}</small>}
                  <h2>{heroObj.title || 'Hero Headline'}</h2>
                  {heroObj.subtitle && <h4>{heroObj.subtitle}</h4>}
                  {heroObj.description && <p>{heroObj.description}</p>}
                  {heroObj.ctaLabel && <span className="ve-cta-pill">{heroObj.ctaLabel}</span>}
                </div>
                {heroObj.image ? (
                  <img src={photo(heroObj.image, 500)} alt="" className="ve-hero-img" />
                ) : (
                  <div className="ve-img-placeholder">
                    <ImageIcon size={24} />
                  </div>
                )}
              </div>
            ) : (
              <div className="ve-hero-wf">
                <div className="ve-wf-col">
                  <span style={{ width: '32%', height: 10 }} />
                  <span style={{ width: '78%', height: 26 }} />
                  <span style={{ width: '58%', height: 14 }} />
                  <span style={{ width: '42%', height: 30, borderRadius: 6 }} />
                </div>
                <div className="ve-img-placeholder">
                  <ImageIcon size={26} />
                </div>
              </div>
            )}
          </div>

          {/* Category Rail */}
          <div
            className={previewClass('categories', 've-cat-rail-zone')}
            onClick={() => setSelected('categories')}
          >
            <span className="ve-tag">Categories ({categories.length})</span>
            <div className="ve-cat-grid">
              {categories.slice(0, 9).map((c) => {
                const Icon = CATEGORY_ICONS[c.iconKey] || CATEGORY_ICONS.package
                return (
                  <div key={c.id} className="ve-cat-chip">
                    {c.icons8 ? <img src={photo(c.icons8, 60)} alt="" /> : <Icon size={16} />}
                    <span>{c.name}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 4 Promo Grid Cards (Yellow #ffc91f & Blue #465ff0 preserved) */}
          <div className="ve-promo-grid">
            <div
              className={previewClass('promo-yellow', 've-promo-card is-yellow')}
              onClick={() => setSelected('promo-yellow')}
            >
              <span className="ve-tag">Yellow Card</span>
              {yellowObj.title || yellowObj.image ? (
                <div className="ve-promo-filled">
                  {yellowObj.kicker && <small>{yellowObj.kicker}</small>}
                  <h3>{yellowObj.title}</h3>
                  {yellowObj.description && <p>{yellowObj.description}</p>}
                  {yellowObj.ctaLabel && <span className="ve-mini-btn">{yellowObj.ctaLabel}</span>}
                  {yellowObj.image && <img src={photo(yellowObj.image, 300)} alt="" />}
                </div>
              ) : (
                <div className="ve-wf-col on-yellow">
                  <span style={{ width: '45%', height: 9 }} />
                  <span style={{ width: '75%', height: 22 }} />
                  <span style={{ width: '60%', height: 11 }} />
                  <span style={{ width: 96, height: 26, marginTop: 'auto' }} />
                </div>
              )}
            </div>

            <div
              className={previewClass('promo-blue', 've-promo-card is-blue')}
              onClick={() => setSelected('promo-blue')}
            >
              <span className="ve-tag">Blue Card</span>
              {blueObj.title || blueObj.image ? (
                <div className="ve-promo-filled">
                  {blueObj.kicker && <small>{blueObj.kicker}</small>}
                  <h3>{blueObj.title}</h3>
                  {blueObj.description && <p>{blueObj.description}</p>}
                  {blueObj.ctaLabel && <span className="ve-mini-btn">{blueObj.ctaLabel}</span>}
                  {blueObj.image && <img src={photo(blueObj.image, 300)} alt="" />}
                </div>
              ) : (
                <div className="ve-wf-col on-dark">
                  <span style={{ width: '45%', height: 9 }} />
                  <span style={{ width: '75%', height: 22 }} />
                  <span style={{ width: '60%', height: 11 }} />
                  <span style={{ width: 96, height: 26, marginTop: 'auto' }} />
                </div>
              )}
            </div>

            <div className="ve-promo-stack">
              <div
                className={previewClass('promo-top', 've-promo-card is-dark')}
                onClick={() => setSelected('promo-top')}
              >
                <span className="ve-tag">Top Dark</span>
                {topDarkObj.title || topDarkObj.image ? (
                  <div className="ve-promo-filled">
                    {topDarkObj.kicker && <small>{topDarkObj.kicker}</small>}
                    <h4>{topDarkObj.title}</h4>
                    {topDarkObj.image && <img src={photo(topDarkObj.image, 240)} alt="" />}
                  </div>
                ) : (
                  <div className="ve-wf-col on-dark">
                    <span style={{ width: '45%', height: 8 }} />
                    <span style={{ width: '70%', height: 16 }} />
                  </div>
                )}
              </div>

              <div
                className={previewClass('promo-bottom', 've-promo-card is-dark')}
                onClick={() => setSelected('promo-bottom')}
              >
                <span className="ve-tag">Bottom Dark</span>
                {btmDarkObj.title || btmDarkObj.image ? (
                  <div className="ve-promo-filled">
                    {btmDarkObj.kicker && <small>{btmDarkObj.kicker}</small>}
                    <h4>{btmDarkObj.title}</h4>
                    {btmDarkObj.image && <img src={photo(btmDarkObj.image, 240)} alt="" />}
                  </div>
                ) : (
                  <div className="ve-wf-col on-dark">
                    <span style={{ width: '45%', height: 8 }} />
                    <span style={{ width: '70%', height: 16 }} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Deals & Catalog Summary Strips */}
          <div className="ve-two-col">
            <div
              className={previewClass('deals', 've-section-box')}
              onClick={() => setSelected('deals')}
            >
              <span className="ve-tag">Deals &amp; Newsletter</span>
              <strong>{siteContent.dealsTitle || 'Deals of the month'}</strong>
              <small>Newsletter: {siteContent.newsletterTitle || 'Subscribe to our newsletter'}</small>
            </div>
            <div
              className={previewClass('catalog', 've-section-box')}
              onClick={() => setSelected('catalog')}
            >
              <span className="ve-tag">Product Catalog Grid</span>
              <strong>{siteContent.catalogTitle || 'Shop all parts'}</strong>
              <small>{activeProducts.length} active SKUs rendered in 4-col grid</small>
            </div>
          </div>

          {/* Workshop Spotlight */}
          <div
            className={previewClass('workshop', 've-workshop-zone')}
            onClick={() => setSelected('workshop')}
          >
            <span className="ve-tag">Workshop Banner</span>
            {workshopObj.title || workshopObj.image ? (
              <div className="ve-hero-filled">
                <div>
                  {workshopObj.eyebrow && <small>{workshopObj.eyebrow}</small>}
                  <h3>{workshopObj.title}</h3>
                  {workshopObj.description && <p>{workshopObj.description}</p>}
                </div>
                {workshopObj.image && <img src={photo(workshopObj.image, 360)} alt="" className="ve-workshop-img" />}
              </div>
            ) : (
              <div className="ve-wf-col on-dark">
                <span style={{ width: '28%', height: 9 }} />
                <span style={{ width: '58%', height: 20 }} />
                <span style={{ width: '46%', height: 11 }} />
              </div>
            )}
          </div>

          {/* Bottom 3 Offer Cards */}
          <div className="ve-bottom-grid">
            {([0, 1, 2] as const).map((idx) => {
              const card = siteContent.bottomBanners[idx]
              const id = `bottom-${idx}` as SectionId
              const toneCls = idx === 0 ? 'is-dark' : idx === 1 ? 'is-red' : 'is-slate'
              return (
                <div
                  key={id}
                  className={previewClass(id, `ve-bottom-card ${toneCls}`)}
                  onClick={() => setSelected(id)}
                >
                  <span className="ve-tag">Bottom Card {idx + 1}</span>
                  {card.headline || card.image ? (
                    <>
                      <small>{card.kicker}</small>
                      <strong>{card.headline}</strong>
                      <span>{card.subline}</span>
                    </>
                  ) : (
                    <div className="ve-wf-col on-dark">
                      <span style={{ width: '45%', height: 8 }} />
                      <span style={{ width: '75%', height: 16 }} />
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Service Strip + Footer */}
          <div
            className={previewClass('service', 've-section-box')}
            onClick={() => setSelected('service')}
          >
            <span className="ve-tag">Service Strip (4 items)</span>
            <div className="ve-service-preview">
              {siteContent.serviceStrip.map((srv, i) => (
                <span key={i}>{srv.title || `Feature ${i + 1}`}</span>
              ))}
            </div>
          </div>

          <div
            className={previewClass('footer', 've-footer-zone')}
            onClick={() => setSelected('footer')}
          >
            <span className="ve-tag">Footer</span>
            <small>{siteContent.footer.tagline || 'Storefront Footer · Brand, Links & Copyright'}</small>
          </div>
        </div>

        {/* Right: Docked Inspector Form */}
        <aside className="erp-card ve-inspector">
          <div className="ve-inspector-head">
            <span>EDITING SECTION</span>
            <h2>{SECTION_LABELS[selected]}</h2>
          </div>

          <div className="erp-field-stack" style={{ marginTop: 14 }}>
            {selected === 'header' && (
              <>
                <label>
                  Theme Accent Color
                  <select
                    value={siteContent.themeAccent}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        themeAccent: e.target.value as SiteContent['themeAccent'],
                      }))
                    }
                  >
                    <option value="blue">AutozPro Blue</option>
                    <option value="red">Racing Red</option>
                    <option value="green">Emerald Green</option>
                  </select>
                </label>
                <div className="erp-field-row">
                  <label>
                    Brand Primary
                    <input
                      value={siteContent.brandMain}
                      onChange={(e) =>
                        onUpdateSiteContent((prev) => ({ ...prev, brandMain: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    Brand Accent
                    <input
                      value={siteContent.brandHighlight}
                      onChange={(e) =>
                        onUpdateSiteContent((prev) => ({ ...prev, brandHighlight: e.target.value }))
                      }
                    />
                  </label>
                </div>
                <label>
                  Top Bar Announcement (optional)
                  <input
                    value={siteContent.toplineAnnouncement}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        toplineAnnouncement: e.target.value,
                      }))
                    }
                    placeholder="Leave blank for currency & language status"
                  />
                </label>
                <label>
                  Search Bar Placeholder
                  <input
                    value={siteContent.searchPlaceholder}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        searchPlaceholder: e.target.value,
                      }))
                    }
                    placeholder="Default localized search placeholder"
                  />
                </label>
              </>
            )}

            {selected === 'marquee' && (
              <label>
                Scrolling Blue Banner Text
                <textarea
                  rows={3}
                  value={siteContent.marqueeText}
                  onChange={(e) =>
                    onUpdateSiteContent((prev) => ({ ...prev, marqueeText: e.target.value }))
                  }
                  placeholder="Enter banner text, or leave blank to auto-stream live uploaded products"
                />
              </label>
            )}

            {selected === 'hero' && (
              <>
                <label>
                  Eyebrow Tag
                  <input
                    value={heroObj.eyebrow}
                    onChange={(e) => updateHero({ eyebrow: e.target.value })}
                    placeholder="e.g. FEATURED COLLECTION"
                  />
                </label>
                <label>
                  Main Headline
                  <input
                    value={heroObj.title}
                    onChange={(e) => updateHero({ title: e.target.value })}
                    placeholder="Hero banner headline"
                  />
                </label>
                <label>
                  Subtitle
                  <input
                    value={heroObj.subtitle}
                    onChange={(e) => updateHero({ subtitle: e.target.value })}
                    placeholder="Subheading text"
                  />
                </label>
                <label>
                  Description
                  <textarea
                    rows={2}
                    value={heroObj.description}
                    onChange={(e) => updateHero({ description: e.target.value })}
                  />
                </label>
                <div className="erp-field-row">
                  <label>
                    CTA Button Label
                    <input
                      value={heroObj.ctaLabel}
                      onChange={(e) => updateHero({ ctaLabel: e.target.value })}
                      placeholder="Shop now"
                    />
                  </label>
                  <label>
                    Round Badge Text
                    <input
                      value={heroObj.badgeMain}
                      onChange={(e) => updateHero({ badgeMain: e.target.value })}
                      placeholder="NEW"
                    />
                  </label>
                </div>
                <span className="erp-label-text">Hero Banner Image</span>
                {renderImageUploader(heroObj.image, (url) => updateHero({ image: url }))}
              </>
            )}

            {selected === 'categories' && (
              <div className="ve-info-box">
                <p>
                  Categories in the searchbar dropdown and homepage rail are managed directly in the
                  <strong> Categories</strong> manager.
                </p>
                <button
                  type="button"
                  className="erp-btn-primary"
                  onClick={onNavigateCategories}
                >
                  Open Categories Manager
                </button>
              </div>
            )}

            {(selected === 'promo-yellow' ||
              selected === 'promo-blue' ||
              selected === 'promo-top' ||
              selected === 'promo-bottom') && (() => {
              const keyMap: Record<
                'promo-yellow' | 'promo-blue' | 'promo-top' | 'promo-bottom',
                keyof SiteContent['promoCards']
              > = {
                'promo-yellow': 'yellow',
                'promo-blue': 'blue',
                'promo-top': 'blackTop',
                'promo-bottom': 'blackBottom',
              }
              const cardKey = keyMap[selected]
              const card = siteContent.promoCards[cardKey]
              return (
                <>
                  <label>
                    Kicker / Eyebrow
                    <input
                      value={card.kicker}
                      onChange={(e) => updatePromo(cardKey, { kicker: e.target.value })}
                      placeholder="Section kicker"
                    />
                  </label>
                  <label>
                    Card Headline
                    <input
                      value={card.title}
                      onChange={(e) => updatePromo(cardKey, { title: e.target.value })}
                      placeholder="Bold card headline"
                    />
                  </label>
                  {(cardKey === 'yellow' || cardKey === 'blue') && (
                    <label>
                      Description
                      <input
                        value={card.description}
                        onChange={(e) => updatePromo(cardKey, { description: e.target.value })}
                        placeholder="Supporting copy"
                      />
                    </label>
                  )}
                  <label>
                    Button Label
                    <input
                      value={card.ctaLabel}
                      onChange={(e) => updatePromo(cardKey, { ctaLabel: e.target.value })}
                      placeholder="Shop category"
                    />
                  </label>
                  <span className="erp-label-text">Card Image</span>
                  {renderImageUploader(card.image, (url) => updatePromo(cardKey, { image: url }))}
                </>
              )
            })()}

            {selected === 'deals' && (
              <>
                <label>
                  Deals Section Heading
                  <input
                    value={siteContent.dealsTitle}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({ ...prev, dealsTitle: e.target.value }))
                    }
                    placeholder="Deals of the month"
                  />
                </label>
                <label>
                  Newsletter Box Heading
                  <input
                    value={siteContent.newsletterTitle}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({ ...prev, newsletterTitle: e.target.value }))
                    }
                    placeholder="Subscribe to our newsletter"
                  />
                </label>
              </>
            )}

            {selected === 'catalog' && (
              <>
                <label>
                  Catalog Section Heading
                  <input
                    value={siteContent.catalogTitle}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({ ...prev, catalogTitle: e.target.value }))
                    }
                    placeholder="Shop all parts"
                  />
                </label>
                <button
                  type="button"
                  className="erp-btn-secondary"
                  onClick={onNavigateProducts}
                >
                  Manage Products Catalog ({activeProducts.length} live)
                </button>
              </>
            )}

            {selected === 'workshop' && (
              <>
                <label>
                  Eyebrow
                  <input
                    value={workshopObj.eyebrow}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        workshop: { ...prev.workshop, eyebrow: e.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  Headline
                  <input
                    value={workshopObj.title}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        workshop: { ...prev.workshop, title: e.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  Description
                  <textarea
                    rows={2}
                    value={workshopObj.description}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        workshop: { ...prev.workshop, description: e.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  CTA Button Label
                  <input
                    value={workshopObj.ctaLabel}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        workshop: { ...prev.workshop, ctaLabel: e.target.value },
                      }))
                    }
                  />
                </label>
                <span className="erp-label-text">Banner Background Image</span>
                {renderImageUploader(workshopObj.image, (url) =>
                  onUpdateSiteContent((prev) => ({
                    ...prev,
                    workshop: { ...prev.workshop, image: url },
                  })),
                )}
              </>
            )}

            {(selected === 'bottom-0' || selected === 'bottom-1' || selected === 'bottom-2') && (() => {
              const idx = Number(selected.split('-')[1]) as 0 | 1 | 2
              const card = siteContent.bottomBanners[idx]
              return (
                <>
                  <label>
                    Kicker
                    <input
                      value={card.kicker}
                      onChange={(e) => updateBottom(idx, { kicker: e.target.value })}
                    />
                  </label>
                  <label>
                    Headline
                    <input
                      value={card.headline}
                      onChange={(e) => updateBottom(idx, { headline: e.target.value })}
                    />
                  </label>
                  <label>
                    Subline
                    <input
                      value={card.subline}
                      onChange={(e) => updateBottom(idx, { subline: e.target.value })}
                    />
                  </label>
                  <label>
                    CTA Label
                    <input
                      value={card.ctaLabel}
                      onChange={(e) => updateBottom(idx, { ctaLabel: e.target.value })}
                    />
                  </label>
                  <span className="erp-label-text">Card Image</span>
                  {renderImageUploader(card.image, (url) => updateBottom(idx, { image: url }))}
                </>
              )
            })()}

            {selected === 'service' && (
              <div className="erp-field-stack">
                {([0, 1, 2, 3] as const).map((idx) => (
                  <div key={idx} className="ve-service-edit-item">
                    <strong>Feature {idx + 1}</strong>
                    <div className="erp-field-row">
                      <input
                        placeholder="Title"
                        value={siteContent.serviceStrip[idx].title}
                        onChange={(e) => updateService(idx, { title: e.target.value })}
                      />
                      <input
                        placeholder="Subtitle"
                        value={siteContent.serviceStrip[idx].subtitle}
                        onChange={(e) => updateService(idx, { subtitle: e.target.value })}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selected === 'footer' && (
              <>
                <label>
                  Footer Tagline
                  <input
                    value={siteContent.footer.tagline}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, tagline: e.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  Support Phone
                  <input
                    value={siteContent.footer.phone}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, phone: e.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  Support Email
                  <input
                    value={siteContent.footer.email}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, email: e.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  Support Hours
                  <input
                    value={siteContent.footer.hours}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, hours: e.target.value },
                      }))
                    }
                  />
                </label>
                <label>
                  Copyright Line
                  <input
                    value={siteContent.footer.copyright}
                    onChange={(e) =>
                      onUpdateSiteContent((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, copyright: e.target.value },
                      }))
                    }
                  />
                </label>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
