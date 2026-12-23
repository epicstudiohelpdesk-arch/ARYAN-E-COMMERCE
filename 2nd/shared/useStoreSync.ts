import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_SITE_CONTENT,
  categories as defaultCategories,
  initialPurchaseOrders,
  initialSuppliers,
  initialTransactions,
  products as initialProducts,
  type CategoryItem,
  type Product,
  type PurchaseOrder,
  type SiteContent,
  type Supplier,
  type Transaction,
} from './data'

export type StoreSnapshot = {
  products: Product[]
  categories: CategoryItem[]
  suppliers: Supplier[]
  purchaseOrders: PurchaseOrder[]
  transactions: Transaction[]
  siteContent: SiteContent
  updatedAt: number
}

export type SyncStatus = 'connecting' | 'live' | 'offline'

const DEFAULT_SNAPSHOT: StoreSnapshot = {
  products: initialProducts,
  categories: defaultCategories,
  suppliers: initialSuppliers,
  purchaseOrders: initialPurchaseOrders,
  transactions: initialTransactions,
  siteContent: DEFAULT_SITE_CONTENT,
  updatedAt: 0,
}

function normalizeSnapshot(raw: Partial<StoreSnapshot> | null | undefined): StoreSnapshot {
  const sc = raw?.siteContent
  return {
    products: Array.isArray(raw?.products) ? raw.products : DEFAULT_SNAPSHOT.products,
    categories: Array.isArray(raw?.categories) ? raw.categories : DEFAULT_SNAPSHOT.categories,
    suppliers: Array.isArray(raw?.suppliers) ? raw.suppliers : DEFAULT_SNAPSHOT.suppliers,
    purchaseOrders: Array.isArray(raw?.purchaseOrders)
      ? raw.purchaseOrders
      : DEFAULT_SNAPSHOT.purchaseOrders,
    transactions: Array.isArray(raw?.transactions) ? raw.transactions : DEFAULT_SNAPSHOT.transactions,
    siteContent: sc
      ? {
          ...DEFAULT_SITE_CONTENT,
          ...sc,
          hero: { ...DEFAULT_SITE_CONTENT.hero, ...(sc.hero || {}) },
          promoCards: {
            yellow: { ...DEFAULT_SITE_CONTENT.promoCards.yellow, ...(sc.promoCards?.yellow || {}) },
            blue: { ...DEFAULT_SITE_CONTENT.promoCards.blue, ...(sc.promoCards?.blue || {}) },
            blackTop: {
              ...DEFAULT_SITE_CONTENT.promoCards.blackTop,
              ...(sc.promoCards?.blackTop || {}),
            },
            blackBottom: {
              ...DEFAULT_SITE_CONTENT.promoCards.blackBottom,
              ...(sc.promoCards?.blackBottom || {}),
            },
          },
          workshop: { ...DEFAULT_SITE_CONTENT.workshop, ...(sc.workshop || {}) },
          bottomBanners: [
            { ...DEFAULT_SITE_CONTENT.bottomBanners[0], ...(sc.bottomBanners?.[0] || {}) },
            { ...DEFAULT_SITE_CONTENT.bottomBanners[1], ...(sc.bottomBanners?.[1] || {}) },
            { ...DEFAULT_SITE_CONTENT.bottomBanners[2], ...(sc.bottomBanners?.[2] || {}) },
          ],
          serviceStrip: [
            { ...DEFAULT_SITE_CONTENT.serviceStrip[0], ...(sc.serviceStrip?.[0] || {}) },
            { ...DEFAULT_SITE_CONTENT.serviceStrip[1], ...(sc.serviceStrip?.[1] || {}) },
            { ...DEFAULT_SITE_CONTENT.serviceStrip[2], ...(sc.serviceStrip?.[2] || {}) },
            { ...DEFAULT_SITE_CONTENT.serviceStrip[3], ...(sc.serviceStrip?.[3] || {}) },
          ],
          footer: { ...DEFAULT_SITE_CONTENT.footer, ...(sc.footer || {}) },
        }
      : DEFAULT_SITE_CONTENT,
    updatedAt: typeof raw?.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  }
}

export function useStoreSync() {
  const [snapshot, setSnapshot] = useState<StoreSnapshot>(DEFAULT_SNAPSHOT)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('connecting')
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null)
  const lastUpdatedRef = useRef<number>(0)

  const applyServerSnapshot = useCallback((incoming: Partial<StoreSnapshot> | null | undefined) => {
    if (!incoming || typeof incoming.updatedAt !== 'number') return false
    if (incoming.updatedAt > lastUpdatedRef.current) {
      lastUpdatedRef.current = incoming.updatedAt
      setSnapshot(normalizeSnapshot(incoming))
      setLastSyncedAt(Date.now())
      setSyncStatus('live')
      return true
    }
    return false
  }, [])

  const pushSnapshot = useCallback(async (next: StoreSnapshot) => {
    lastUpdatedRef.current = next.updatedAt
    try {
      const res = await fetch('/__api/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next),
      })
      if (res.ok) {
        const payload = (await res.json()) as { data?: Partial<StoreSnapshot>; stale?: boolean }
        setSyncStatus('live')
        setLastSyncedAt(Date.now())
        if (payload.stale && payload.data && typeof payload.data.updatedAt === 'number') {
          lastUpdatedRef.current = payload.data.updatedAt
          setSnapshot(normalizeSnapshot(payload.data))
        }
      } else {
        setSyncStatus('offline')
      }
    } catch {
      setSyncStatus('offline')
    }
  }, [])

  useEffect(() => {
    let active = true
    let eventSource: EventSource | null = null

    const syncFromServer = async () => {
      try {
        const res = await fetch('/__api/store')
        if (!res.ok) {
          if (active) setSyncStatus('offline')
          return
        }
        const payload = (await res.json()) as { ok?: boolean; data?: Partial<StoreSnapshot> | null }
        if (!active) return
        if (payload.data && typeof payload.data.updatedAt === 'number') {
          setSyncStatus('live')
          setLastSyncedAt(Date.now())
          applyServerSnapshot(payload.data)
        } else if (lastUpdatedRef.current === 0) {
          const seeded: StoreSnapshot = { ...DEFAULT_SNAPSHOT, updatedAt: Date.now() }
          setSnapshot(seeded)
          pushSnapshot(seeded)
        }
      } catch {
        if (active) setSyncStatus('offline')
      }
    }

    syncFromServer()

    if (typeof EventSource !== 'undefined') {
      try {
        eventSource = new EventSource('/__api/events')
        eventSource.onmessage = (event) => {
          if (!active) return
          try {
            const payload = JSON.parse(event.data) as { data?: Partial<StoreSnapshot> }
            setSyncStatus('live')
            if (payload.data) {
              applyServerSnapshot(payload.data)
            }
          } catch {
            // Ignore malformed SSE event
          }
        }
        eventSource.onerror = () => {
          // Polling fallback remains active
        }
      } catch {
        // Fallback
      }
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncFromServer()
      }
    }, 1500)

    const onFocus = () => syncFromServer()
    window.addEventListener('focus', onFocus)

    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', onFocus)
      eventSource?.close()
    }
  }, [applyServerSnapshot, pushSnapshot])

  const mutateStore = useCallback(
    (updater: (prev: StoreSnapshot) => Omit<StoreSnapshot, 'updatedAt'>) => {
      setSnapshot((prev) => {
        const nextTs = Math.max(Date.now(), prev.updatedAt + 1)
        const updated = normalizeSnapshot({ ...updater(prev), updatedAt: nextTs })
        pushSnapshot(updated)
        return updated
      })
    },
    [pushSnapshot],
  )

  return {
    products: snapshot.products,
    categories: snapshot.categories,
    suppliers: snapshot.suppliers,
    purchaseOrders: snapshot.purchaseOrders,
    transactions: snapshot.transactions,
    siteContent: snapshot.siteContent,
    syncStatus,
    lastSyncedAt,
    mutateStore,
  }
}

export async function uploadProductImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read image'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => resolve(String(reader.result))
      img.onload = () => {
        const maxSide = 900
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(String(reader.result))
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/webp', 0.86))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })

  try {
    const res = await fetch('/__api/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl, filename: file.name }),
    })
    if (res.ok) {
      const payload = (await res.json()) as { ok?: boolean; url?: string }
      if (payload.ok && payload.url) return payload.url
    }
  } catch {
    // Offline fallback uses resized data URL directly
  }
  return dataUrl
}

export async function fetchDevPorts(): Promise<{ storefront?: string; admin?: string }> {
  try {
    const res = await fetch('/__api/ports')
    if (!res.ok) return {}
    return (await res.json()) as { storefront?: string; admin?: string }
  } catch {
    return {}
  }
}
