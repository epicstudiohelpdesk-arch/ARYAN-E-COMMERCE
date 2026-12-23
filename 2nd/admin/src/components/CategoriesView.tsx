import { useRef, useState } from 'react'
import { Edit3, ExternalLink, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import {
  CATEGORY_COLOR_OPTIONS,
  CATEGORY_ICONS,
  CATEGORY_ICON_OPTIONS,
  photo,
  type CategoryIconKey,
  type CategoryItem,
  type Product,
} from '../../../shared/data'
import { uploadProductImage } from '../../../shared/useStoreSync'

type CategoriesViewProps = {
  categories: CategoryItem[]
  products: Product[]
  onBackToStore: (hash?: string) => void
  onCreateCategory: (cat: Omit<CategoryItem, 'id' | 'count'>) => void
  onUpdateCategory: (cat: CategoryItem, previousName: string) => void
  onDeleteCategory: (id: string) => void
  notify: (message: string) => void
}

export function CategoriesView({
  categories,
  products,
  onBackToStore,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  notify,
}: CategoriesViewProps) {
  const [editing, setEditing] = useState<CategoryItem | null>(null)
  const [name, setName] = useState('')
  const [color, setColor] = useState('blue')
  const [iconKey, setIconKey] = useState<CategoryIconKey>('package')
  const [icons8, setIcons8] = useState(CATEGORY_ICON_OPTIONS[9].icons8)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const resetForm = () => {
    setEditing(null)
    setName('')
    setColor('blue')
    setIconKey('package')
    setIcons8(CATEGORY_ICON_OPTIONS[9].icons8)
  }

  const startEdit = (cat: CategoryItem) => {
    setEditing(cat)
    setName(cat.name)
    setColor(cat.color)
    setIconKey(cat.iconKey || 'package')
    setIcons8(cat.icons8)
  }

  const handleImageUpload = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      notify('Please upload an image file (PNG, JPG, WebP)')
      return
    }
    setUploading(true)
    try {
      const url = await uploadProductImage(file)
      setIcons8(url)
      notify(`Uploaded icon "${file.name}"`)
    } catch {
      notify('Failed to upload category icon')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) return
    if (editing) {
      onUpdateCategory(
        { ...editing, name: cleanName, color, iconKey, icons8: icons8.trim() || CATEGORY_ICON_OPTIONS[0].icons8 },
        editing.name,
      )
    } else {
      onCreateCategory({
        name: cleanName,
        color,
        iconKey,
        icons8: icons8.trim() || CATEGORY_ICON_OPTIONS[9].icons8,
      })
    }
    resetForm()
  }

  return (
    <div className="erp-stack">
      <div className="erp-page-head">
        <div>
          <h1>Storefront Categories</h1>
          <p>
            Upload custom category icons, add new categories, or rename existing ones · syncs live to
            the searchbar dropdown and category rail
          </p>
        </div>
        <div className="erp-head-actions">
          <button className="erp-btn-secondary" onClick={() => onBackToStore('#category-rail')}>
            <ExternalLink size={15} /> View Storefront
          </button>
          {editing && (
            <button className="erp-btn-secondary" onClick={resetForm}>
              <X size={15} /> New Category
            </button>
          )}
        </div>
      </div>

      <div className="erp-editor-grid">
        {/* Left: Live Categories List */}
        <section className="erp-card erp-card-table">
          <div className="erp-toolbar">
            <strong style={{ fontSize: 13 }}>Active Categories ({categories.length})</strong>
            <span className="erp-count-note">Click Edit to update icon or name</span>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Tone</th>
                  <th className="num">Linked SKUs</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => {
                  const FallbackIcon = CATEGORY_ICONS[cat.iconKey] || CATEGORY_ICONS.package
                  const skuCount = products.filter(
                    (p) => p.category.toLowerCase() === cat.name.toLowerCase(),
                  ).length
                  return (
                    <tr key={cat.id}>
                      <td>
                        <div className="erp-prod-cell">
                          <span className={`cat-preview-tile tone-${cat.color}`}>
                            {cat.icons8 ? (
                              <img src={photo(cat.icons8, 120)} alt="" />
                            ) : (
                              <FallbackIcon size={20} />
                            )}
                          </span>
                          <div>
                            <b>{cat.name}</b>
                            <span className="mono">{cat.id}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="erp-margin-tag" style={{ textTransform: 'capitalize' }}>
                          {cat.color}
                        </span>
                      </td>
                      <td className="num mono-bold">{skuCount}</td>
                      <td className="num">
                        <div className="erp-row-btns">
                          <button
                            title={`Edit ${cat.name}`}
                            aria-label={`Edit ${cat.name}`}
                            onClick={() => startEdit(cat)}
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            className="danger"
                            title={`Delete ${cat.name}`}
                            aria-label={`Delete ${cat.name}`}
                            onClick={() => {
                              if (editing?.id === cat.id) resetForm()
                              onDeleteCategory(cat.id)
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: 28, color: '#6b7280' }}>
                      No categories yet. Add one on the right to display it on the storefront.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Category Upload / Editor Form */}
        <form className="erp-card" onSubmit={handleSubmit}>
          <h2 className="erp-section-title">
            {editing ? `Edit “${editing.name}”` : 'Upload / Add Category'}
          </h2>
          <div className="erp-field-stack">
            <label>
              Category Name *
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Turbo & Exhaust"
              />
            </label>

            <div className="erp-field-row">
              <label>
                Tile Accent Color
                <select value={color} onChange={(e) => setColor(e.target.value)}>
                  {CATEGORY_COLOR_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Fallback Icon Symbol
                <select
                  value={iconKey}
                  onChange={(e) => setIconKey(e.target.value as CategoryIconKey)}
                >
                  {CATEGORY_ICON_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <span className="erp-label-text" style={{ marginBottom: 6 }}>
                Category Icon / Photo
              </span>
              <div
                className="erp-upload-dropzone"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  handleImageUpload(e.dataTransfer.files)
                }}
                onClick={() => fileRef.current?.click()}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleImageUpload(e.target.files)}
                />
                {icons8 ? (
                  <img
                    src={photo(icons8, 120)}
                    alt="Category icon preview"
                    style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'contain', background: '#fff', padding: 3 }}
                  />
                ) : (
                  <ImagePlus size={20} />
                )}
                <div>
                  <strong>
                    {uploading ? 'Uploading icon...' : 'Upload custom icon / image'}
                  </strong>
                  <span>PNG, SVG, JPG, or WebP from your computer</span>
                </div>
              </div>
            </div>

            <div>
              <span className="erp-label-text" style={{ marginBottom: 6 }}>
                Or Choose Icon Preset
              </span>
              <div className="erp-preset-grid">
                {CATEGORY_ICON_OPTIONS.slice(0, 8).map((opt) => (
                  <button
                    type="button"
                    key={opt.key}
                    className={icons8 === opt.icons8 ? 'is-selected' : ''}
                    onClick={() => {
                      setIconKey(opt.key)
                      setIcons8(opt.icons8)
                    }}
                  >
                    <img
                      src={opt.icons8}
                      alt=""
                      style={{ height: 28, width: 28, objectFit: 'contain' }}
                    />
                    <span>{opt.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            <label>
              Icon / Image URL
              <input
                value={icons8}
                onChange={(e) => setIcons8(e.target.value)}
                placeholder="https://... or /__uploads/..."
              />
            </label>

            <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
              {editing && (
                <button type="button" className="erp-btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
              <button type="submit" className="erp-btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                <Plus size={16} />
                {editing ? 'Update Category Live' : 'Publish Category Live'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
