import React from 'react'
import { formatMoney } from '../api'

interface Props {
  amount: number
  className?: string
}

export default function Money({ amount, className }: Props) {
  return <span className={className}>{formatMoney(amount)}</span>
}
