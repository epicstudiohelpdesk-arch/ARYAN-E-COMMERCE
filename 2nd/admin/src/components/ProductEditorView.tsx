import { useRef, useState } from 'react'
import { ArrowLeft, ExternalLink, ImagePlus, UploadCloud } from 'lucide-react'
import {
  STOREFRONT_PLACEMENTS,
  imagePresets,
  photo,
  type CategoryItem,
  type Product,
  type ProductStatus,
  type StorefrontPlacement,
  type Supplier,
} from '../../../shared/data'
import { uploadProductImage } from '../../../shared/useStoreSync'
import { productCategories } from '../types'

type ProductEditorViewProps = {
  editingProduct: Product | null
  categories: CategoryItem[]
  suppliers: Supplier[]
  formName: string
  setFormName: (v: string) => void
  formSku: string
  setFormSku: (v: string) => void
  formCategory: string
  setFormCategory: (v: string) => void
  formFit: string
  setFormFit: (v: string) => void
  formPrice: string
  setFormPrice: (v: string) => void
  formOldPrice: string
  setFormOldPrice: (v: string) => void
  formCostPrice: string
  setFormCostPrice: (v: string) => void
  formStock: string
  setFormStock: (v: string) => void
  formReorder: string
  setFormReorder: (v: string) => void
  formSupplierId: string
  setFormSupplierId: (v: string) => void
  formBin: string
  setFormBin: (v: string) => void
  formBadge: string
  setFormBadge: (v: string) => void
  formPlacement: StorefrontPlacement
  setFormPlacement: (v: StorefrontPlacement) => void
  formImage: string
  setFormImage: (v: string) => void
  formStatus: ProductStatus
  setFormStatus: (v: ProductStatus) => void
  formDesc: string
  setFormDesc: (v: string) => void
  onSubmit: (e: React.FormEvent, openStorefrontAfter?: boolean) => void
  onCancel: () => void
  notify: (message: string) => void
}

export function ProductEditorView(props: ProductEditorViewProps) {
  const [uploadingImage, setUploadingImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const retailNum = parseFloat(props.formPrice) || 0
  const oldNum = parseFloat(props.formOldPrice) || 0
  const costNum = parseFloat(props.formCostPrice) || 0
  const profit = retailNum - costNum
  const marginPct = retailNum > 0 ? Math.round((profit / retailNum) * 100) : 0
  const markupPct = costNum > 0 ? Math.round((profit / costNum) * 100) : 0
  const discountPct = oldNum > retailNum && oldNum > 0 ? Math.round(((oldNum - retailNum) / oldNum) * 100) : 0
  const categoryOptions = Array.from(
    new Set([...props.categories.map((c) => c.name), ...productCategories]),
  )

  const handleImageFiles = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      props.notify('Please select an image file (PNG, JPG, WebP)')
      return
    }
    setUploadingImage(true)
    try {
      const uploadedUrl = await uploadProductImage(file)
      props.setFormImage(uploadedUrl)
      props.notify(`Uploaded image "${file.name}"`)
    } catch {
      props.notify('Failed to read uploaded image')
    } finally {
      setUploadingImage(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <form className="erp-stack" onSubmit={(e) => props.onSubmit(e, false)}>
      <div className="erp-page-head">
        <div className="erp-editor-title">
          <button type="button" className="erp-back-btn" onClick={props.onCancel}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1>{props.editingProduct ? props.editingProduct.name : 'Add New Product'}</h1>
            <p>
              {props.editingProduct
                ? `Editing SKU ${props.editingProduct.sku} · Changes sync immediately to storefront`
                : 'Configure pricing, image upload, and stock to publish directly to AutozPro storefront'}
            </p>
          </div>
        </div>
        <div className="erp-head-actions">
          <button type="button" className="erp-btn-secondary" onClick={props.onCancel}>
            Discard
          </button>
          <button
            type="button"
            className="erp-btn-secondary"
            onClick={(e) => {
              const form = e.currentTarget.closest('form')
              if (form && !form.reportValidity()) return
              props.onSubmit(e as unknown as React.FormEvent, true)
            }}
          >
            <ExternalLink size={15} />
            {props.editingProduct ? 'Save & View Live' : 'Publish & View Live'}
          </button>
          <button type="submit" className="erp-btn-primary">
            <UploadCloud size={16} />
            {props.editingProduct ? 'Save Changes' : 'Publish Product'}
          </button>
        </div>
      </div>

      <div className="erp-editor-grid">
        <div className="erp-editor-col">
          <section className="erp-card">
            <h2 className="erp-section-title">General Information</h2>
            <div className="erp-field-stack">
              <label>
                Product Title *
                <input
                  required
                  value={props.formName}
                  onChange={(e) => props.setFormName(e.target.value)}
                  placeholder="e.g. Brembo® GT Cross-Drilled Front Rotor Pair"
                />
              </label>
              <div className="erp-field-row">
                <label>
                  SKU *
                  <input
                    required
                    value={props.formSku}
                    onChange={(e) => props.setFormSku(e.target.value)}
                  />
                </label>
                <label>
                  Fitment Specification
                  <input
                    value={props.formFit}
                    onChange={(e) => props.setFormFit(e.target.value)}
                    placeholder="e.g. Front axle · Direct OEM replacement"
                  />
                </label>
              </div>
              <label>
                Product Description
                <textarea
                  rows={4}
                  value={props.formDesc}
                  onChange={(e) => props.setFormDesc(e.target.value)}
                  placeholder="Technical specifications, materials, and compatibility notes..."
                />
              </label>
            </div>
          </section>

          <section className="erp-card">
            <h2 className="erp-section-title">Media &amp; Storefront Image</h2>
            <div className="erp-media-editor">
              <div className="erp-media-preview">
                <img src={photo(props.formImage || imagePresets[0].id, 400)} alt="Preview" />
                <span>Live Storefront Preview</span>
              </div>
              <div className="erp-media-controls">
                <div
                  className="erp-upload-dropzone"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    handleImageFiles(e.dataTransfer.files)
                  }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => handleImageFiles(e.target.files)}
                  />
                  <ImagePlus size={20} />
                  <div>
                    <strong>
                      {uploadingImage ? 'Uploading & optimizing image...' : 'Upload product photo from device'}
                    </strong>
                    <span>Drag & drop PNG, JPG, or WebP here, or click to browse</span>
                  </div>
                </div>

                <span className="erp-label-text">Or Pick Automotive Preset</span>
                <div className="erp-preset-grid">
                  {imagePresets.map((preset) => (
                    <button
                      type="button"
                      key={preset.id}
                      className={props.formImage === preset.id ? 'is-selected' : ''}
                      onClick={() => props.setFormImage(preset.id)}
                    >
                      <img src={photo(preset.id, 100)} alt="" />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
                <label>
                  Or Paste Image URL / Unsplash ID
                  <input
                    value={props.formImage}
                    onChange={(e) => props.setFormImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                  />
                </label>
              </div>
            </div>
          </section>
        </div>

        <div className="erp-editor-col">
          <section className="erp-card">
            <h2 className="erp-section-title">Publishing &amp; Organization</h2>
            <div className="erp-field-stack">
              <label>
                Storefront Visibility
                <select
                  value={props.formStatus}
                  onChange={(e) => props.setFormStatus(e.target.value as ProductStatus)}
                >
                  <option value="Active">Active (Live on Storefront)</option>
                  <option value="Draft">Draft (Hidden from Storefront)</option>
                </select>
              </label>
              <label>
                Storefront Display Position
                <select
                  value={props.formPlacement}
                  onChange={(e) => props.setFormPlacement(e.target.value as StorefrontPlacement)}
                >
                  {STOREFRONT_PLACEMENTS.map((pos) => (
                    <option key={pos.id} value={pos.id}>
                      {pos.label}
                    </option>
                  ))}
                </select>
                <span className="erp-placement-hint">
                  {
                    (
                      STOREFRONT_PLACEMENTS.find((p) => p.id === props.formPlacement) ||
                      STOREFRONT_PLACEMENTS[0]
                    ).where
                  }
                </span>
              </label>
              <label>
                Category
                <select
                  value={props.formCategory}
                  onChange={(e) => props.setFormCategory(e.target.value)}
                >
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Promo Badge {discountPct > 0 ? `(Compare-at −${discountPct}% off)` : '(optional)'}
                <div className="erp-badge-row">
                  <input
                    value={props.formBadge}
                    onChange={(e) => props.setFormBadge(e.target.value)}
                    placeholder="NEW, POPULAR, DEAL, −20%"
                  />
                  {discountPct > 0 && (
                    <button
                      type="button"
                      className="erp-btn-ghost"
                      onClick={() => props.setFormBadge(`−${discountPct}%`)}
                    >
                      Use −{discountPct}%
                    </button>
                  )}
                </div>
              </label>
            </div>
          </section>

          <section className="erp-card">
            <h2 className="erp-section-title">Pricing &amp; Unit Economics</h2>
            <div className="erp-field-stack">
              <div className="erp-field-row">
                <label>
                  Retail Price ($) *
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={props.formPrice}
                    onChange={(e) => props.setFormPrice(e.target.value)}
                  />
                </label>
                <label>
                  Compare-at ($)
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={props.formOldPrice}
                    onChange={(e) => props.setFormOldPrice(e.target.value)}
                  />
                </label>
              </div>
              <label>
                Supplier Cost per Unit ($) *
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={props.formCostPrice}
                  onChange={(e) => props.setFormCostPrice(e.target.value)}
                />
              </label>

              <div className="erp-economics-strip">
                <div>
                  <span>Profit</span>
                  <b>${profit.toFixed(2)}</b>
                </div>
                <div>
                  <span>Gross Margin</span>
                  <b className={marginPct >= 30 ? 'text-green' : 'text-amber'}>{marginPct}%</b>
                </div>
                <div>
                  <span>Markup</span>
                  <b>{markupPct}%</b>
                </div>
              </div>
            </div>
          </section>

          <section className="erp-card">
            <h2 className="erp-section-title">Inventory &amp; Sourcing</h2>
            <div className="erp-field-stack">
              <label>
                Primary Supplier
                <select
                  value={props.formSupplierId}
                  onChange={(e) => props.setFormSupplierId(e.target.value)}
                >
                  <option value="direct">In-House / Direct Sourcing</option>
                  {props.suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <div className="erp-field-row">
                <label>
                  Initial Stock
                  <input
                    type="number"
                    min="0"
                    required
                    value={props.formStock}
                    onChange={(e) => props.setFormStock(e.target.value)}
                  />
                </label>
                <label>
                  Reorder Threshold
                  <input
                    type="number"
                    min="1"
                    required
                    value={props.formReorder}
                    onChange={(e) => props.setFormReorder(e.target.value)}
                  />
                </label>
              </div>
              <label>
                Warehouse Bin Location
                <input
                  value={props.formBin}
                  onChange={(e) => props.setFormBin(e.target.value)}
                  placeholder="e.g. A-12-B"
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </form>
  )
}
