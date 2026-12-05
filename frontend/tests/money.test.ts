import { describe, it, expect } from 'vitest'
import { formatMoney, calcShipping, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../src/api'

describe('formatMoney', () => {
  it('formats zero', () => {
    expect(formatMoney(0)).toBe('0 ₫')
  })

  it('formats 190000', () => {
    expect(formatMoney(190000)).toContain('₫')
    expect(formatMoney(190000)).toContain('190')
  })

  it('formats 14900000', () => {
    const result = formatMoney(14900000)
    expect(result).toContain('₫')
    expect(result).toContain('14')
  })
})

describe('calcShipping', () => {
  it('charges 30000 below threshold', () => {
    expect(calcShipping(0)).toBe(SHIPPING_FEE)
    expect(calcShipping(499999)).toBe(SHIPPING_FEE)
  })

  it('free at exactly threshold', () => {
    expect(calcShipping(FREE_SHIPPING_THRESHOLD)).toBe(0)
  })

  it('free above threshold', () => {
    expect(calcShipping(1000000)).toBe(0)
  })
})
