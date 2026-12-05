import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, getImageUrl, formatMoney } from '../api'
import type { Product } from '../api'
import { useCartContext } from '../App'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import styles from './Product.module.css'

const GRADE_MEANING: Record<string, string> = {
  A: 'Như mới — không có vết xước đáng kể.',
  B: 'Trầy nhẹ — một vài vết xước nhỏ, chức năng hoàn chỉnh.',
  C: 'Trầy rõ — vết xước rõ ràng, nhưng mọi thứ hoạt động tốt.',
  Parts: 'Lấy linh kiện — không còn dùng được nguyên máy.',
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addToCart } = useCartContext()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getProduct(id)
      .then(p => { setProduct(p); setLoading(false) })
      .catch(() => { setError('Không tìm thấy sản phẩm.'); setLoading(false) })
  }, [id])

  if (loading) return <div className={styles.state}>Đang tải...</div>
  if (error || !product) return <div className={styles.state}>{error}</div>

  const canBuy = product.stock > 0

  const handleAdd = () => {
    addToCart(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <main className={styles.main}>
      <button className={styles.back} onClick={() => navigate(-1)}>← Quay lại</button>
      <div className={styles.layout}>
        <div className={styles.imgWrap}>
          <img
            src={getImageUrl(product.image)}
            alt={product.name}
            className={styles.img}
          />
        </div>
        <div className={styles.detail}>
          <h1 className={styles.name}>{product.name}</h1>
          <div className={styles.row}>
            <GradeBadge grade={product.grade} />
          </div>
          <p className={styles.gradeNote}>{GRADE_MEANING[product.grade]}</p>

          {product.battery !== null && (
            <div className={styles.batteryRow}>
              <span className={styles.label}>Pin:</span>
              <BatteryBar value={product.battery} />
            </div>
          )}

          <p className={styles.description}>{product.description}</p>

          <div className={styles.priceRow}>
            <span className={styles.price}>{formatMoney(product.price)}</span>
            <span className={styles.stock}>
              {product.stock > 0 ? `Còn ${product.stock} cái` : 'Hết hàng'}
            </span>
          </div>

          {canBuy && (
            <div className={styles.actions}>
              <div className={styles.qtyRow}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <button className={styles.addBtn} onClick={handleAdd}>
                {added ? '✓ Đã thêm' : 'Thêm vào giỏ'}
              </button>
              <button className={styles.buyBtn} onClick={() => { addToCart(product, qty); navigate('/cart') }}>
                Mua ngay
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
