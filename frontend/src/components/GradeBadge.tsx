import React from 'react'
import styles from './GradeBadge.module.css'

const GRADE_LABELS: Record<string, string> = {
  A: 'Như mới',
  B: 'Trầy nhẹ',
  C: 'Trầy rõ',
  Parts: 'Linh kiện',
}

interface Props {
  grade: 'A' | 'B' | 'C' | 'Parts'
}

export default function GradeBadge({ grade }: Props) {
  return (
    <span className={`${styles.badge} ${styles[`grade${grade}`]}`}>
      {grade} — {GRADE_LABELS[grade]}
    </span>
  )
}
