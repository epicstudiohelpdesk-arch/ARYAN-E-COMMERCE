import { Plus, Star } from 'lucide-react'
import type { Product, Supplier } from '../../../shared/data'

type SuppliersViewProps = {
  suppliers: Supplier[]
  products: Product[]
  onOpenNewSupplier: () => void
  onIssuePOForSupplier: (supplierId: string, productId?: number) => void
}

export function SuppliersView({
  suppliers,
  products,
  onOpenNewSupplier,
  onIssuePOForSupplier,
}: SuppliersViewProps) {
  return (
    <div className="erp-stack">
      <div className="erp-page-head">
        <div>
          <h1>Suppliers Directory</h1>
          <p>Verified automotive manufacturers and wholesale sourcing partners</p>
        </div>
        <button className="erp-btn-primary" onClick={onOpenNewSupplier}>
          <Plus size={16} /> Add Supplier
        </button>
      </div>

      <section className="erp-card erp-card-table">
        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Contact</th>
                <th>Region</th>
                <th>Specialty</th>
                <th className="num">Lead Time</th>
                <th className="num">Active SKUs</th>
                <th className="num">Rating</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((sup) => {
                const match = products.find((p) => p.supplierId === sup.id)
                const skuCount = products.filter((p) => p.supplierId === sup.id).length
                return (
                  <tr key={sup.id}>
                    <td>
                      <b>{sup.name}</b>
                      <span className="erp-sub-text">{sup.email}</span>
                    </td>
                    <td>
                      <span>{sup.contactName}</span>
                      <span className="erp-sub-text">{sup.phone}</span>
                    </td>
                    <td>{sup.country}</td>
                    <td>{sup.specialty}</td>
                    <td className="num mono">{sup.leadTimeDays} days</td>
                    <td className="num mono-bold">{skuCount}</td>
                    <td className="num">
                      <span className="erp-rating-pill">
                        <Star size={12} fill="#eab308" color="#eab308" /> {sup.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="num">
                      <button
                        className="erp-btn-secondary"
                        onClick={() => onIssuePOForSupplier(sup.id, match?.id)}
                      >
                        Issue PO
                      </button>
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
