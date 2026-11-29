import { ShieldIcon, BoltIcon, RouteIcon } from '@/components/icons'

const ACCENT = '#1B4965'

/**
 * Feature grid. Five panels of different shapes so the section reads as a
 * layout rather than a row of identical boxes.
 */
export function Bento() {
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-3">
      {/* Big number */}
      <Panel className="flex flex-col items-center justify-center py-12 text-center">
        <span className="relative">
          <span className="pw-plain text-[52px] font-bold leading-none tracking-tight text-neutral-900">
            100%
          </span>
          <span className="pw-ellipse" aria-hidden />
        </span>
        <p className="pw-display mt-5 text-[21px] leading-tight text-neutral-900">
          Sourced
        </p>
        <p className="mt-2 max-w-[15rem] text-sm leading-relaxed text-neutral-500">
          Every answer shows the document and page. There is no such thing here
          as an answer you cannot check.
        </p>
      </Panel>

      {/* Fingerprint-ish privacy */}
      <Panel className="flex flex-col items-center py-12 text-center">
        <span className="relative flex h-24 w-24 items-center justify-center">
          <Ring size={96} opacity={0.08} />
          <Ring size={74} opacity={0.14} />
          <Ring size={52} opacity={0.22} />
          <span style={{ color: ACCENT }}>
            <ShieldIcon className="relative h-7 w-7" />
          </span>
        </span>
        <p className="pw-display mt-5 text-[21px] leading-tight text-neutral-900">
          Private by default
        </p>
        <p className="mt-2 max-w-[16rem] text-sm leading-relaxed text-neutral-500">
          Your documents are locked to your agency. Nobody else can reach them
          and nothing is used to train anything.
        </p>
      </Panel>

      {/* Speed with a sparkline */}
      <Panel className="flex flex-col py-8">
        <div className="flex items-center justify-between px-6">
          <span className="pw-plain flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-neutral-400">
            <BoltIcon className="h-3.5 w-3.5" />
            Answer time
          </span>
          <span className="pw-plain text-[11px] font-semibold text-neutral-700">
            ~4 sec
          </span>
        </div>

        <Sparkline />

        <div className="mt-auto px-6 pt-5 text-center">
          <p className="pw-display text-[21px] leading-tight text-neutral-900">
            Faster than finding the PDF
          </p>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            A question answered before your CSR has finished scrolling to the
            endorsements.
          </p>
        </div>
      </Panel>

      {/* Wide: contradiction catching */}
      <Panel className="md:col-span-2">
        <div className="grid gap-6 sm:grid-cols-[1fr_minmax(0,260px)] sm:items-center">
          <div className="p-7">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200"
              style={{ color: ACCENT }}
            >
              <RouteIcon className="h-[18px] w-[18px]" />
            </span>
            <p className="pw-display mt-4 text-[21px] leading-tight text-neutral-900">
              It catches the disagreements
            </p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
              When the dec page says $1,000 and an endorsement says $2,500, it
              reports both instead of picking one. That is the kind of thing
              that turns into a claim argument.
            </p>
          </div>

          <div className="px-7 pb-7 sm:py-7 sm:pl-0 sm:pr-7">
            <ConflictCard />
          </div>
        </div>
      </Panel>

      {/* Wide: refusal */}
      <Panel className="flex flex-col justify-center p-7">
        <p className="pw-plain text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
          When it doesn&rsquo;t know
        </p>
        <div className="mt-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3.5">
          <p className="text-sm leading-relaxed text-neutral-700">
            &ldquo;This information is not in the uploaded documents.&rdquo;
          </p>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-neutral-500">
          No invented limit, no plausible-sounding guess. The sentence your E&amp;O
          carrier would want your staff to see.
        </p>
      </Panel>
    </div>
  )
}

function Panel({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={
        'overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(15,17,21,0.04)] ' +
        className
      }
    >
      {children}
    </div>
  )
}

function Ring({ size, opacity }: { size: number; opacity: number }) {
  return (
    <span
      aria-hidden
      className="absolute rounded-full border"
      style={{
        width: size,
        height: size,
        borderColor: ACCENT,
        opacity,
      }}
    />
  )
}

function Sparkline() {
  return (
    <svg
      viewBox="0 0 240 70"
      className="mt-4 h-[70px] w-full"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="pw-spark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ACCENT} stopOpacity="0.18" />
          <stop offset="100%" stopColor={ACCENT} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 52 L20 46 L40 50 L60 38 L80 44 L100 30 L120 36 L140 24 L160 30 L180 18 L200 24 L220 14 L240 20 L240 70 L0 70 Z"
        fill="url(#pw-spark)"
      />
      <path
        d="M0 52 L20 46 L40 50 L60 38 L80 44 L100 30 L120 36 L140 24 L160 30 L180 18 L200 24 L220 14 L240 20"
        fill="none"
        stroke={ACCENT}
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ConflictCard() {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-3.5 shadow-[0_8px_24px_-16px_rgba(15,17,21,0.4)]">
      <Line label="Item Three" value="$1,000" />
      <div className="my-2 flex items-center gap-2">
        <span className="h-px flex-1 bg-neutral-200" />
        <span className="pw-plain text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-600">
          Conflict
        </span>
        <span className="h-px flex-1 bg-neutral-200" />
      </div>
      <Line label="Item Two" value="$2,500" />
    </div>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-neutral-50 px-3 py-2">
      <span className="pw-plain text-[11px] uppercase tracking-[0.08em] text-neutral-400">
        {label}
      </span>
      <span className="pw-plain text-sm font-semibold text-neutral-900">
        {value}
      </span>
    </div>
  )
}
