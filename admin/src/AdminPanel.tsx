import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Bell,
  Box,
  Building2,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  LayoutGrid,
  LayoutTemplate,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Search,
  ShoppingBag,
  Tag,
  Truck,
  UploadCloud,
  X,
} from 'lucide-react'
import {
  imagePresets,
  type Product,
  type ProductStatus,
  type PurchaseOrder,
  type StorefrontPlacement,
  type Transaction,
} from '../shared/data'
import { productCategories, type AdminPanelProps, type AdminTab } from './types'
import { DashboardView } from './components/DashboardView'
import { ProductsView } from './components/ProductsView'
import { ProductEditorView } from './components/ProductEditorView'
import { InventoryView } from './components/InventoryView'
import { SuppliersView } from './components/SuppliersView'
import { PurchaseOrdersView } from './components/PurchaseOrdersView'
import { TransactionsView } from './components/TransactionsView'
import { CategoriesView } from './components/CategoriesView'
import { VisualEditorView } from './components/VisualEditorView'
import {
  OrderDetailDrawer,
  PurchaseOrderModal,
  SupplierModal,
} from './components/AdminModals'

export function AdminPanel({
  products,
  categories,
  suppliers,
  purchaseOrders,
  transactions,
  siteContent,
  syncStatus,
  lastSyncedAt,
  onBackToStore,
  onCreateProduct,
  onUpdateProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUpdateSiteContent,
  onAdjustStock,
  onCreateSupplier,
  onCreatePurchaseOrder,
  onAdvancePurchaseOrder,
  onUpdateTransactionStatus,
  notify,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('overview')
  const [sidebarExpanded, setSidebarExpanded] = useState(true)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [period, setPeriod] = useState<'7d' | '30d' | 'qtd'>('30d')
  const [alertsOpen, setAlertsOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileDrawerOpen(false)
        setAlertsOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const selectTab = (nextTab: AdminTab) => {
    setMobileDrawerOpen(false)
    if (nextTab === 'product-editor') {
      openNewProductEditor()
      return
    }
    setTab(nextTab)
  }

  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState<'All' | ProductStatus>('All')
  const [stockFilter, setStockFilter] = useState<'all' | 'healthy' | 'low' | 'out'>('all')
  const [poFilter, setPoFilter] = useState<'All' | PurchaseOrder['status']>('All')
  const [txFilter, setTxFilter] = useState<'All' | Transaction['status']>('All')
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null)

  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formName, setFormName] = useState('')
  const [formSku, setFormSku] = useState('')
  const [formCategory, setFormCategory] = useState(productCategories[0])
  const [formFit, setFormFit] = useState('')
  const [formPrice, setFormPrice] = useState('')
  const [formOldPrice, setFormOldPrice] = useState('')
  const [formCostPrice, setFormCostPrice] = useState('')
  const [formStock, setFormStock] = useState('25')
  const [formReorder, setFormReorder] = useState('10')
  const [formSupplierId, setFormSupplierId] = useState(suppliers[0]?.id || 'direct')
  const [formBin, setFormBin] = useState('A-01-A')
  const [formBadge, setFormBadge] = useState('NEW')
  const [formPlacement, setFormPlacement] = useState<StorefrontPlacement>('auto')
  const [formImage, setFormImage] = useState(imagePresets[0].id)
  const [formStatus, setFormStatus] = useState<ProductStatus>('Active')
  const [formDesc, setFormDesc] = useState('')

  const [supplierModalOpen, setSupplierModalOpen] = useState(false)
  const [supName, setSupName] = useState('')
  const [supContact, setSupContact] = useState('')
  const [supEmail, setSupEmail] = useState('')
  const [supLead, setSupLead] = useState('5')
  const [supCountry, setSupCountry] = useState('USA')
  const [supSpecialty, setSupSpecialty] = useState('')

  const [poModalOpen, setPoModalOpen] = useState(false)
  const [poProductId, setPoProductId] = useState<number>(products[0]?.id || 1)
  const [poSupplierId, setPoSupplierId] = useState<string>(suppliers[0]?.id || 'sup-1')
  const [poQty, setPoQty] = useState('25')

  const openNewProductEditor = () => {
    setEditingProduct(null)
    setFormName('')
    setFormSku(`AZP-${Math.floor(1000 + Math.random() * 8999)}`)
    setFormCategory(productCategories[0])
    setFormFit('Direct OEM fit · Universal')
    setFormPrice('79.00')
    setFormOldPrice('99.00')
    setFormCostPrice('42.00')
    setFormStock('30')
    setFormReorder('10')
    setFormSupplierId(suppliers[0]?.id || 'direct')
    setFormBin('B-02-A')
    setFormBadge('NEW')
    setFormPlacement('auto')
    setFormImage(imagePresets[0].id)
    setFormStatus('Active')
    setFormDesc(
      'Precision-engineered automotive replacement component tested to OEM specifications for durability and consistent performance.',
    )
    setTab('product-editor')
  }

  const openEditProductEditor = (product: Product) => {
    setEditingProduct(product)
    setFormName(product.name)
    setFormSku(product.sku)
    setFormCategory(product.category)
    setFormFit(product.fit)
    setFormPrice(String(product.price))
    setFormOldPrice(product.oldPrice ? String(product.oldPrice) : '')
    setFormCostPrice(String(product.costPrice))
    setFormStock(String(product.stock))
    setFormReorder(String(product.reorderLevel))
    setFormSupplierId(product.supplierId)
    setFormBin(product.binLocation)
    setFormBadge(product.badge || '')
    setFormPlacement(product.placement || 'auto')
    setFormImage(product.image)
    setFormStatus(product.status)
    setFormDesc(product.description)
    setTab('product-editor')
  }

  const handleSaveProduct = (e: React.FormEvent, openStorefrontAfter = false) => {
    e.preventDefault()
    const payload = {
      name: formName.trim(),
      sku: formSku.trim(),
      category: formCategory,
      fit: formFit.trim(),
      price: parseFloat(formPrice) || 0,
      oldPrice: formOldPrice ? parseFloat(formOldPrice) : undefined,
      costPrice: parseFloat(formCostPrice) || 0,
      stock: Math.max(0, parseInt(formStock, 10) || 0),
      reorderLevel: Math.max(1, parseInt(formReorder, 10) || 10),
      supplierId: formSupplierId,
      binLocation: formBin.trim(),
      badge: formBadge.trim() || undefined,
      placement: formPlacement,
      image: formImage.trim() || imagePresets[0].id,
      status: formStatus,
      description: formDesc.trim(),
    }
    if (editingProduct) {
      onUpdateProduct({ ...editingProduct, ...payload })
    } else {
      onCreateProduct(payload)
    }
    setTab('products')
    if (openStorefrontAfter) {
      onBackToStore('#catalogue')
    }
  }

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault()
    if (!supName.trim()) return
    onCreateSupplier({
      name: supName.trim(),
      contactName: supContact.trim() || 'Account Desk',
      email: supEmail.trim() || 'orders@supplier.com',
      phone: '+1 (800) 555-0199',
      leadTimeDays: Math.max(1, parseInt(supLead, 10) || 5),
      rating: 4.8,
      country: supCountry.trim() || 'USA',
      specialty: supSpecialty.trim() || 'Automotive Components',
    })
    setSupName('')
    setSupContact('')
    setSupEmail('')
    setSupSpecialty('')
    setSupplierModalOpen(false)
  }

  const handleSavePO = (e: React.FormEvent) => {
    e.preventDefault()
    const targetProduct = products.find((p) => p.id === poProductId)
    if (!targetProduct) return
    onCreatePurchaseOrder({
      supplierId: poSupplierId,
      productId: targetProduct.id,
      quantity: Math.max(1, parseInt(poQty, 10) || 10),
      unitCost: targetProduct.costPrice,
    })
    setPoModalOpen(false)
  }

  const exportTransactionsCsv = () => {
    const header = ['Order ID', 'Customer', 'Email', 'Date', 'Items', 'Payment', 'Total', 'Status']
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.customer,
      t.email,
      t.date,
      `"${t.itemsSummary.replace(/"/g, '""')}"`,
      t.paymentMethod,
      t.total.toFixed(2),
      t.status,
    ])
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `autozpro-transactions-${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    notify('Transactions CSV downloaded')
  }

  const periodMultiplier = period === '7d' ? 1 : period === '30d' ? 3.8 : 11.2
  const baseOrderRevenue = useMemo(
    () => transactions.filter((t) => t.status !== 'Refunded').reduce((s, t) => s + t.total, 0),
    [transactions],
  )
  const grossRevenue = baseOrderRevenue * periodMultiplier
  const totalUnits = useMemo(() => products.reduce((s, p) => s + p.stock, 0), [products])
  const inventoryCostValue = useMemo(
    () => products.reduce((s, p) => s + p.stock * p.costPrice, 0),
    [products],
  )
  const inventoryRetailValue = useMemo(
    () => products.reduce((s, p) => s + p.stock * p.price, 0),
    [products],
  )
  const lowStockItems = useMemo(
    () => products.filter((p) => p.stock <= p.reorderLevel),
    [products],
  )
  const openPOs = useMemo(
    () => purchaseOrders.filter((po) => po.status !== 'Received'),
    [purchaseOrders],
  )
  const activeProductsCount = useMemo(
    () => products.filter((p) => p.status === 'Active').length,
    [products],
  )

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase()
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      const matchesCat = categoryFilter === 'All' || p.category === categoryFilter
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter
      const matchesStock =
        stockFilter === 'all' ||
        (stockFilter === 'healthy' && p.stock > p.reorderLevel) ||
        (stockFilter === 'low' && p.stock > 0 && p.stock <= p.reorderLevel) ||
        (stockFilter === 'out' && p.stock === 0)
      return matchesQuery && matchesCat && matchesStatus && matchesStock
    })
  }, [products, search, categoryFilter, statusFilter, stockFilter])

  const filteredPOs = useMemo(() => {
    const q = search.toLowerCase()
    return purchaseOrders.filter((po) => {
      const prod = products.find((p) => p.id === po.productId)
      const sup = suppliers.find((s) => s.id === po.supplierId)
      const matchesQuery =
        !q ||
        po.id.toLowerCase().includes(q) ||
        (prod?.name.toLowerCase().includes(q) ?? false) ||
        (sup?.name.toLowerCase().includes(q) ?? false)
      const matchesStatus = poFilter === 'All' || po.status === poFilter
      return matchesQuery && matchesStatus
    })
  }, [purchaseOrders, products, suppliers, search, poFilter])

  const filteredTransactions = useMemo(() => {
    const q = search.toLowerCase()
    return transactions.filter((t) => {
      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.customer.toLowerCase().includes(q) ||
        t.itemsSummary.toLowerCase().includes(q)
      const matchesStatus = txFilter === 'All' || t.status === txFilter
      return matchesQuery && matchesStatus
    })
  }, [transactions, search, txFilter])

  const selectedTx = useMemo(
    () => transactions.find((t) => t.id === selectedTxId) || null,
    [transactions, selectedTxId],
  )

  const openPOFor = (productId: number, supplierId?: string) => {
    setPoProductId(productId)
    if (supplierId) {
      setPoSupplierId(supplierId)
    } else {
      const match = products.find((p) => p.id === productId)
      if (match) setPoSupplierId(match.supplierId)
    }
    setPoModalOpen(true)
  }

  const navGroups: Array<{
    group: string
    items: Array<{
      id: AdminTab
      label: string
      icon: typeof LayoutGrid
      badge?: number
      warn?: boolean
    }>
  }> = [
    {
      group: 'OVERVIEW',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutGrid },
        { id: 'visual-editor', label: 'Live Site Editor', icon: LayoutTemplate },
      ],
    },
    {
      group: 'CATALOG',
      items: [
        { id: 'products', label: 'Products Catalog', icon: ShoppingBag, badge: products.length },
        { id: 'product-editor', label: 'Upload Product', icon: UploadCloud },
        { id: 'categories', label: 'Categories', icon: Tag, badge: categories.length },
      ],
    },
    {
      group: 'WAREHOUSE & SOURCING',
      items: [
        {
          id: 'inventory',
          label: 'Inventory Control',
          icon: Box,
          badge: lowStockItems.length || undefined,
          warn: lowStockItems.length > 0,
        },
        { id: 'suppliers', label: 'Suppliers', icon: Building2, badge: suppliers.length },
        {
          id: 'purchase-orders',
          label: 'Purchase Orders',
          icon: ClipboardList,
          badge: openPOs.length || undefined,
        },
      ],
    },
    {
      group: 'SALES',
      items: [
        { id: 'transactions', label: 'Transactions', icon: Receipt, badge: transactions.length },
      ],
    },
  ]

  const breadcrumbMap: Record<AdminTab, string> = {
    overview: 'Dashboard',
    'visual-editor': 'Live Site Editor',
    products: 'Products Catalog',
    'product-editor': editingProduct ? `Edit · ${editingProduct.sku}` : 'Upload Product',
    categories: 'Storefront Categories',
    inventory: 'Inventory Control',
    suppliers: 'Suppliers',
    'purchase-orders': 'Purchase Orders',
    transactions: 'Transactions',
  }

  return (
    <div className={`admin-viewport ${sidebarExpanded ? 'sidebar-open' : 'sidebar-collapsed'}`}>
      {/* Expandable Sidebar (Expanded by Default) */}
      <aside className="admin-rail" aria-label="Admin navigation">
        <div className="rail-header">
          <button
            type="button"
            className="rail-brand"
            onClick={() => setTab('overview')}
            title="AutozPro Dashboard"
          >
            <span className="rail-logo-mark">
              <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
                <path d="M5 7 L21 3 L18 8 L5 12 Z" fill="currentColor" />
                <path d="M5 14 L17 11 L14 16 L5 19 Z" fill="currentColor" />
                <circle cx="9" cy="22" r="2.6" fill="currentColor" />
              </svg>
            </span>
            {sidebarExpanded && (
              <span className="rail-brand-text">
                <strong>AutozPro</strong>
                <small>Commerce Console</small>
              </span>
            )}
          </button>

          <button
            type="button"
            className="rail-collapse-btn"
            aria-label={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            title={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            onClick={() => setSidebarExpanded((prev) => !prev)}
          >
            {sidebarExpanded ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
          </button>
        </div>

        <nav className="rail-groups">
          {navGroups.map((grp) => (
            <div className="rail-group" key={grp.group}>
              {sidebarExpanded && <span className="rail-group-label">{grp.group}</span>}
              {grp.items.map((item) => {
                const Icon = item.icon
                const active = tab === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={!sidebarExpanded ? item.label : undefined}
                    aria-label={item.label}
                    className={`rail-nav-btn ${active ? 'is-active' : ''}`}
                    onClick={() =>
                      item.id === 'product-editor' ? openNewProductEditor() : setTab(item.id)
                    }
                  >
                    <span className="rail-nav-icon">
                      <Icon size={17} strokeWidth={2} />
                    </span>
                    {sidebarExpanded && (
                      <>
                        <span className="rail-nav-text">{item.label}</span>
                        {item.badge !== undefined && (
                          <em className={`rail-nav-badge ${item.warn ? 'is-warn' : ''}`}>
                            {item.badge}
                          </em>
                        )}
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>

        <div className="rail-footer">
          {sidebarExpanded && (
            <div className="rail-sync-box">
              <i className={syncStatus === 'offline' ? 'is-offline' : ''} />
              <div>
                <b>
                  {syncStatus === 'offline'
                    ? 'Offline Preview'
                    : syncStatus === 'connecting'
                      ? 'Connecting Storefront...'
                      : 'Storefront Live Sync'}
                </b>
                <span>
                  {activeProductsCount} active SKUs live
                  {lastSyncedAt
                    ? ` · ${new Date(lastSyncedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}`
                    : ''}
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            className="rail-storefront-btn"
            title="View Audience Storefront"
            onClick={() => onBackToStore()}
          >
            <ExternalLink size={16} />
            {sidebarExpanded && <span>View Storefront</span>}
          </button>
        </div>
      </aside>

      {/* Full-Viewport Main Content */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-hamburger-btn"
              aria-label="Open navigation menu"
              aria-expanded={mobileDrawerOpen}
              onClick={() => setMobileDrawerOpen(true)}
            >
              <Menu size={20} />
            </button>

            <div className="admin-breadcrumb">
              <span>AutozPro</span>
              <ChevronRight size={14} />
              <strong>{breadcrumbMap[tab]}</strong>
            </div>

            <button
              type="button"
              className="admin-mobile-title-btn"
              onClick={() => setMobileDrawerOpen(true)}
            >
              <span className={`mobile-sync-dot ${syncStatus === 'offline' ? 'is-offline' : ''}`} />
              <div>
                <small>AutozPro Console</small>
                <strong>{breadcrumbMap[tab]}</strong>
              </div>
            </button>
          </div>

          <div className="admin-topbar-right">
            <button
              type="button"
              className="circle-icon-btn white-btn admin-mobile-search-btn"
              aria-label={mobileSearchOpen ? 'Close search' : 'Search admin console'}
              aria-expanded={mobileSearchOpen}
              onClick={() => setMobileSearchOpen((prev) => !prev)}
            >
              {mobileSearchOpen ? <X size={16} /> : <Search size={16} />}
            </button>

            <div className={`erp-search-wrap ${mobileSearchOpen || search.trim() ? 'is-mobile-open' : ''}`}>
              <div className="erp-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKUs, products, orders, vendors..."
                  aria-label="Global admin search"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Live quick-jump search dropdown when on Dashboard */}
              {search.trim() && tab === 'overview' && (
                <div className="search-quick-results">
                  <div className="search-quick-head">
                    <span>Quick Matches</span>
                    <button type="button" onClick={() => setTab('products')}>
                      View in Catalog →
                    </button>
                  </div>
                  {filteredProducts.slice(0, 4).map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      className="search-quick-item"
                      onClick={() => openEditProductEditor(p)}
                    >
                      <b>{p.name}</b>
                      <span>
                        {p.sku} · ${p.price.toFixed(2)} · {p.stock} in stock
                      </span>
                    </button>
                  ))}
                  {filteredTransactions.slice(0, 2).map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      className="search-quick-item"
                      onClick={() => {
                        setSelectedTxId(t.id)
                        setTab('transactions')
                      }}
                    >
                      <b>
                        {t.id} · {t.customer}
                      </b>
                      <span>
                        ${t.total.toFixed(2)} · {t.status}
                      </span>
                    </button>
                  ))}
                  {filteredProducts.length === 0 && filteredTransactions.length === 0 && (
                    <div className="search-quick-empty">No matching SKUs or orders found.</div>
                  )}
                </div>
              )}
            </div>

            <div className="alerts-wrap">
              <button
                type="button"
                className="circle-icon-btn white-btn"
                aria-label="Operational alerts"
                onClick={() => setAlertsOpen((o) => !o)}
              >
                <Bell size={16} />
                {(lowStockItems.length > 0 || openPOs.length > 0) && <span className="bell-dot" />}
              </button>

              {alertsOpen && (
                <div className="floating-alerts">
                  <div className="erp-popover-head">
                    <strong>Operational Alerts</strong>
                    <button type="button" onClick={() => setAlertsOpen(false)}>
                      <X size={14} />
                    </button>
                  </div>
                  <div className="erp-popover-list">
                    {lowStockItems.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        className="erp-alert-row"
                        onClick={() => {
                          setAlertsOpen(false)
                          setTab('inventory')
                          setStockFilter('low')
                        }}
                      >
                        <AlertCircle size={15} className="text-amber" />
                        <div>
                          <b>{item.name}</b>
                          <span>
                            {item.stock === 0 ? 'Out of stock' : `${item.stock} units left`} ·{' '}
                            {item.sku}
                          </span>
                        </div>
                      </button>
                    ))}
                    {openPOs.map((po) => (
                      <button
                        type="button"
                        key={po.id}
                        className="erp-alert-row"
                        onClick={() => {
                          setAlertsOpen(false)
                          setTab('purchase-orders')
                        }}
                      >
                        <Truck size={15} className="text-blue" />
                        <div>
                          <b>
                            {po.id} · {po.status}
                          </b>
                          <span>{po.quantity} units inbound</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="operator-chip"
              onClick={() => notify('Signed in as Operations Lead')}
            >
              <span>OL</span>
              <div>
                <b>Operations Lead</b>
                <small>Admin</small>
              </div>
            </button>
          </div>
        </header>

        <main className="admin-content">
          {tab === 'overview' && (
            <DashboardView
              period={period}
              setPeriod={setPeriod}
              grossRevenue={grossRevenue}
              inventoryCostValue={inventoryCostValue}
              inventoryRetailValue={inventoryRetailValue}
              lowStockItems={lowStockItems}
              openPOs={openPOs}
              products={products}
              transactions={transactions}
              onNewProduct={openNewProductEditor}
              onNavigate={setTab}
              onNavigateCategory={(cat) => {
                setCategoryFilter(cat)
                setTab('products')
              }}
              onNavigateLowStock={() => {
                setStockFilter('low')
                setTab('inventory')
              }}
              onExportCsv={exportTransactionsCsv}
            />
          )}

          {tab === 'visual-editor' && (
            <VisualEditorView
              siteContent={siteContent}
              categories={categories}
              products={products}
              onUpdateSiteContent={onUpdateSiteContent}
              onNavigateCategories={() => setTab('categories')}
              onNavigateProducts={() => setTab('products')}
              onBackToStore={onBackToStore}
              notify={notify}
            />
          )}

          {tab === 'products' && (
            <ProductsView
              allCount={products.length}
              activeCount={activeProductsCount}
              categories={categories}
              filteredProducts={filteredProducts}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onBackToStore={onBackToStore}
              onNewProduct={openNewProductEditor}
              onEditProduct={openEditProductEditor}
              onDuplicateProduct={onDuplicateProduct}
              onUpdateProduct={onUpdateProduct}
              onAdjustStock={onAdjustStock}
              onDeleteProduct={onDeleteProduct}
            />
          )}

          {tab === 'categories' && (
            <CategoriesView
              categories={categories}
              products={products}
              onBackToStore={onBackToStore}
              onCreateCategory={onCreateCategory}
              onUpdateCategory={onUpdateCategory}
              onDeleteCategory={onDeleteCategory}
              notify={notify}
            />
          )}

          {tab === 'product-editor' && (
            <ProductEditorView
              editingProduct={editingProduct}
              categories={categories}
              suppliers={suppliers}
              formName={formName}
              setFormName={setFormName}
              formSku={formSku}
              setFormSku={setFormSku}
              formCategory={formCategory}
              setFormCategory={setFormCategory}
              formFit={formFit}
              setFormFit={setFormFit}
              formPrice={formPrice}
              setFormPrice={setFormPrice}
              formOldPrice={formOldPrice}
              setFormOldPrice={setFormOldPrice}
              formCostPrice={formCostPrice}
              setFormCostPrice={setFormCostPrice}
              formStock={formStock}
              setFormStock={setFormStock}
              formReorder={formReorder}
              setFormReorder={setFormReorder}
              formSupplierId={formSupplierId}
              setFormSupplierId={setFormSupplierId}
              formBin={formBin}
              setFormBin={setFormBin}
              formBadge={formBadge}
              setFormBadge={setFormBadge}
              formPlacement={formPlacement}
              setFormPlacement={setFormPlacement}
              formImage={formImage}
              setFormImage={setFormImage}
              formStatus={formStatus}
              setFormStatus={setFormStatus}
              formDesc={formDesc}
              setFormDesc={setFormDesc}
              onSubmit={handleSaveProduct}
              onCancel={() => setTab('products')}
              notify={notify}
            />
          )}

          {tab === 'inventory' && (
            <InventoryView
              products={products}
              filteredProducts={filteredProducts}
              suppliers={suppliers}
              totalUnits={totalUnits}
              inventoryCostValue={inventoryCostValue}
              lowStockCount={lowStockItems.length}
              stockFilter={stockFilter}
              setStockFilter={setStockFilter}
              onAdjustStock={onAdjustStock}
              onOpenPO={openPOFor}
            />
          )}

          {tab === 'suppliers' && (
            <SuppliersView
              suppliers={suppliers}
              products={products}
              onOpenNewSupplier={() => setSupplierModalOpen(true)}
              onIssuePOForSupplier={(supId, prodId) =>
                openPOFor(prodId || products[0]?.id || 1, supId)
              }
            />
          )}

          {tab === 'purchase-orders' && (
            <PurchaseOrdersView
              filteredPOs={filteredPOs}
              products={products}
              suppliers={suppliers}
              poFilter={poFilter}
              setPoFilter={setPoFilter}
              onOpenNewPO={() => setPoModalOpen(true)}
              onAdvancePO={onAdvancePurchaseOrder}
            />
          )}

          {tab === 'transactions' && (
            <TransactionsView
              filteredTransactions={filteredTransactions}
              txFilter={txFilter}
              setTxFilter={setTxFilter}
              selectedTxId={selectedTxId}
              onSelectTx={setSelectedTxId}
              onExportCsv={exportTransactionsCsv}
            />
          )}
        </main>
      </div>

      {selectedTx && (
        <OrderDetailDrawer
          transaction={selectedTx}
          onClose={() => setSelectedTxId(null)}
          onUpdateStatus={onUpdateTransactionStatus}
        />
      )}

      {supplierModalOpen && (
        <SupplierModal
          supName={supName}
          setSupName={setSupName}
          supContact={supContact}
          setSupContact={setSupContact}
          supEmail={supEmail}
          setSupEmail={setSupEmail}
          supLead={supLead}
          setSupLead={setSupLead}
          supCountry={supCountry}
          setSupCountry={setSupCountry}
          supSpecialty={supSpecialty}
          setSupSpecialty={setSupSpecialty}
          onClose={() => setSupplierModalOpen(false)}
          onSubmit={handleSaveSupplier}
        />
      )}

      {poModalOpen && (
        <PurchaseOrderModal
          products={products}
          suppliers={suppliers}
          poProductId={poProductId}
          setPoProductId={setPoProductId}
          poSupplierId={poSupplierId}
          setPoSupplierId={setPoSupplierId}
          poQty={poQty}
          setPoQty={setPoQty}
          onClose={() => setPoModalOpen(false)}
          onSubmit={handleSavePO}
        />
      )}

      {/* Mobile Hamburger Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="admin-drawer-backdrop"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setMobileDrawerOpen(false)
          }}
        >
          <aside className="admin-mobile-drawer" role="dialog" aria-modal="true" aria-label="Admin navigation menu">
            <div className="amd-head">
              <button
                type="button"
                className="rail-brand"
                onClick={() => selectTab('overview')}
              >
                <span className="rail-logo-mark">
                  <svg viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
                    <path d="M5 7 L21 3 L18 8 L5 12 Z" fill="currentColor" />
                    <path d="M5 14 L17 11 L14 16 L5 19 Z" fill="currentColor" />
                    <circle cx="9" cy="22" r="2.6" fill="currentColor" />
                  </svg>
                </span>
                <span className="rail-brand-text">
                  <strong>AutozPro</strong>
                  <small>Commerce Console</small>
                </span>
              </button>

              <button
                type="button"
                className="amd-close-btn"
                aria-label="Close navigation menu"
                onClick={() => setMobileDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <nav className="rail-groups amd-groups">
              {navGroups.map((grp) => (
                <div className="rail-group" key={`m-${grp.group}`}>
                  <span className="rail-group-label">{grp.group}</span>
                  {grp.items.map((item) => {
                    const Icon = item.icon
                    const active = tab === item.id
                    return (
                      <button
                        key={`m-${item.id}`}
                        type="button"
                        className={`rail-nav-btn amd-nav-btn ${active ? 'is-active' : ''}`}
                        onClick={() => selectTab(item.id)}
                      >
                        <span className="rail-nav-icon">
                          <Icon size={17} strokeWidth={2} />
                        </span>
                        <span className="rail-nav-text">{item.label}</span>
                        {item.badge !== undefined && (
                          <em className={`rail-nav-badge ${item.warn ? 'is-warn' : ''}`}>
                            {item.badge}
                          </em>
                        )}
                      </button>
                    )
                  })}
                </div>
              ))}
            </nav>

            <div className="rail-footer amd-footer">
              <div className="rail-sync-box">
                <i className={syncStatus === 'offline' ? 'is-offline' : ''} />
                <div>
                  <b>
                    {syncStatus === 'offline'
                      ? 'Offline Preview'
                      : syncStatus === 'connecting'
                        ? 'Connecting Storefront...'
                        : 'Storefront Live Sync'}
                  </b>
                  <span>
                    {activeProductsCount} active SKUs live
                    {lastSyncedAt
                      ? ` · ${new Date(lastSyncedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}`
                      : ''}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="rail-storefront-btn amd-storefront-btn"
                onClick={() => {
                  setMobileDrawerOpen(false)
                  onBackToStore()
                }}
              >
                <ExternalLink size={16} />
                <span>View Storefront</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
