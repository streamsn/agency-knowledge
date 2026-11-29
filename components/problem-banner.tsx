/** Shown when the app can't find the signed-in user's agency. */
export function ProblemBanner({ problem }: { problem: string | null }) {
  if (!problem) return null

  return (
    <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
      <p className="text-sm font-medium text-amber-900">
        Something is wrong with this account
      </p>
      <p className="mt-1 text-sm text-amber-800">{problem}</p>
    </div>
  )
}
