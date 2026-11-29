import Link from 'next/link'

export function EmptyState({
  icon,
  title,
  body,
  primary,
  secondary,
}: {
  icon: React.ReactNode
  title: string
  body: string
  primary?: { href: string; label: string }
  secondary?: { href: string; label: string; icon?: React.ReactNode }
}) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600 shadow-[0_1px_2px_rgba(15,17,21,0.06)]">
        {icon}
      </span>

      <h3 className="pw-display mt-5 text-[19px] leading-tight text-neutral-900">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-neutral-500">
        {body}
      </p>

      {(primary || secondary) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {primary && (
            <Link
              href={primary.href}
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800"
            >
              {primary.label}
            </Link>
          )}
          {secondary && (
            <Link
              href={secondary.href}
              className="flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-900"
            >
              {secondary.icon}
              {secondary.label}
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
