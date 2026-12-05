import React, { useState, useEffect, useCallback } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api'
import type { Product } from '../api'
import { formatMoney } from '../api'
import GradeBadge from '../components/GradeBadge'
import styles from './AdminProducts.module.css'

const EMPTY: Partial<Product> = {
  name: '', category: 'laptop', grade: 'A', battery: undefined,
  price: 0, stock: 0, description: '', image: '',
}

const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']
const GRADES: Array<'A' | 'B' | 'C' | 'Parts'> = ['A', 'B', 'C', 'Parts']
const ACCESSORY_CATS = ['phu-kien']

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    getProducts().then(setProducts).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const openNew = () => { setEditing({ ...EMPTY }); setIsNew(true); setError('') }
  const openEdit = (p: Product) => { setEditing({ ...p }); setIsNew(false); setError('') }
  const close = () => { setEditing(null); setError('') }

  const needsBattery = editing && !ACCESSORY_CATS.includes(editing.category || '')

  const handleSave = async () => {
    if (!editing) return
    setError('')
    if (!editing.name?.trim()) { setError('Tên là bắt buộc.'); return }
    if (!editing.price || editing.price <= 0) { setError('Giá phải lớn hơn 0.'); return }
    if (needsBattery && (editing.battery === undefined || editing.battery === null)) {
      setError('Pin là bắt buộc cho loại này.'); return
    }
    setSaving(true)
    try {
      if (isNew) {
        await createProduct({ ...editing, battery: needsBattery ? editing.battery : null })
      } else {
        await updateProduct(editing.id!, { ...editing, battery: needsBattery ? editing.battery : null })
      }
      close()
      load()
    } catch {
      setError('Lưu thất bại. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id)
      setConfirmDelete(null)
      load()
    } catch {
      setConfirmDelete(null)
    }
  }

  return (
    <main className={styles.main}>
      <div className={styles.top}>
        <h1>Quản lý sản phẩm</h1>
        <button className={styles.addBtn} onClick={openNew}>+ Thêm sản phẩm</button>
      </div>

      {loading ? (
        <div className={styles.state}>Đang tải...</div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Tên</th><th>Danh mục</th><th>Hạng</th><th>Pin</th><th>Giá</th><th>Kho</th><th></th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td className={styles.nameCell}>{p.name}</td>
                  <td>{p.category}</td>
                  <td><GradeBadge grade={p.grade} /></td>
                  <td>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                  <td className={styles.mono}>{formatMoney(p.price)}</td>
                  <td className={styles.mono}>{p.stock}</td>
                  <td className={styles.actions}>
                    <button className={styles.editBtn} onClick={() => openEdit(p)}>Sửa</button>
                    <button className={styles.deleteBtn} onClick={() => setConfirmDelete(p.id)}>Xoá</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {editing && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <h2>{isNew ? 'Thêm sản phẩm' : 'Sửa sản phẩm'}</h2>
            <div className={styles.fields}>
              <label>Tên *</label>
              <input value={editing.name || ''} onChange={e => setEditing(x => ({ ...x, name: e.target.value }))} />

              <label>Danh mục</label>
              <select value={editing.category || 'laptop'} onChange={e => setEditing(x => ({ ...x, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              <label>Hạng</label>
              <select value={editing.grade || 'A'} onChange={e => setEditing(x => ({ ...x, grade: e.target.value as Product['grade'] }))}>
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>

              {needsBattery && (
                <>
                  <label>Pin (%) *</label>
                  <input type="number" min={0} max={100} value={editing.battery ?? ''} onChange={e => setEditing(x => ({ ...x, battery: Number(e.target.value) }))} />
                </>
              )}

              <label>Giá (VND) *</label>
              <input type="number" min={0} value={editing.price ?? ''} onChange={e => setEditing(x => ({ ...x, price: Number(e.target.value) }))} />

              <label>Tồn kho</label>
              <input type="number" min={0} value={editing.stock ?? ''} onChange={e => setEditing(x => ({ ...x, stock: Number(e.target.value) }))} />

              <label>Mô tả</label>
              <textarea rows={3} value={editing.description || ''} onChange={e => setEditing(x => ({ ...x, description: e.target.value }))} />

              <label>Ảnh (đường dẫn)</label>
              <input value={editing.image || ''} onChange={e => setEditing(x => ({ ...x, image: e.target.value }))} />
            </div>
            {error && <p className={styles.error}>{error}</p>}
            <div className={styles.modalActions}>
              <button className={styles.cancelBtn} onClick={close}>Huỷ</button>
              <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
                {saving ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete */}
      {confirmDelete && (
        <div className={styles.overlay}>
          <div className={styles.confirm}>
            <p>Xác nhận xoá sản phẩm này?</p>
            <div className={styles.modalActions}>
              <button className={styles.cancelBtn} onClick={() => setConfirmDelete(null)}>Huỷ</button>
              <button className={styles.deleteConfirmBtn} onClick={() => handleDelete(confirmDelete)}>Xoá</button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
