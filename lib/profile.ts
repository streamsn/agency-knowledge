import { createClient } from '@/lib/supabase/server'

export type AgencyProfile = {
  agencyId: string | null
  agencyName: string
  userName: string
  email: string
  role: string
  problem: string | null
}

/**
 * Reads the signed-in user's profile and agency.
 *
 * If the user has no profile row yet — which happens when a sign-up is
 * interrupted between creating the auth user and creating the agency — this
 * creates one rather than leaving the app in a half-built state where every
 * page renders empty.
 */
export async function getAgencyProfile(): Promise<AgencyProfile> {
  const supabase = await createClient()

  const { data: auth } = await supabase.auth.getUser()
  const email = auth.user?.email ?? ''
  const userId = auth.user?.id

  // Filter by the signed-in user: the row-level policy returns every profile
  // in the agency, so an unfiltered single() breaks as soon as a second
  // person joins.
  const load = async () =>
    supabase
      .from('profiles')
      .select('full_name, role, agency_id, agencies(name)')
      .eq('id', userId ?? '')
      .maybeSingle()

  if (!userId) {
    return {
      agencyId: null,
      agencyName: 'Your agency',
      userName: 'You',
      email: '',
      role: 'staff',
      problem: 'You are not signed in.',
    }
  }

  let { data: profile, error } = await load()

  if (!profile && !error) {
    // No profile yet: build one so the app works instead of showing blanks.
    const fallbackAgency = email ? `${email.split('@')[0]}'s agency` : 'My agency'
    const { error: rpcError } = await supabase.rpc('create_agency_and_profile', {
      agency_name: fallbackAgency,
      user_full_name: email.split('@')[0] || 'You',
    })

    if (!rpcError) {
      const retry = await load()
      profile = retry.data
      error = retry.error
    } else {
      return {
        agencyId: null,
        agencyName: 'Your agency',
        userName: email.split('@')[0] || 'You',
        email,
        role: 'staff',
        problem: `Your account has no agency attached yet: ${rpcError.message}`,
      }
    }
  }

  if (error) {
    return {
      agencyId: null,
      agencyName: 'Your agency',
      userName: email.split('@')[0] || 'You',
      email,
      role: 'staff',
      problem: `Could not load your agency: ${error.message}`,
    }
  }

  const agencyName =
    (profile?.agencies as unknown as { name: string } | null)?.name ??
    'Your agency'

  return {
    agencyId: (profile?.agency_id as string | undefined) ?? null,
    agencyName,
    userName: profile?.full_name ?? email.split('@')[0] ?? 'You',
    email,
    role: profile?.role ?? 'staff',
    problem: null,
  }
}
