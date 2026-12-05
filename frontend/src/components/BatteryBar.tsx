import React from 'react'
import styles from './BatteryBar.module.css'

interface Props {
  value: number | null
}

export default function BatteryBar({ value }: Props) {
  if (value === null) return null
  const color =
    value >= 80 ? '#06D6A0' : value >= 60 ? '#FFC145' : '#EF476F'

  return (
    <div className={styles.wrap}>
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <span className={styles.label}>{value}%</span>
    </div>
  )
}
