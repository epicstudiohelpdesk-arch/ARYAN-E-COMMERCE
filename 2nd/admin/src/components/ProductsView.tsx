import { Copy, Edit3, ExternalLink, Eye, EyeOff, Plus, SlidersHorizontal, Trash2 } from 'lucide-react'
import { STOREFRONT_PLACEMENTS, photo, type CategoryItem, type Product, type ProductStatus } from '../../../shared/data'
import { productCategories } from '../types'

type ProductsViewProps = {
  allCount: number
  activeCount: number
  categories: CategoryItem[]
  filteredProducts: Product[]
  categoryFilter: string
  setCategoryFilter: (cat: string) => void
  statusFilter: 'All' | ProductStatus
  setStatusFilter: (st: 'All' | ProductStatus) => void
  onBackToStore: (hash?: string) => void
  onNewProduct: () => void
  onEditProduct: (product: Product) => void
  onDuplicateProduct: (product: Product) => void
  onUpdateProduct: (product: Product) => void
  onAdjustStock: (id: number, delta: number) => void
  onDeleteProduct: (id: number) => void
}

export function ProductsView({
  allCount,
  activeCount,
  categories,
  filteredProducts,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
  onBackToStore,
  onNewProduct,
  onEditProduct,
  onDuplicateProduct,
  onUpdateProduct,
  onAdjustStock,
  onDeleteProduct,
}: ProductsViewProps) {
  return (
    <div className="erp-stack">
      <div className="erp-page-head">
        <div>
          <h1>Products Catalog</h1>
          <p>
            {activeCount} active products live on the storefront · {allCount - activeCount} drafts
          </p>
        </div>
        <div className="erp-head-actions">
          <button className="erp-btn-secondary" onClick={() => onBackToStore('#catalogue')}>
            <ExternalLink size={15} /> View Storefront
          </button>
          <button className="erp-btn-primary" onClick={onNewProduct}>
            <Plus size={16} /> Upload Product
          </button>
        </div>
      </div>

      <section className="erp-card erp-card-table">
        <div className="erp-toolbar">
          <div className="erp-toolbar-filters">
            <SlidersHorizontal size={15} className="muted-icon" />
            <select
              aria-label="Filter category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories ({allCount})</option>
              {Array.from(new Set([...categories.map((c) => c.name), ...productCategories])).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="erp-segmented">
              {(['All', 'Active', 'Draft'] as const).map((s) => (
                <button
                  key={s}
                  className={statusFilter === s ? 'is-active' : ''}
                  onClick={() => setStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <span className="erp-count-note">Showing {filteredProducts.length} SKUs</span>
        </div>

        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Position</th>
                <th className="num">Cost</th>
                <th className="num">Retail</th>
                <th className="num">Margin</th>
                <th className="num">Stock</th>
                <th>Visibility</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const margin =
                  product.price > 0
                    ? Math.round(((product.price - product.costPrice) / product.price) * 100)
                    : 0
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="erp-prod-cell">
                        <img src={photo(product.image, 120)} alt="" />
                        <div>
                          <b>{product.name}</b>
                          <span>{product.fit}</span>
                        </div>
                      </div>
                    </td>
                    <td className="mono">{product.sku}</td>
                    <td>{product.category}</td>
                    <td>
                      <span className="erp-margin-tag">
                        {
                          (
                            STOREFRONT_PLACEMENTS.find(
                              (pos) => pos.id === (product.placement || 'auto'),
                            ) || STOREFRONT_PLACEMENTS[0]
                          ).shortLabel
                        }
                      </span>
                    </td>
                    <td className="num mono">${product.costPrice.toFixed(2)}</td>
                    <td className="num mono-bold">${product.price.toFixed(2)}</td>
                    <td className="num">
                      <span className="erp-margin-tag">{margin}%</span>
                    </td>
                    <td className="num">
                      <div className="erp-stock-inline">
                        <button
                          type="button"
                          title="Decrease stock by 1"
                          onClick={() => onAdjustStock(product.id, -1)}
                        >
                          −
                        </button>
                        <span
                          className={`erp-pill ${
                            product.stock === 0
                              ? 'pill-red'
                              : product.stock <= product.reorderLevel
                                ? 'pill-amber'
                                : 'pill-green'
                          }`}
                        >
                          {product.stock}
                        </span>
                        <button
                          type="button"
                          title="Increase stock by 5"
                          onClick={() => onAdjustStock(product.id, 5)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        className={`erp-vis-toggle ${
                          product.status === 'Active' ? 'is-live' : 'is-draft'
                        }`}
                        onClick={() =>
                          onUpdateProduct({
                            ...product,
                            status: product.status === 'Active' ? 'Draft' : 'Active',
                          })
                        }
                      >
                        {product.status === 'Active' ? (
                          <>
                            <Eye size={13} /> Live
                          </>
                        ) : (
                          <>
                            <EyeOff size={13} /> Draft
                          </>
                        )}
                      </button>
                    </td>
                    <td className="num">
                      <div className="erp-row-btns">
                        <button
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => onEditProduct(product)}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          title="Duplicate as Draft"
                          aria-label={`Duplicate ${product.name}`}
                          onClick={() => onDuplicateProduct(product)}
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          className="danger"
                          title="Delete product"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => onDeleteProduct(product.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
