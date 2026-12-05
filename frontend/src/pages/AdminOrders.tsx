import React, { useState, useEffect, useCallback } from 'react'
import { getOrders, updateOrderStatus, formatMoney } from '../api'
import type { Order } from '../api'
import styles from './AdminOrders.module.css'

const STATUS_LABELS: Record<string, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã huỷ',
}

const ALL_STATUSES: Order['status'][] = ['New', 'Shipping', 'Completed', 'Cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [updating, setUpdating] = useState<number | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    getOrders().then(setOrders).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const handleStatus = async (order: Order, status: Order['status']) => {
    setUpdating(order.id)
    try {
      await updateOrderStatus(order.id, status)
      load()
    } finally {
      setUpdating(null)
    }
  }

  const statusClass = (s: string) => {
    if (s === 'New') return styles.statusNew
    if (s === 'Shipping') return styles.statusShipping
    if (s === 'Completed') return styles.statusCompleted
    if (s === 'Cancelled') return styles.statusCancelled
    return ''
  }

  return (
    <main className={styles.main}>
      <h1>Quản lý đơn hàng</h1>
      {loading ? (
        <div className={styles.state}>Đang tải...</div>
      ) : orders.length === 0 ? (
        <div className={styles.state}>Chưa có đơn hàng nào.</div>
      ) : (
        <div className={styles.list}>
          {orders.map(o => (
            <div key={o.id} className={styles.card}>
              <div className={styles.cardTop} onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                <div className={styles.left}>
                  <span className={styles.code}>{o.code}</span>
                  <span className={styles.customer}>{o.customer_name}</span>
                  <span className={styles.phone}>{o.customer_phone}</span>
                </div>
                <div className={styles.right}>
                  <span className={styles.total}>{formatMoney(o.total)}</span>
                  <span className={`${styles.status} ${statusClass(o.status)}`}>
                    {STATUS_LABELS[o.status]}
                  </span>
                  <span className={styles.toggle}>{expanded === o.id ? '▲' : '▼'}</span>
                </div>
              </div>

              {expanded === o.id && (
                <div className={styles.detail}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Email:</span>
                    <span>{o.customer_email}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Địa chỉ:</span>
                    <span>{o.customer_address}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Ngày đặt:</span>
                    <span>{new Date(o.created_at).toLocaleString('vi-VN')}</span>
                  </div>

                  <div className={styles.lines}>
                    {o.lines.map((l, i) => (
                      <div key={i} className={styles.line}>
                        <span>{l.product_name} × {l.quantity}</span>
                        <span>{formatMoney(l.unit_price * l.quantity)}</span>
                      </div>
                    ))}
                    <div className={styles.lineSep} />
                    <div className={styles.line}>
                      <span>Phí vận chuyển</span>
                      <span>{o.shipping_fee === 0 ? 'Miễn phí' : formatMoney(o.shipping_fee)}</span>
                    </div>
                    <div className={`${styles.line} ${styles.lineTotal}`}>
                      <span>Tổng</span>
                      <span>{formatMoney(o.total)}</span>
                    </div>
                  </div>

                  <div className={styles.statusRow}>
                    <span className={styles.infoLabel}>Trạng thái:</span>
                    <select
                      value={o.status}
                      disabled={updating === o.id}
                      onChange={e => handleStatus(o, e.target.value as Order['status'])}
                    >
                      {ALL_STATUSES.map(s => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
