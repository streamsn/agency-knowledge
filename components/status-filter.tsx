// From Uiverse.io by uiverse-astronaut
// Adapted into a document status filter. Styles live in app/policywright.css
// under the pw-seg prefix.

import Link from 'next/link'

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
    <div className="pw-seg" role="tablist" aria-label="Filter documents">
      {TABS.map((tab) => {
        const active = current === tab.value
        return (
          <Link
            key={tab.value}
            href={
              tab.value === 'all' ? '/documents' : `/documents?status=${tab.value}`
            }
            role="tab"
            aria-selected={active}
            className={active ? 'pw-seg-tab pw-seg-tab-active' : 'pw-seg-tab'}
          >
            {tab.label}
            <span className="pw-seg-chip">{counts[tab.value]}</span>
          </Link>
        )
      })}
    </div>
  )
}
