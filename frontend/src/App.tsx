import React, { createContext, useContext } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useCart } from './hooks/useCart'
import type { CartItem } from './hooks/useCart'
import type { Product } from './api'

import Header from './components/Header'
import Home from './pages/Home'
import ProductPage from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'

interface CartContextType {
  items: CartItem[]
  addToCart: (product: Product, quantity: number) => void
  updateQuantity: (productId: string, quantity: number) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  totalItems: number
  subtotal: number
}

export const CartContext = createContext<CartContextType | null>(null)

export function useCartContext() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCartContext must be inside CartContext.Provider')
  return ctx
}

export default function App() {
  const cart = useCart()
  return (
    <CartContext.Provider value={cart}>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/confirmation/:code" element={<Confirmation />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
        </Routes>
      </BrowserRouter>
    </CartContext.Provider>
  )
}
