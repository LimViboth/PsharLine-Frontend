export type Color = { name: string; hex: string }

export type Product = {
  id: number
  name: string
  category: string
  description: string
  price: number
  sizes: string[]
  colors: Color[]
  tone: string
  /** Photo URL, or null when the seller hasn't uploaded one (the gradient placeholder shows instead). */
  imageUrl: string | null
  stock: number
  sold: number
}
export type SellerProduct = Product & { active: boolean }

export type OrderStatus = "pending" | "confirmed" | "shipping" | "delivered" | "cancelled"

export type OrderItem = { name: string; size: string; color: string; quantity: number; unitPrice: number }

export type SellerOrder = {
  id: number
  code: string
  customer: string
  telegram: string | null
  phone: string
  address: string
  payment: "cod" | "khqr"
  paymentStatus: "unpaid" | "paid"
  status: OrderStatus
  total: number
  createdAt: string
  items: OrderItem[]
  shipment: { id: number; status: string; trackingCode: string | null } | null
}

export type DailyRevenue = { date: string; value: number }

export type Shop = { name: string; slug: string }

export type SellerProductFull = SellerProduct & { cost: number | null }

export type ShipmentStatus = "assigned" | "picked_up" | "in_transit" | "delivered" | "failed" | "cancelled"
export type ShipmentEvent = { status: string; note: string | null; at: string }

export type Courier = {
  id: number
  name: string
  phone: string | null
  kind: "own" | "partner"
  active: boolean
  openShipments: number
}

export type Shipment = {
  id: number
  status: ShipmentStatus
  trackingCode: string | null
  codAmount: number
  note: string | null
  createdAt: string
  updatedAt: string
  courierId: number | null
  courier: string | null
  courierPhone: string | null
  orderId: number
  orderCode: string
  customer: string
  phone: string
  address: string
  total: number
  payment: "cod" | "khqr"
  events: ShipmentEvent[]
}

export type ReadyOrder = {
  id: number
  code: string
  customer: string
  phone: string
  address: string
  total: number
  payment: "cod" | "khqr"
  paymentStatus: "paid" | "unpaid"
  createdAt: string
}

export type Supplier = {
  id: number
  name: string
  contactName: string | null
  phone: string | null
  email: string | null
  address: string | null
  notes: string | null
  active: boolean
  orderCount: number
}

export type PurchaseOrder = {
  id: number
  code: string
  status: "draft" | "ordered" | "received" | "cancelled"
  supplierId: number
  supplier: string
  expectedDate: string | null
  shippingCost: number
  notes: string | null
  createdAt: string
  orderedAt: string | null
  receivedAt: string | null
  items: { productId: number; name: string; quantity: number; unitCost: number }[]
  total: number
}

export type StockMovement = {
  id: number
  product: string
  delta: number
  reason: "initial" | "sale" | "cancel" | "purchase" | "adjustment"
  ref: string | null
  createdAt: string
}
