import { PackagePlus } from 'lucide-react'
import { photo, type Product, type Supplier } from '../../../shared/data'

type InventoryViewProps = {
  products: Product[]
  filteredProducts: Product[]
  suppliers: Supplier[]
  totalUnits: number
  inventoryCostValue: number
  lowStockCount: number
  stockFilter: 'all' | 'healthy' | 'low' | 'out'
  setStockFilter: (f: 'all' | 'healthy' | 'low' | 'out') => void
  onAdjustStock: (id: number, delta: number) => void
  onOpenPO: (productId: number, supplierId?: string) => void
}

export function InventoryView({
  products,
  filteredProducts,
  suppliers,
  totalUnits,
  inventoryCostValue,
  lowStockCount,
  stockFilter,
  setStockFilter,
  onAdjustStock,
  onOpenPO,
}: InventoryViewProps) {
  return (
    <div className="erp-stack">
      <div className="erp-page-head">
        <div>
          <h1>Inventory Control</h1>
          <p>Real-time warehouse stock levels, bin tracking, and replenishment</p>
        </div>
        <button
          className="erp-btn-primary"
          onClick={() => onOpenPO(products.find((p) => p.stock <= p.reorderLevel)?.id || products[0]?.id || 1)}
        >
          <PackagePlus size={16} /> Issue Purchase Order
        </button>
      </div>

      <div className="erp-stat-strip">
        <div>
          <span>Total SKUs</span>
          <strong>{products.length}</strong>
        </div>
        <div>
          <span>Total Units On Hand</span>
          <strong>{totalUnits}</strong>
        </div>
        <div>
          <span>Inventory Cost Basis</span>
          <strong>${inventoryCostValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}</strong>
        </div>
        <div>
          <span>Low / Out of Stock</span>
          <strong className="text-amber">{lowStockCount}</strong>
        </div>
      </div>

      <section className="erp-card erp-card-table">
        <div className="erp-toolbar">
          <div className="erp-segmented">
            {(
              [
                ['all', `All (${products.length})`],
                ['healthy', `Healthy (${products.filter((p) => p.stock > p.reorderLevel).length})`],
                ['low', `Low Stock (${products.filter((p) => p.stock > 0 && p.stock <= p.reorderLevel).length})`],
                ['out', `Out of Stock (${products.filter((p) => p.stock === 0).length})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                className={stockFilter === k ? 'is-active' : ''}
                onClick={() => setStockFilter(k)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>SKU &amp; Product</th>
                <th>Bin</th>
                <th>Supplier</th>
                <th className="num">On Hand</th>
                <th className="num">Reorder Pt</th>
                <th className="num">Stock Value</th>
                <th className="num">Adjust Stock</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const sup = suppliers.find((s) => s.id === product.supplierId)
                return (
                  <tr key={`inv-${product.id}`}>
                    <td>
                      <div className="erp-prod-cell">
                        <img src={photo(product.image, 100)} alt="" />
                        <div>
                          <b>{product.name}</b>
                          <span className="mono">{product.sku}</span>
                        </div>
                      </div>
                    </td>
                    <td className="mono">{product.binLocation}</td>
                    <td>{sup?.name || '—'}</td>
                    <td className="num">
                      <span
                        className={`erp-pill ${
                          product.stock === 0
                            ? 'pill-red'
                            : product.stock <= product.reorderLevel
                              ? 'pill-amber'
                              : 'pill-green'
                        }`}
                      >
                        {product.stock} units
                      </span>
                    </td>
                    <td className="num mono">{product.reorderLevel}</td>
                    <td className="num mono-bold">
                      ${(product.stock * product.costPrice).toFixed(2)}
                    </td>
                    <td className="num">
                      <div className="erp-adjust-btns">
                        <button onClick={() => onAdjustStock(product.id, -1)}>−1</button>
                        <button onClick={() => onAdjustStock(product.id, 1)}>+1</button>
                        <button onClick={() => onAdjustStock(product.id, 10)}>+10</button>
                        <button
                          className="po"
                          onClick={() => onOpenPO(product.id, product.supplierId)}
                        >
                          PO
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
