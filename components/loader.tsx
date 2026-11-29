/**
 * Four-dot loader. Styles live in app/policywright.css (.pw-loader).
 */
export function Loader({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="pw-loader" aria-hidden>
        <span />
        <span />
        <span />
        <span />
      </span>
      {label && <span className="text-sm text-neutral-500">{label}</span>}
      <span className="sr-only">Loading</span>
    </div>
  )
}

export function LoaderScreen({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader label={label} />
    </div>
  )
}
