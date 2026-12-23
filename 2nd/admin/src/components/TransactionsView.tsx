import { Download, FileText } from 'lucide-react'
import type { Transaction } from '../../../shared/data'

type TransactionsViewProps = {
  filteredTransactions: Transaction[]
  txFilter: 'All' | Transaction['status']
  setTxFilter: (f: 'All' | Transaction['status']) => void
  selectedTxId: string | null
  onSelectTx: (id: string) => void
  onExportCsv: () => void
}

export function TransactionsView({
  filteredTransactions,
  txFilter,
  setTxFilter,
  selectedTxId,
  onSelectTx,
  onExportCsv,
}: TransactionsViewProps) {
  return (
    <div className="erp-stack">
      <div className="erp-page-head">
        <div>
          <h1>Transactions &amp; Orders</h1>
          <p>Inspect customer checkouts, update fulfillment, or export accounting ledger</p>
        </div>
        <button className="erp-btn-secondary" onClick={onExportCsv}>
          <Download size={15} /> Export CSV
        </button>
      </div>

      <section className="erp-card erp-card-table">
        <div className="erp-toolbar">
          <div className="erp-segmented">
            {(['All', 'Paid', 'Processing', 'Shipped', 'Refunded'] as const).map((st) => (
              <button
                key={st}
                className={txFilter === st ? 'is-active' : ''}
                onClick={() => setTxFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
          <span className="erp-count-note">Click any row for order details</span>
        </div>

        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Payment</th>
                <th className="num">Amount</th>
                <th>Status</th>
                <th className="num">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => (
                <tr
                  key={tx.id}
                  className={`clickable-row ${selectedTxId === tx.id ? 'is-selected' : ''}`}
                  onClick={() => onSelectTx(tx.id)}
                >
                  <td className="mono-bold">{tx.id}</td>
                  <td>
                    <b>{tx.customer}</b>
                    <span className="erp-sub-text">{tx.email}</span>
                  </td>
                  <td>{tx.date}</td>
                  <td className="erp-truncate">{tx.itemsSummary}</td>
                  <td>{tx.paymentMethod}</td>
                  <td className="num mono-bold">${tx.total.toFixed(2)}</td>
                  <td>
                    <span className={`erp-pill pill-status-${tx.status.toLowerCase()}`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="num" onClick={(e) => e.stopPropagation()}>
                    <button className="erp-btn-ghost" onClick={() => onSelectTx(tx.id)}>
                      <FileText size={14} /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
