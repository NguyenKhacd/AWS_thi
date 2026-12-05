import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, getImageUrl, formatMoney } from '../api'
import type { Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import styles from './Home.module.css'

const CATEGORIES = [
  { slug: '', name: 'Tất cả' },
  { slug: 'laptop', name: 'Laptop' },
  { slug: 'dien-thoai', name: 'Điện thoại' },
  { slug: 'may-tinh-bang', name: 'Máy tính bảng' },
  { slug: 'phu-kien', name: 'Phụ kiện' },
]

const GRADES = [
  { code: '', name: 'Tất cả hạng' },
  { code: 'A', name: 'A — Như mới' },
  { code: 'B', name: 'B — Trầy nhẹ' },
  { code: 'C', name: 'C — Trầy rõ' },
  { code: 'Parts', name: 'Parts — Linh kiện' },
]

const SORTS = [
  { value: '', label: 'Mặc định' },
  { value: 'price_asc', label: 'Giá tăng dần' },
  { value: 'price_desc', label: 'Giá giảm dần' },
  { value: 'battery_desc', label: 'Pin cao nhất' },
]

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getProducts({ search, category, grade, sort })
      .then(setProducts)
      .finally(() => setLoading(false))
  }, [search, category, grade, sort])

  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <h1>Thiết bị đã qua sử dụng</h1>
        <p className={styles.sub}>Minh bạch về tình trạng và pin. Giá thật.</p>
      </section>

      <div className={styles.filters}>
        <input
          className={styles.search}
          placeholder="Tìm kiếm..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select value={category} onChange={e => setCategory(e.target.value)}>
          {CATEGORIES.map(c => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)}>
          {GRADES.map(g => (
            <option key={g.code} value={g.code}>{g.name}</option>
          ))}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)}>
          {SORTS.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className={styles.loading}>Đang tải...</div>
      ) : products.length === 0 ? (
        <div className={styles.empty}>Không tìm thấy sản phẩm.</div>
      ) : (
        <div className={styles.grid}>
          {products.map(p => (
            <Link key={p.id} to={`/products/${p.id}`} className={styles.card}>
              <div className={styles.imgWrap}>
                <img
                  src={getImageUrl(p.image)}
                  alt={p.name}
                  className={styles.img}
                  onError={e => {
                    ;(e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
                {p.stock === 0 && (
                  <div className={styles.soldOut}>Hết hàng</div>
                )}
              </div>
              <div className={styles.info}>
                <div className={styles.name}>{p.name}</div>
                <GradeBadge grade={p.grade} />
                {p.battery !== null && (
                  <div className={styles.battery}>
                    <BatteryBar value={p.battery} />
                  </div>
                )}
                <div className={styles.price}>{formatMoney(p.price)}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}
