import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export interface Product {
  id: string
  name: string
  category: string
  grade: 'A' | 'B' | 'C' | 'Parts'
  battery: number | null
  price: number
  stock: number
  image: string
  description: string
}

export interface OrderLine {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: number
  code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: OrderLine[]
  subtotal: number
  shipping_fee: number
  total: number
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled'
  created_at: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface PlaceOrderPayload {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: { product_id: string; quantity: number }[]
}

// Products
export const getProducts = (params?: {
  search?: string
  category?: string
  grade?: string
  sort?: string
}) => api.get<Product[]>('/products', { params }).then(r => r.data)

export const getProduct = (id: string) =>
  api.get<Product>(`/products/${id}`).then(r => r.data)

export const createProduct = (data: Partial<Product>) =>
  api.post<Product>('/products', data).then(r => r.data)

export const updateProduct = (id: string, data: Partial<Product>) =>
  api.put<Product>(`/products/${id}`, data).then(r => r.data)

export const deleteProduct = (id: string) =>
  api.delete(`/products/${id}`).then(r => r.data)

// Orders
export const placeOrder = (payload: PlaceOrderPayload) =>
  api.post<Order>('/orders', payload).then(r => r.data)

export const getOrders = () =>
  api.get<Order[]>('/orders').then(r => r.data)

export const getOrderByCode = (code: string) =>
  api.get<Order>(`/orders/${code}`).then(r => r.data)

export const updateOrderStatus = (id: number, status: Order['status']) =>
  api.patch<Order>(`/orders/${id}/status`, { status }).then(r => r.data)

export const lookupOrdersByPhone = (phone: string) =>
  api.get<Order[]>('/orders/lookup', { params: { phone } }).then(r => r.data)

// Helpers
export const formatMoney = (amount: number): string =>
  amount.toLocaleString('vi-VN').replace(/\./g, '.') + ' ₫'

export const SHIPPING_FEE = 30000
export const FREE_SHIPPING_THRESHOLD = 500000

export const calcShipping = (subtotal: number): number =>
  subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE

export const getImageUrl = (imagePath: string): string =>
  `/api/images/${imagePath.replace('images/', '')}`
