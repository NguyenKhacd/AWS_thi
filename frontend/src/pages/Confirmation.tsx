import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getOrderByCode, formatMoney } from '../api'
import type { Order } from '../api'
import styles from './Confirmation.module.css'

export default function Confirmation() {
  const { code } = useParams<{ code: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!code) return
    getOrderByCode(code)
      .then(setOrder)
      .finally(() => setLoading(false))
  }, [code])

  if (loading) return <div className={styles.state}>Đang tải...</div>
  if (!order) return <div className={styles.state}>Không tìm thấy đơn hàng.</div>

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <div className={styles.icon}>✓</div>
        <h1>Đặt hàng thành công!</h1>
        <p className={styles.sub}>Chúng tôi sẽ liên hệ sớm để xác nhận đơn.</p>
        <div className={styles.code}>
          Mã đơn: <span>{order.code}</span>
        </div>
        <div className={styles.detail}>
          <div className={styles.row}><span>Tên</span><span>{order.customer_name}</span></div>
          <div className={styles.row}><span>SĐT</span><span>{order.customer_phone}</span></div>
          <div className={styles.row}><span>Địa chỉ</span><span>{order.customer_address}</span></div>
        </div>
        <div className={styles.lines}>
          {order.lines.map((l, i) => (
            <div key={i} className={styles.line}>
              <span>{l.product_name} × {l.quantity}</span>
              <span>{formatMoney(l.unit_price * l.quantity)}</span>
            </div>
          ))}
        </div>
        <div className={styles.total}>
          <span>Tổng cộng</span>
          <span>{formatMoney(order.total)}</span>
        </div>
        <Link to="/" className={styles.homeLink}>Tiếp tục mua hàng</Link>
      </div>
    </main>
  )
}
