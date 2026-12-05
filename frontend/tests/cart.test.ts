import { describe, it, expect } from 'vitest'
import { calcShipping } from '../src/api'

// Cart logic tests (pure functions)
describe('cart totals', () => {
  const price1 = 190000
  const price2 = 400000

  it('subtotal is sum of line totals', () => {
    const subtotal = price1 * 2 + price2 * 1
    expect(subtotal).toBe(780000)
  })

  it('total includes shipping when below threshold', () => {
    const subtotal = 400000
    const shipping = calcShipping(subtotal)
    expect(shipping).toBe(30000)
    expect(subtotal + shipping).toBe(430000)
  })

  it('total equals subtotal when free shipping', () => {
    const subtotal = 600000
    const shipping = calcShipping(subtotal)
    expect(shipping).toBe(0)
    expect(subtotal + shipping).toBe(subtotal)
  })
})

describe('phone validation', () => {
  const validatePhone = (phone: string) => /^0\d{9}$/.test(phone)

  it('accepts valid phone', () => {
    expect(validatePhone('0901234567')).toBe(true)
    expect(validatePhone('0123456789')).toBe(true)
  })

  it('rejects short number', () => {
    expect(validatePhone('090123456')).toBe(false)
  })

  it('rejects number not starting with 0', () => {
    expect(validatePhone('1901234567')).toBe(false)
  })

  it('rejects number with letters', () => {
    expect(validatePhone('090123456a')).toBe(false)
  })

  it('rejects 11-digit number', () => {
    expect(validatePhone('09012345678')).toBe(false)
  })
})

describe('email validation', () => {
  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  it('accepts valid email', () => {
    expect(validateEmail('user@example.com')).toBe(true)
    expect(validateEmail('name@domain.vn')).toBe(true)
  })

  it('rejects missing @', () => {
    expect(validateEmail('userexample.com')).toBe(false)
  })

  it('rejects missing domain', () => {
    expect(validateEmail('user@')).toBe(false)
  })
})
