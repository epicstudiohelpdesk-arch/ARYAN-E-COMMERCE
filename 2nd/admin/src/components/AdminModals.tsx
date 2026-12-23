import { Package, Truck, X } from 'lucide-react'
import type { Product, Supplier, Transaction } from '../../../shared/data'

export function OrderDetailDrawer({
  transaction,
  onClose,
  onUpdateStatus,
}: {
  transaction: Transaction
  onClose: () => void
  onUpdateStatus: (txId: string, status: Transaction['status']) => void
}) {
  return (
    <div
      className="erp-drawer-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <aside className="erp-drawer" role="dialog" aria-modal="true" aria-label="Order details">
        <div className="erp-drawer-head">
          <div>
            <span>ORDER RECORD</span>
            <h2>{transaction.id}</h2>
          </div>
          <button className="erp-close" onClick={onClose}>
            <X size={17} />
          </button>
        </div>

        <div className="erp-drawer-body">
          <div className="erp-order-status-box">
            <span className={`erp-pill pill-status-${transaction.status.toLowerCase()}`}>
              {transaction.status}
            </span>
            <small>{transaction.date}</small>
          </div>

          <div className="erp-detail-group">
            <h3>Customer</h3>
            <p>
              <strong>{transaction.customer}</strong>
              <span>{transaction.email}</span>
            </p>
          </div>

          <div className="erp-detail-group">
            <h3>Line Items ({transaction.itemsCount})</h3>
            <p>{transaction.itemsSummary}</p>
          </div>

          <div className="erp-detail-group">
            <h3>Payment Summary</h3>
            <div className="erp-summary-line">
              <span>Method</span>
              <b>{transaction.paymentMethod}</b>
            </div>
            <div className="erp-summary-line total">
              <span>Total Charged</span>
              <strong>${transaction.total.toFixed(2)}</strong>
            </div>
          </div>

          <div className="erp-detail-group">
            <h3>Fulfillment Actions</h3>
            <div className="erp-drawer-actions">
              {transaction.status === 'Paid' && (
                <button
                  className="erp-btn-primary"
                  onClick={() => onUpdateStatus(transaction.id, 'Processing')}
                >
                  <Package size={15} /> Mark as Processing
                </button>
              )}
              {(transaction.status === 'Paid' || transaction.status === 'Processing') && (
                <button
                  className="erp-btn-primary"
                  onClick={() => onUpdateStatus(transaction.id, 'Shipped')}
                >
                  <Truck size={15} /> Mark as Shipped
                </button>
              )}
              {transaction.status !== 'Refunded' && (
                <button
                  className="erp-btn-danger"
                  onClick={() => onUpdateStatus(transaction.id, 'Refunded')}
                >
                  Issue Full Refund
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}

export function SupplierModal({
  supName,
  setSupName,
  supContact,
  setSupContact,
  supEmail,
  setSupEmail,
  supLead,
  setSupLead,
  supCountry,
  setSupCountry,
  supSpecialty,
  setSupSpecialty,
  onClose,
  onSubmit,
}: {
  supName: string
  setSupName: (v: string) => void
  supContact: string
  setSupContact: (v: string) => void
  supEmail: string
  setSupEmail: (v: string) => void
  supLead: string
  setSupLead: (v: string) => void
  supCountry: string
  setSupCountry: (v: string) => void
  supSpecialty: string
  setSupSpecialty: (v: string) => void
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
}) {
  return (
    <div
      className="erp-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="erp-modal" role="dialog" aria-modal="true">
        <div className="erp-modal-head">
          <div>
            <span>PROCUREMENT</span>
            <h2>Add Verified Supplier</h2>
          </div>
          <button className="erp-close" onClick={onClose}>
            <X size={17} />
          </button>
        </div>
        <form className="erp-modal-form" onSubmit={onSubmit}>
          <label className="span-2">
            Company Name *
            <input
              required
              value={supName}
              onChange={(e) => setSupName(e.target.value)}
              placeholder="e.g. Brembo North America"
            />
          </label>
          <label>
            Contact Name
            <input
              value={supContact}
              onChange={(e) => setSupContact(e.target.value)}
              placeholder="Alex Morgan"
            />
          </label>
          <label>
            Lead Time (Days)
            <input
              type="number"
              min="1"
              value={supLead}
              onChange={(e) => setSupLead(e.target.value)}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={supEmail}
              onChange={(e) => setSupEmail(e.target.value)}
              placeholder="orders@vendor.com"
            />
          </label>
          <label>
            Region
            <input value={supCountry} onChange={(e) => setSupCountry(e.target.value)} />
          </label>
          <label className="span-2">
            Specialty
            <input
              value={supSpecialty}
              onChange={(e) => setSupSpecialty(e.target.value)}
              placeholder="Performance Braking & Calipers"
            />
          </label>
          <div className="erp-modal-foot span-2">
            <button type="button" className="erp-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="erp-btn-primary">
              Save Supplier
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function PurchaseOrderModal({
  products,
  suppliers,
  poProductId,
  setPoProductId,
  poSupplierId,
  setPoSupplierId,
  poQty,
  setPoQty,
  onClose,
  onSubmit,
}: {
  products: Product[]
  suppliers: Supplier[]
  poProductId: number
  setPoProductId: (v: number) => void
  poSupplierId: string
  setPoSupplierId: (v: string) => void
  poQty: string
  setPoQty: (v: string) => void
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
}) {
  const selectedProd = products.find((p) => p.id === poProductId)
  const qtyNum = Math.max(0, parseInt(poQty, 10) || 0)
  const estTotal = selectedProd ? qtyNum * selectedProd.costPrice : 0

  return (
    <div
      className="erp-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="erp-modal" role="dialog" aria-modal="true">
        <div className="erp-modal-head">
          <div>
            <span>REPLENISHMENT</span>
            <h2>Issue Purchase Order</h2>
          </div>
          <button className="erp-close" onClick={onClose}>
            <X size={17} />
          </button>
        </div>
        <form className="erp-modal-form" onSubmit={onSubmit}>
          <label className="span-2">
            Product SKU
            <select
              value={poProductId}
              onChange={(e) => {
                const nextId = Number(e.target.value)
                setPoProductId(nextId)
                const match = products.find((p) => p.id === nextId)
                if (match) setPoSupplierId(match.supplierId)
              }}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name} (On hand: {p.stock})
                </option>
              ))}
            </select>
          </label>
          <label className="span-2">
            Supplier
            <select value={poSupplierId} onChange={(e) => setPoSupplierId(e.target.value)}>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.leadTimeDays}d lead)
                </option>
              ))}
            </select>
          </label>
          <label>
            Order Quantity
            <input
              type="number"
              min="1"
              required
              value={poQty}
              onChange={(e) => setPoQty(e.target.value)}
            />
          </label>
          <div className="po-estimate-box">
            <span>EST. PO TOTAL</span>
            <strong>${estTotal.toFixed(2)}</strong>
          </div>
          <div className="erp-modal-foot span-2">
            <button type="button" className="erp-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="erp-btn-primary">
              Issue Purchase Order
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
