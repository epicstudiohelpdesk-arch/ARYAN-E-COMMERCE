import { useState } from 'react'
import { Calendar, Minus, MoreVertical, Plus, RotateCcw } from 'lucide-react'
import type { Product, PurchaseOrder, Transaction } from '../../../shared/data'
import type { AdminTab } from '../types'

type DashboardViewProps = {
  period: '7d' | '30d' | 'qtd'
  setPeriod: (p: '7d' | '30d' | 'qtd') => void
  grossRevenue: number
  inventoryCostValue: number
  inventoryRetailValue: number
  lowStockItems: Product[]
  openPOs: PurchaseOrder[]
  products: Product[]
  transactions: Transaction[]
  onNewProduct: () => void
  onNavigate: (tab: AdminTab) => void
  onNavigateCategory: (categoryName: string) => void
  onNavigateLowStock: () => void
  onExportCsv: () => void
}

const regionData = [
  {
    id: 'west',
    name: 'West Coast Hub',
    share: '<60%',
    orders: 142,
    amount: '$13.2K',
    color: '#f2b94b',
  },
  {
    id: 'east',
    name: 'East Coast Hub',
    share: '<40%',
    orders: 98,
    amount: '$8.4K',
    color: '#2b7fff',
  },
  {
    id: 'south',
    name: 'Southern Hub',
    share: '<20%',
    orders: 46,
    amount: '$3.1K',
    color: '#6bc96b',
  },
  {
    id: 'central',
    name: 'Midwest Hub',
    share: '>5%',
    orders: 24,
    amount: '$1.8K',
    color: '#9ca3af',
  },
]

const funnelStages = [
  { id: 'visits', label: 'Store Visits', value: '27.8K', pct: '8%', sub: '100% Top of funnel' },
  { id: 'cart', label: 'Add to Cart', value: '67%', pct: '32%', sub: '18.6K active carts' },
  { id: 'checkout', label: 'Checkout Rate', value: '24%', pct: '60%', sub: '6.6K completed orders' },
]

export function DashboardView({
  period,
  setPeriod,
  grossRevenue,
  inventoryCostValue,
  inventoryRetailValue,
  lowStockItems,
  openPOs,
  products,
  transactions,
  onNewProduct,
  onNavigate,
  onNavigateCategory,
  onNavigateLowStock,
  onExportCsv,
}: DashboardViewProps) {
  const [selectedRegion, setSelectedRegion] = useState(regionData[0])
  const [mapZoom, setMapZoom] = useState(1)
  const [valuationMode, setValuationMode] = useState<'retail' | 'cost'>('retail')
  const [menuOpen, setMenuOpen] = useState<'arc' | 'map' | 'funnel' | 'trend' | null>(null)
  const [activeFunnelIdx, setActiveFunnelIdx] = useState(1)
  const [trendPoint, setTrendPoint] = useState<{ label: string; x: number; y: number }>({
    label: `${transactions.length * 7 + 1} · +1.2%`,
    x: 150,
    y: 122,
  })

  const palette = ['#2b7fff', '#6bc96b', '#f2b94b', '#9ca3af']
  const categoryTotals = new Map<string, number>()
  for (const p of products) {
    const val = (valuationMode === 'retail' ? p.price : p.costPrice) * p.stock
    categoryTotals.set(p.category, (categoryTotals.get(p.category) || 0) + val)
  }
  const sortedCategories = Array.from(categoryTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)

  const topCategories = (
    sortedCategories.length > 0
      ? sortedCategories
      : [
          ['Shovel Heads', 0] as [string, number],
          ['Handle Shovel', 0] as [string, number],
          ['Forks', 0] as [string, number],
          ['Machete', 0] as [string, number],
        ]
  ).map(([label, value], idx) => ({
    label,
    shortLabel: label.split(/[\s/]+/)[0] || label,
    value,
    color: palette[idx % palette.length],
  }))

  const totalCatValue = Math.max(
    1,
    topCategories.reduce((s, c) => s + c.value, 0),
  )

  const formatShort = (num: number) =>
    num >= 1000 ? `$${(num / 1000).toFixed(1)}K` : `$${num.toFixed(0)}`

  const shippedOrPaidCount = transactions.filter(
    (t) => t.status === 'Shipped' || t.status === 'Paid' || t.status === 'Processing',
  ).length
  const approvalRate = transactions.length
    ? Math.round((shippedOrPaidCount / transactions.length) * 100)
    : 0

  const activeTotalValue =
    valuationMode === 'retail' ? inventoryRetailValue + grossRevenue : inventoryCostValue

  const r = 78
  const fullArc = 2 * Math.PI * r * 0.72
  const seg1 = Math.max(24, (topCategories[0].value / totalCatValue) * fullArc)
  const seg2 = Math.max(18, (topCategories[1].value / totalCatValue) * fullArc)
  const seg3 = Math.max(14, (topCategories[2].value / totalCatValue) * fullArc)

  return (
    <div className="dash-canvas">
      {/* Top Hero Header */}
      <div className="dash-hero-row">
        <div className="dash-title-wrap">
          <h1>Dashboard</h1>
          <div className="dash-sub-controls">
            <div className="erp-segmented">
              {(
                [
                  ['7d', '7 Days'],
                  ['30d', '30 Days'],
                  ['qtd', 'Quarter'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  className={period === k ? 'is-active' : ''}
                  onClick={() => setPeriod(k)}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <button type="button" className="erp-btn-primary" onClick={onNewProduct}>
              <Plus size={15} /> Upload Product
            </button>
          </div>
        </div>

        <div className="dash-hero-stats">
          <button
            type="button"
            className="dash-hero-stat"
            onClick={() => onNavigate('products')}
          >
            <strong>{products.length}+</strong>
            <span>
              Active SKUs &amp;
              <br />
              live storefront items
            </span>
          </button>
          <button
            type="button"
            className="dash-hero-stat"
            onClick={() => onNavigate('transactions')}
          >
            <strong>{approvalRate}%</strong>
            <span>
              Order approval &amp;
              <br />
              fulfillment rate
            </span>
          </button>
        </div>
      </div>

      {/* 2x2 Bento Analytics Grid */}
      <div className="dash-bento-grid">
        {/* Top-Left: Inventory & Revenue by Category */}
        <section className="bento-card">
          <div className="bento-head">
            <div>
              <h2>Inventory by Category</h2>
              <small className="bento-subtitle">
                {valuationMode === 'retail' ? 'Retail valuation + revenue' : 'Warehouse cost basis'}
              </small>
            </div>
            <div className="bento-actions">
              <button
                type="button"
                className="circle-icon-btn"
                title="Toggle retail vs cost valuation"
                aria-label="Toggle valuation basis"
                onClick={() =>
                  setValuationMode((m) => (m === 'retail' ? 'cost' : 'retail'))
                }
              >
                <Calendar size={15} />
              </button>
              <div className="bento-menu-wrap">
                <button
                  type="button"
                  className="circle-icon-btn"
                  aria-label="Category card options"
                  onClick={() => setMenuOpen((m) => (m === 'arc' ? null : 'arc'))}
                >
                  <MoreVertical size={15} />
                </button>
                {menuOpen === 'arc' && (
                  <div className="bento-menu">
                    <button
                      type="button"
                      onClick={() => {
                        setValuationMode((m) => (m === 'retail' ? 'cost' : 'retail'))
                        setMenuOpen(null)
                      }}
                    >
                      Switch to {valuationMode === 'retail' ? 'Cost Basis' : 'Retail Value'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(null)
                        onNavigate('inventory')
                      }}
                    >
                      Open Inventory Control
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(null)
                        onNewProduct()
                      }}
                    >
                      Upload New Product
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="arc-layout">
            <div className="arc-gauge">
              <svg viewBox="0 0 220 200" aria-hidden="true">
                <circle
                  cx="110"
                  cy="104"
                  r={r}
                  fill="none"
                  stroke="#eef1f4"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${fullArc} 999`}
                  transform="rotate(140 110 104)"
                />
                <circle
                  cx="110"
                  cy="104"
                  r={r}
                  fill="none"
                  stroke="#2b7fff"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${seg1} 999`}
                  transform="rotate(140 110 104)"
                />
                <circle
                  cx="110"
                  cy="104"
                  r={r}
                  fill="none"
                  stroke="#6bc96b"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${seg2} 999`}
                  strokeDashoffset={-(seg1 + 14)}
                  transform="rotate(140 110 104)"
                />
                <circle
                  cx="110"
                  cy="104"
                  r={r}
                  fill="none"
                  stroke="#f2b94b"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${seg3} 999`}
                  strokeDashoffset={-(seg1 + seg2 + 28)}
                  transform="rotate(140 110 104)"
                />
              </svg>
              <div className="arc-center">
                <strong>{formatShort(activeTotalValue)}</strong>
                <span>{valuationMode === 'retail' ? 'Total Volume' : 'Cost Value'}</span>
              </div>
            </div>

            <div className="dotted-legend">
              {topCategories.map((cat) => (
                <button
                  type="button"
                  className="legend-row legend-btn"
                  key={cat.label}
                  onClick={() => onNavigateCategory(cat.label)}
                  title={`Filter catalog by ${cat.label}`}
                >
                  <i style={{ background: cat.color }} />
                  <span className="legend-name">{cat.shortLabel}</span>
                  <span className="legend-dots" />
                  <b>{formatShort(cat.value)}</b>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Top-Right: Warehouse Regions & Orders Map */}
        <section className="bento-card">
          <div className="bento-head">
            <div>
              <h2>Warehouse Regions</h2>
              <small className="bento-subtitle">Click a hub to inspect regional volume</small>
            </div>
            <div className="bento-actions">
              <button
                type="button"
                className="circle-icon-btn"
                title="View Purchase Orders"
                aria-label="View Purchase Orders"
                onClick={() => onNavigate('purchase-orders')}
              >
                <Calendar size={15} />
              </button>
              <div className="bento-menu-wrap">
                <button
                  type="button"
                  className="circle-icon-btn"
                  aria-label="Map options"
                  onClick={() => setMenuOpen((m) => (m === 'map' ? null : 'map'))}
                >
                  <MoreVertical size={15} />
                </button>
                {menuOpen === 'map' && (
                  <div className="bento-menu">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(null)
                        onNavigate('suppliers')
                      }}
                    >
                      Manage Suppliers
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(null)
                        onNavigate('purchase-orders')
                      }}
                    >
                      Open Purchase Orders
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMapZoom(1)
                        setSelectedRegion(regionData[0])
                        setMenuOpen(null)
                      }}
                    >
                      Reset Map View
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="map-layout">
            <div className="map-controls">
              <button
                type="button"
                className="circle-icon-btn"
                aria-label="Zoom in"
                onClick={() => setMapZoom((z) => Math.min(1.2, Number((z + 0.08).toFixed(2))))}
              >
                <Plus size={15} />
              </button>
              <button
                type="button"
                className="circle-icon-btn"
                aria-label="Zoom out"
                onClick={() => setMapZoom((z) => Math.max(0.88, Number((z - 0.08).toFixed(2))))}
              >
                <Minus size={15} />
              </button>
              <button
                type="button"
                className="circle-dark-btn"
                title="Reset map zoom"
                aria-label="Reset map zoom"
                onClick={() => {
                  setMapZoom(1)
                  setSelectedRegion(regionData[0])
                }}
              >
                <RotateCcw size={14} />
              </button>
            </div>

            <div className="map-visual" style={{ transform: `scale(${mapZoom})` }}>
              <svg viewBox="0 0 320 210" className="region-svg" aria-label="Warehouse distribution map">
                <path
                  d="M25,62 L105,32 L118,142 L62,155 L20,122 Z"
                  fill="#f2b94b"
                  className={`region-shape ${selectedRegion.id === 'west' ? 'is-active' : ''}`}
                  onClick={() => setSelectedRegion(regionData[0])}
                />
                <path
                  d="M110,30 L188,25 L195,117 L122,132 Z"
                  fill="#cfd4da"
                  className={`region-shape ${selectedRegion.id === 'central' ? 'is-active' : ''}`}
                  onClick={() => setSelectedRegion(regionData[3])}
                />
                <path
                  d="M192,25 L272,55 L295,119 L200,129 Z"
                  fill="#2b7fff"
                  className={`region-shape ${selectedRegion.id === 'east' ? 'is-active' : ''}`}
                  onClick={() => setSelectedRegion(regionData[1])}
                />
                <path
                  d="M122,135 L200,129 L212,183 L142,175 Z"
                  fill="#6bc96b"
                  className={`region-shape ${selectedRegion.id === 'south' ? 'is-active' : ''}`}
                  onClick={() => setSelectedRegion(regionData[2])}
                />
                <path
                  d="M204,131 L288,122 L268,182 L215,183 Z"
                  fill="#9ca3af"
                  className="region-shape"
                  onClick={() => setSelectedRegion(regionData[3])}
                />
              </svg>

              <div className="map-callout">
                <strong>{selectedRegion.amount}</strong>
                <span>
                  {selectedRegion.name} · {selectedRegion.orders} orders
                </span>
              </div>
            </div>

            <div className="map-legend">
              {regionData.map((reg) => (
                <button
                  type="button"
                  key={reg.id}
                  className={`map-legend-item ${selectedRegion.id === reg.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedRegion(reg)}
                >
                  <i style={{ background: reg.color }} />
                  <span>{reg.share}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom-Left: Storefront Funnel Streamgraph */}
        <section className="bento-card">
          <div className="bento-head">
            <div>
              <h2>Storefront Funnel</h2>
              <small className="bento-subtitle">{funnelStages[activeFunnelIdx].sub}</small>
            </div>
            <div className="bento-menu-wrap">
              <button
                type="button"
                className="circle-icon-btn"
                aria-label="Funnel options"
                onClick={() => setMenuOpen((m) => (m === 'funnel' ? null : 'funnel'))}
              >
                <MoreVertical size={15} />
              </button>
              {menuOpen === 'funnel' && (
                <div className="bento-menu">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(null)
                      onNavigate('transactions')
                    }}
                  >
                    Inspect Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(null)
                      onExportCsv()
                    }}
                  >
                    Export Transactions CSV
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="funnel-metrics">
            {funnelStages.map((st, idx) => (
              <button
                type="button"
                key={st.id}
                className={`funnel-metric-btn ${activeFunnelIdx === idx ? 'is-active' : ''}`}
                onClick={() => setActiveFunnelIdx(idx)}
              >
                <strong>{st.value}</strong>
                <span>{st.label}</span>
              </button>
            ))}
          </div>

          <div className="stream-chart-wrap">
            <svg viewBox="0 0 460 150" className="stream-svg" aria-hidden="true">
              <path
                d="M0,70 C70,68 120,42 185,48 C255,54 310,20 390,14 L460,14 L460,136 L390,136 C310,130 255,96 185,102 C120,108 70,82 0,80 Z"
                fill="#7eb4ff"
              />
              <path
                d="M0,72 C70,71 120,54 185,58 C255,62 310,36 390,32 L460,32 L460,118 L390,118 C310,114 255,88 185,92 C120,96 70,79 0,78 Z"
                fill="#4a93ff"
              />
              <path
                d="M0,74 C70,73 120,66 185,68 C255,70 310,56 390,54 L460,54 L460,96 L390,96 C310,94 255,80 185,82 C120,84 70,77 0,76 Z"
                fill="#2673f2"
              />
              <line x1="65" y1="18" x2="65" y2="132" stroke="#1f2937" strokeDasharray="3 3" strokeOpacity="0.45" />
              <line x1="215" y1="18" x2="215" y2="132" stroke="#1f2937" strokeDasharray="3 3" strokeOpacity="0.55" />
              <line x1="405" y1="18" x2="405" y2="132" stroke="#1f2937" strokeDasharray="3 3" strokeOpacity="0.45" />
            </svg>

            <button
              type="button"
              className={`stream-pill top p1 ${activeFunnelIdx === 0 ? 'dark' : ''}`}
              onClick={() => setActiveFunnelIdx(0)}
            >
              8%
            </button>
            <button
              type="button"
              className={`stream-pill top p2 ${activeFunnelIdx === 1 ? 'dark' : ''}`}
              onClick={() => setActiveFunnelIdx(1)}
            >
              32%
            </button>
            <button
              type="button"
              className={`stream-pill top p3 ${activeFunnelIdx === 2 ? 'dark' : ''}`}
              onClick={() => setActiveFunnelIdx(2)}
            >
              60%
            </button>

            <span className="stream-pill bottom p1">4%</span>
            <span className="stream-pill bottom p2">21%</span>
            <span className="stream-pill bottom p3">12%</span>
          </div>
        </section>

        {/* Bottom-Right: Multi-Series Trend Chart */}
        <section className="bento-card">
          <div className="bento-head">
            <div>
              <h2>Order &amp; Sourcing Trend</h2>
              <small className="bento-subtitle">Click points or badges to jump to queues</small>
            </div>
            <div className="bento-menu-wrap">
              <button
                type="button"
                className="circle-icon-btn"
                aria-label="Trend options"
                onClick={() => setMenuOpen((m) => (m === 'trend' ? null : 'trend'))}
              >
                <MoreVertical size={15} />
              </button>
              {menuOpen === 'trend' && (
                <div className="bento-menu">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(null)
                      onNavigate('transactions')
                    }}
                  >
                    View Transactions
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(null)
                      onNavigate('purchase-orders')
                    }}
                  >
                    View Purchase Orders
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(null)
                      onNavigateLowStock()
                    }}
                  >
                    View Low Stock SKUs
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="trend-chart-wrap">
            <svg viewBox="0 0 460 190" className="trend-svg">
              {[100, 80, 60, 40, 20, 0].map((val, idx) => (
                <g key={val}>
                  <text x="8" y={24 + idx * 30} className="trend-axis-text">
                    {val}
                  </text>
                  <line
                    x1="36"
                    y1={20 + idx * 30}
                    x2="445"
                    y2={20 + idx * 30}
                    stroke="#eef1f4"
                    strokeWidth="1"
                  />
                </g>
              ))}

              <line
                x1={trendPoint.x}
                y1="20"
                x2={trendPoint.x}
                y2="170"
                stroke="#111315"
                strokeDasharray="3 3"
                strokeOpacity="0.5"
              />

              <path
                d="M 40 122 L 155 122 C 215 122, 235 38, 305 38 L 430 38"
                fill="none"
                stroke="#2b7fff"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 40 134 L 155 134 C 215 134, 240 82, 305 82 L 430 82"
                fill="none"
                stroke="#6bc96b"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M 40 144 L 155 144 C 215 144, 245 118, 305 118 L 430 118"
                fill="none"
                stroke="#f2b94b"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              <circle
                cx="150"
                cy="122"
                r="6"
                fill="#fff"
                stroke="#2b7fff"
                strokeWidth="3"
                className="trend-dot"
                onClick={() =>
                  setTrendPoint({
                    label: `${transactions.length * 7 + 1} · +1.2%`,
                    x: 150,
                    y: 122,
                  })
                }
              />
              <circle
                cx="260"
                cy="60"
                r="5"
                fill="#fff"
                stroke="#2b7fff"
                strokeWidth="2.5"
                className="trend-dot"
                onClick={() =>
                  setTrendPoint({
                    label: `${openPOs.length + 74} · +4.8%`,
                    x: 260,
                    y: 60,
                  })
                }
              />
              <circle
                cx="330"
                cy="82"
                r="5"
                fill="#fff"
                stroke="#6bc96b"
                strokeWidth="2.5"
                className="trend-dot"
                onClick={() =>
                  setTrendPoint({
                    label: `${openPOs.length} POs active`,
                    x: 330,
                    y: 82,
                  })
                }
              />
            </svg>

            <div
              className="trend-tooltip"
              style={{
                left: `${(trendPoint.x / 460) * 100}%`,
                top: `${((trendPoint.y - 34) / 190) * 100}%`,
              }}
            >
              {trendPoint.label}
            </div>

            <button
              type="button"
              className="trend-tag tag-blue"
              onClick={() => onNavigate('transactions')}
            >
              Orders ({transactions.length})
            </button>
            <button
              type="button"
              className="trend-tag tag-green"
              onClick={() => onNavigate('purchase-orders')}
            >
              Sourcing ({openPOs.length})
            </button>
            <button
              type="button"
              className="trend-tag tag-amber"
              onClick={onNavigateLowStock}
            >
              Restock ({lowStockItems.length})
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
