import React from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCartContext } from '../App'
import { formatMoney, calcShipping } from '../api'
import styles from './Cart.module.css'

export default function Cart() {
  const { items, updateQuantity, removeFromCart, subtotal } = useCartContext()
  const navigate = useNavigate()
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <main className={styles.main}>
        <div className={styles.empty}>
          <p>Giỏ hàng trống.</p>
          <Link to="/" className={styles.link}>Quay lại cửa hàng</Link>
        </div>
      </main>
    )
  }

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Giỏ hàng</h1>
      <div className={styles.layout}>
        <div className={styles.items}>
          {items.map(item => (
            <div key={item.product.id} className={styles.row}>
              <div className={styles.info}>
                <Link to={`/products/${item.product.id}`} className={styles.name}>
                  {item.product.name}
                </Link>
                <span className={styles.unitPrice}>{formatMoney(item.product.price)} / cái</span>
              </div>
              <div className={styles.qtyRow}>
                <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.product.id, Math.min(item.product.stock, item.quantity + 1))}>+</button>
              </div>
              <span className={styles.lineTotal}>
                {formatMoney(item.product.price * item.quantity)}
              </span>
              <button className={styles.remove} onClick={() => removeFromCart(item.product.id)}>✕</button>
            </div>
          ))}
        </div>

        <div className={styles.summary}>
          <h2>Tóm tắt</h2>
          <div className={styles.summaryRow}>
            <span>Tạm tính</span>
            <span>{formatMoney(subtotal)}</span>
          </div>
          <div className={styles.summaryRow}>
            <span>Phí vận chuyển</span>
            <span>{shipping === 0 ? 'Miễn phí' : formatMoney(shipping)}</span>
          </div>
          {shipping > 0 && (
            <p className={styles.shippingNote}>
              Mua thêm {formatMoney(500000 - subtotal)} để miễn phí ship.
            </p>
          )}
          <div className={`${styles.summaryRow} ${styles.total}`}>
            <span>Tổng</span>
            <span>{formatMoney(total)}</span>
          </div>
          <button className={styles.checkoutBtn} onClick={() => navigate('/checkout')}>
            Đặt hàng
          </button>
        </div>
      </div>
    </main>
  )
}
