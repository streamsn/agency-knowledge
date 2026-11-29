// From Uiverse.io by uiverse-astronaut
// Adapted into a document status filter.

import Link from 'next/link'
import styles from './status-filter.module.css'

export type DocStatus = 'all' | 'ready' | 'processing' | 'failed'

const TABS: { value: DocStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'ready', label: 'Ready' },
  { value: 'processing', label: 'Processing' },
]

export function StatusFilter({
  current,
  counts,
}: {
  current: DocStatus
  counts: Record<DocStatus, number>
}) {
  return (
    <div className={styles.seg} role="tablist" aria-label="Filter documents">
      {TABS.map((tab) => {
        const active = current === tab.value
        return (
          <Link
            key={tab.value}
            href={tab.value === 'all' ? '/documents' : `/documents?status=${tab.value}`}
            role="tab"
            aria-selected={active}
            className={active ? `${styles.tab} ${styles.isActive}` : styles.tab}
          >
            {tab.label}
            <span className={styles.chip}>{counts[tab.value]}</span>
          </Link>
        )
      })}
    </div>
  )
}
