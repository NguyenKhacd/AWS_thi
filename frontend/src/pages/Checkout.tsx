import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartContext } from '../App'
import { placeOrder, formatMoney, calcShipping } from '../api'
import styles from './Checkout.module.css'

function validatePhone(phone: string): boolean {
  return /^0\d{9}$/.test(phone)
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export default function Checkout() {
  const { items, subtotal, clearCart } = useCartContext()
  const navigate = useNavigate()
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  if (items.length === 0) {
    navigate('/cart')
    return null
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Vui lòng nhập họ tên.'
    if (!form.phone.trim()) e.phone = 'Vui lòng nhập số điện thoại.'
    else if (!validatePhone(form.phone)) e.phone = 'Số điện thoại phải có đúng 10 số và bắt đầu bằng 0.'
    if (!form.email.trim()) e.email = 'Vui lòng nhập email.'
    else if (!validateEmail(form.email)) e.email = 'Email không hợp lệ.'
    if (!form.address.trim()) e.address = 'Vui lòng nhập địa chỉ.'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSubmitting(true)
    setServerError('')
    try {
      const order = await placeOrder({
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email,
        customer_address: form.address,
        lines: items.map(i => ({ product_id: i.product.id, quantity: i.quantity })),
      })
      clearCart()
      navigate(`/confirmation/${order.code}`)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setServerError(msg || 'Đặt hàng thất bại. Vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  const field = (key: keyof typeof form, label: string, type = 'text') => (
    <div className={styles.field}>
      <label>{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        className={errors[key] ? styles.inputError : ''}
      />
      {errors[key] && <span className={styles.error}>{errors[key]}</span>}
    </div>
  )

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Đặt hàng</h1>
      <div className={styles.layout}>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h2>Thông tin giao hàng</h2>
          {field('name', 'Họ tên')}
          {field('phone', 'Số điện thoại', 'tel')}
          {field('email', 'Email', 'email')}
          {field('address', 'Địa chỉ')}
          {serverError && <p className={styles.serverError}>{serverError}</p>}
          <button className={styles.submitBtn} type="submit" disabled={submitting}>
            {submitting ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
          </button>
        </form>

        <div className={styles.summary}>
          <h2>Đơn hàng</h2>
          {items.map(item => (
            <div key={item.product.id} className={styles.line}>
              <span>{item.product.name} × {item.quantity}</span>
              <span>{formatMoney(item.product.price * item.quantity)}</span>
            </div>
          ))}
          <div className={styles.sep} />
          <div className={styles.line}>
            <span>Tạm tính</span>
            <span>{formatMoney(subtotal)}</span>
          </div>
          <div className={styles.line}>
            <span>Phí vận chuyển</span>
            <span>{shipping === 0 ? 'Miễn phí' : formatMoney(shipping)}</span>
          </div>
          <div className={`${styles.line} ${styles.total}`}>
            <span>Tổng</span>
            <span>{formatMoney(total)}</span>
          </div>
        </div>
      </div>
    </main>
  )
}
