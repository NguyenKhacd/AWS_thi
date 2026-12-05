import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCartContext } from '../App'
import styles from './Header.module.css'

export default function Header() {
  const { totalItems } = useCartContext()
  const navigate = useNavigate()

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.logo}>
          Take Ownership
        </Link>
        <nav className={styles.nav}>
          <Link to="/">Cửa hàng</Link>
          <Link to="/admin/products">Sản phẩm</Link>
          <Link to="/admin/orders">Đơn hàng</Link>
        </nav>
        <button className={styles.cartBtn} onClick={() => navigate('/cart')}>
          🛒 <span className={styles.badge}>{totalItems}</span>
        </button>
      </div>
    </header>
  )
}
