import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { AdminPanel } from './AdminPanel'
import type {
  CategoryItem,
  Product,
  PurchaseOrder,
  SiteContent,
  Supplier,
  Transaction,
} from '../../shared/data'
import { fetchDevPorts, useStoreSync } from '../../shared/useStoreSync'

export function AdminApp() {
  const {
    products,
    categories,
    suppliers,
    purchaseOrders,
    transactions,
    siteContent,
    syncStatus,
    lastSyncedAt,
    mutateStore,
  } = useStoreSync()
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const notify = (message: string) => setToast(message)

  const handleBackToStore = async (hash = '') => {
    const ports = await fetchDevPorts()
    const currentOrigin = window.location.origin
    const suffix = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : ''

    if (ports.storefront && ports.storefront !== currentOrigin) {
      window.open(`${ports.storefront}${suffix}`, '_blank', 'noopener,noreferrer')
      return
    }

    const fallbackPort = window.location.port === '5173' ? '5174' : '5173'
    const fallbackUrl = `http://localhost:${fallbackPort}`
    try {
      const probe = await fetch(`${fallbackUrl}/__api/ports`)
      if (probe.ok) {
        window.open(`${fallbackUrl}${suffix}`, '_blank', 'noopener,noreferrer')
        return
      }
    } catch {
      // Probe failed
    }

    notify('Run "npm run dev" inside the 2nd/ folder to preview the audience storefront')
  }

  const handleCreateProduct = (newProd: Omit<Product, 'id' | 'rating' | 'reviews'>) => {
    mutateStore((prev) => {
      const nextId = Math.max(0, ...prev.products.map((p) => p.id)) + 1
      return {
        ...prev,
        products: [{ ...newProd, id: nextId, rating: 5.0, reviews: '1' }, ...prev.products],
      }
    })
    notify(
      newProd.status === 'Active'
        ? `Published "${newProd.name}" live to storefront`
        : `Saved "${newProd.name}" as Draft`,
    )
  }

  const handleUpdateProduct = (updated: Product) => {
    mutateStore((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === updated.id ? updated : p)),
    }))
    notify(`Updated "${updated.name}" (${updated.status})`)
  }

  const handleDuplicateProduct = (source: Product) => {
    mutateStore((prev) => {
      const nextId = Math.max(0, ...prev.products.map((p) => p.id)) + 1
      const copy: Product = {
        ...source,
        id: nextId,
        name: `${source.name} (Copy)`,
        sku: `${source.sku}-COPY-${nextId}`,
        status: 'Draft',
        rating: 5.0,
        reviews: '0',
      }
      return {
        ...prev,
        products: [copy, ...prev.products],
      }
    })
    notify(`Duplicated "${source.name}" as Draft`)
  }

  const handleDeleteProduct = (id: number) => {
    mutateStore((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }))
    notify('Product removed from catalog')
  }

  const handleAdjustStock = (id: number, delta: number) => {
    mutateStore((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p,
      ),
    }))
    notify(`Inventory updated (${delta > 0 ? `+${delta}` : delta} units)`)
  }

  const handleCreateSupplier = (newSup: Omit<Supplier, 'id'>) => {
    mutateStore((prev) => ({
      ...prev,
      suppliers: [...prev.suppliers, { ...newSup, id: `sup-${prev.suppliers.length + 1}` }],
    }))
    notify(`Supplier "${newSup.name}" added`)
  }

  const handleCreatePO = (po: Omit<PurchaseOrder, 'id' | 'createdAt' | 'status'>) => {
    const id = `PO-${Math.floor(9403 + Math.random() * 500)}`
    mutateStore((prev) => ({
      ...prev,
      purchaseOrders: [
        { ...po, id, status: 'Ordered', createdAt: new Date().toISOString().slice(0, 10) },
        ...prev.purchaseOrders,
      ],
    }))
    notify(`Purchase Order ${id} issued`)
  }

  const handleAdvancePO = (poId: string) => {
    const target = purchaseOrders.find((po) => po.id === poId)
    if (!target) return
    if (target.status === 'Ordered') {
      mutateStore((prev) => ({
        ...prev,
        purchaseOrders: prev.purchaseOrders.map((po) =>
          po.id === poId ? { ...po, status: 'In Transit' } : po,
        ),
      }))
      notify(`${poId} marked In Transit`)
    } else if (target.status === 'In Transit') {
      mutateStore((prev) => ({
        ...prev,
        purchaseOrders: prev.purchaseOrders.map((po) =>
          po.id === poId ? { ...po, status: 'Received' } : po,
        ),
        products: prev.products.map((p) =>
          p.id === target.productId ? { ...p, stock: p.stock + target.quantity } : p,
        ),
      }))
      notify(`${poId} received — +${target.quantity} units added to inventory`)
    }
  }

  const handleUpdateTxStatus = (txId: string, status: Transaction['status']) => {
    mutateStore((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) => (t.id === txId ? { ...t, status } : t)),
    }))
    notify(`Order ${txId} marked ${status}`)
  }

  const handleCreateCategory = (cat: Omit<CategoryItem, 'id' | 'count'>) => {
    const slug = cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)
    const id = `cat-${slug}-${Date.now().toString(36)}`
    mutateStore((prev) => ({
      ...prev,
      categories: [...prev.categories, { ...cat, id, count: '0 products' }],
    }))
    notify(`Category "${cat.name}" published live`)
  }

  const handleUpdateCategory = (updated: CategoryItem, previousName: string) => {
    mutateStore((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === updated.id ? updated : c)),
      products:
        previousName !== updated.name
          ? prev.products.map((p) =>
              p.category.toLowerCase() === previousName.toLowerCase()
                ? { ...p, category: updated.name }
                : p,
            )
          : prev.products,
    }))
    notify(`Updated category "${updated.name}"`)
  }

  const handleDeleteCategory = (id: string) => {
    mutateStore((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }))
    notify('Category removed')
  }

  const handleUpdateSiteContent = (updater: (prev: SiteContent) => SiteContent) => {
    mutateStore((prev) => ({
      ...prev,
      siteContent: updater(prev.siteContent),
    }))
  }

  return (
    <>
      <AdminPanel
        products={products}
        categories={categories}
        suppliers={suppliers}
        purchaseOrders={purchaseOrders}
        transactions={transactions}
        siteContent={siteContent}
        syncStatus={syncStatus}
        lastSyncedAt={lastSyncedAt}
        onBackToStore={handleBackToStore}
        onCreateProduct={handleCreateProduct}
        onUpdateProduct={handleUpdateProduct}
        onDuplicateProduct={handleDuplicateProduct}
        onDeleteProduct={handleDeleteProduct}
        onCreateCategory={handleCreateCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
        onUpdateSiteContent={handleUpdateSiteContent}
        onAdjustStock={handleAdjustStock}
        onCreateSupplier={handleCreateSupplier}
        onCreatePurchaseOrder={handleCreatePO}
        onAdvancePurchaseOrder={handleAdvancePO}
        onUpdateTransactionStatus={handleUpdateTxStatus}
        notify={notify}
      />
      {toast && (
        <div className="erp-toast" role="status">
          <span>
            <Check size={14} />
          </span>
          {toast}
        </div>
      )}
    </>
  )
}
