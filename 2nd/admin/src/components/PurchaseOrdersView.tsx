import { Check, Plus, RefreshCw } from 'lucide-react'
import type { Product, PurchaseOrder, Supplier } from '../../../shared/data'

type PurchaseOrdersViewProps = {
  filteredPOs: PurchaseOrder[]
  products: Product[]
  suppliers: Supplier[]
  poFilter: 'All' | PurchaseOrder['status']
  setPoFilter: (f: 'All' | PurchaseOrder['status']) => void
  onOpenNewPO: () => void
  onAdvancePO: (poId: string) => void
}

export function PurchaseOrdersView({
  filteredPOs,
  products,
  suppliers,
  poFilter,
  setPoFilter,
  onOpenNewPO,
  onAdvancePO,
}: PurchaseOrdersViewProps) {
  return (
    <div className="erp-stack">
      <div className="erp-page-head">
        <div>
          <h1>Purchase Orders</h1>
          <p>Receiving a PO automatically increments live warehouse stock</p>
        </div>
        <button className="erp-btn-primary" onClick={onOpenNewPO}>
          <Plus size={16} /> Create Purchase Order
        </button>
      </div>

      <section className="erp-card erp-card-table">
        <div className="erp-toolbar">
          <div className="erp-segmented">
            {(['All', 'Ordered', 'In Transit', 'Received'] as const).map((st) => (
              <button
                key={st}
                className={poFilter === st ? 'is-active' : ''}
                onClick={() => setPoFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
          <span className="erp-count-note">{filteredPOs.length} purchase orders</span>
        </div>

        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>PO #</th>
                <th>Issued</th>
                <th>Supplier</th>
                <th>Product</th>
                <th className="num">Qty</th>
                <th className="num">Unit Cost</th>
                <th className="num">Total Spend</th>
                <th>Status</th>
                <th className="num">Workflow</th>
              </tr>
            </thead>
            <tbody>
              {filteredPOs.map((po) => {
                const sup = suppliers.find((s) => s.id === po.supplierId)
                const prod = products.find((p) => p.id === po.productId)
                return (
                  <tr key={po.id}>
                    <td className="mono-bold">{po.id}</td>
                    <td>{po.createdAt}</td>
                    <td>{sup?.name || 'Supplier'}</td>
                    <td>
                      <b>{prod?.name || `SKU #${po.productId}`}</b>
                      <span className="erp-sub-text mono">{prod?.sku}</span>
                    </td>
                    <td className="num mono">{po.quantity}</td>
                    <td className="num mono">${po.unitCost.toFixed(2)}</td>
                    <td className="num mono-bold">${(po.quantity * po.unitCost).toFixed(2)}</td>
                    <td>
                      <span
                        className={`erp-pill pill-po-${po.status.toLowerCase().replace(' ', '-')}`}
                      >
                        {po.status}
                      </span>
                    </td>
                    <td className="num">
                      {po.status !== 'Received' ? (
                        <button
                          className="erp-btn-secondary"
                          onClick={() => onAdvancePO(po.id)}
                        >
                          <RefreshCw size={13} />
                          {po.status === 'Ordered' ? 'Mark In Transit' : 'Receive Stock'}
                        </button>
                      ) : (
                        <span className="erp-received-note">
                          <Check size={14} /> Received
                        </span>
                      )}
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
