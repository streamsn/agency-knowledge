import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAgencyProfile } from '@/lib/profile'
import { AppShell } from '@/components/app-shell'
import { ProblemBanner } from '@/components/problem-banner'
import { HistoryList, type HistoryRow } from '@/components/history-list'

export const instant = false

export default async function HistoryPage() {
  await connection()

  const profile = await getAgencyProfile()
  const supabase = await createClient()

  let rows: HistoryRow[] = []
  let loadError: string | null = null

  if (profile.agencyId) {
    const { data, error } = await supabase
      .from('questions')
      .select('id, question, answer, answered, sources, asked_at, asked_by_name')
      .order('asked_at', { ascending: false })
      .limit(300)

    if (error) {
      loadError = `History could not be loaded: ${error.message}`
    } else {
      rows = (data ?? []) as HistoryRow[]
    }
  }

  return (
    <AppShell
      current="/history"
      agencyName={profile.agencyName}
      userName={profile.userName}
      email={profile.email}
      role={profile.role}
    >
      <h1 className="pw-display text-[26px] leading-tight text-neutral-900">
        History
      </h1>
      <p className="mt-1.5 mb-7 text-sm text-neutral-500">
        Every question anyone at {profile.agencyName} has asked, with the answer
        they got. Search it before you ask.
      </p>

      <ProblemBanner problem={profile.problem ?? loadError} />

      <HistoryList rows={rows} />
    </AppShell>
  )
}
