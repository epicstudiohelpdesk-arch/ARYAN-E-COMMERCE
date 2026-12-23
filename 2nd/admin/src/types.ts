import type {
  CategoryItem,
  Product,
  PurchaseOrder,
  SiteContent,
  Supplier,
  Transaction,
} from '../../shared/data'
import type { SyncStatus } from '../../shared/useStoreSync'

export type AdminTab =
  | 'overview'
  | 'visual-editor'
  | 'products'
  | 'product-editor'
  | 'categories'
  | 'inventory'
  | 'suppliers'
  | 'purchase-orders'
  | 'transactions'

export type AdminPanelProps = {
  products: Product[]
  categories: CategoryItem[]
  suppliers: Supplier[]
  purchaseOrders: PurchaseOrder[]
  transactions: Transaction[]
  siteContent: SiteContent
  syncStatus: SyncStatus
  lastSyncedAt: number | null
  onBackToStore: (hash?: string) => void
  onCreateProduct: (product: Omit<Product, 'id' | 'rating' | 'reviews'>) => void
  onUpdateProduct: (product: Product) => void
  onDuplicateProduct: (product: Product) => void
  onDeleteProduct: (id: number) => void
  onCreateCategory: (category: Omit<CategoryItem, 'id' | 'count'>) => void
  onUpdateCategory: (category: CategoryItem, previousName: string) => void
  onDeleteCategory: (id: string) => void
  onUpdateSiteContent: (updater: (prev: SiteContent) => SiteContent) => void
  onAdjustStock: (id: number, delta: number) => void
  onCreateSupplier: (supplier: Omit<Supplier, 'id'>) => void
  onCreatePurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'createdAt' | 'status'>) => void
  onAdvancePurchaseOrder: (poId: string) => void
  onUpdateTransactionStatus: (txId: string, status: Transaction['status']) => void
  notify: (message: string) => void
}

export const productCategories = [
  'Brakes & rotors',
  'Wheels & tires',
  'Lighting',
  'Electrical',
  'Oil & fluids',
  'Suspension',
  'Air & fuel delivery',
  'Cooling & heating',
  'Interior & accessories',
  'Engines & components',
  'Brake systems',
  'Exterior & accessories',
]

export const revenueSeries = [
  { day: 'Mon', revenue: 640, orders: 6 },
  { day: 'Tue', revenue: 910, orders: 8 },
  { day: 'Wed', revenue: 785, orders: 7 },
  { day: 'Thu', revenue: 1240, orders: 11 },
  { day: 'Fri', revenue: 1520, orders: 14 },
  { day: 'Sat', revenue: 1890, orders: 16 },
  { day: 'Sun', revenue: 1182, orders: 9 },
]
