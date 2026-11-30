import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAgencyProfile } from '@/lib/profile'
import { ProblemBanner } from '@/components/problem-banner'
import { AppShell } from '@/components/app-shell'
import { FileUpload, type UploadedDoc } from '@/components/file-upload'
import { AgencyNameForm, FullNameForm, DeleteAllForm } from './settings-forms'
import { TeamPanel } from './team-panel'
import type { Invite, Member } from '@/lib/team-types'

export const instant = false

export default async function SettingsPage() {
  await connection()

  const profile = await getAgencyProfile()
  const supabase = await createClient()

  const { data: documents } = await supabase
    .from('documents')
    .select('id, name, status, created_at, error_message')
    .order('created_at', { ascending: false })

  const { data: auth } = await supabase.auth.getUser()

  const { data: memberRows } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .order('full_name')

  const { data: inviteRows } = await supabase
    .from('invites')
    .select('id, email, role, token, expires_at, accepted_at')
    .is('accepted_at', null)
    .order('created_at', { ascending: false })

  const members = (memberRows ?? []) as Member[]
  const invites = (inviteRows ?? []) as Invite[]
  const rows = (documents ?? []) as UploadedDoc[]
  const agencyId = profile.agencyId
  const agencyName = profile.agencyName
  const isAdmin = profile.role === 'admin'

  return (
    <AppShell
      current="/settings"
      agencyName={agencyName}
      userName={profile.userName}
      email={profile.email}
      role={profile.role}
    >
      <h1 className="pw-display text-[26px] leading-tight text-neutral-900">
        Settings
      </h1>
      <p className="mt-1.5 text-sm text-neutral-500">
        Your documents and the basics about your agency.
      </p>

      <div className="mt-7">
        <ProblemBanner problem={profile.problem} />
      </div>

      <div className="space-y-6">
        {agencyId && <FileUpload agencyId={agencyId} documents={rows.slice(0, 6)} />}

        {rows.length > 6 && (
          <p className="text-sm text-neutral-500">
            Showing 6 of {rows.length}.{' '}
            <Link
              href="/documents"
              className="text-neutral-900 underline underline-offset-4"
            >
              Manage them all
            </Link>
          </p>
        )}

        <Panel title="Agency" description="The name your staff see in the sidebar.">
          <AgencyNameForm initial={agencyName} canEdit={isAdmin} />
        </Panel>

        <Panel
          title="Team"
          description="Everyone here shares the same documents and the same question history."
        >
          <TeamPanel
            members={members}
            invites={invites}
            isAdmin={isAdmin}
            youId={auth.user?.id ?? null}
          />
        </Panel>

        <Panel title="You" description="How you appear to the rest of the team.">
          <div className="space-y-5">
            <FullNameForm initial={profile.userName} />

            <div>
              <p className="mb-1.5 text-xs font-medium text-neutral-600">Email</p>
              <p className="pw-plain text-sm text-neutral-800">
                {profile.email || 'Unknown'}
              </p>
              <p className="mt-1.5 text-xs text-neutral-400">
                Email changes aren&rsquo;t available yet.
              </p>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium text-neutral-600">Role</p>
              <p className="text-sm capitalize text-neutral-800">
                {profile.role}
              </p>
            </div>
          </div>
        </Panel>

        <div className="overflow-hidden rounded-2xl border border-red-200 bg-white">
          <div className="border-b border-red-200 bg-red-50 px-6 py-3.5">
            <h2 className="text-[15px] font-semibold text-red-900">
              Danger zone
            </h2>
          </div>
          <div className="px-6 py-5">
            <DeleteAllForm count={rows.length} />
          </div>
        </div>
      </div>
    </AppShell>
  )
}

function Panel({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="border-b border-neutral-100 px-6 py-4">
        <h2 className="text-[15px] font-semibold text-neutral-900">{title}</h2>
        <p className="mt-1 text-sm text-neutral-500">{description}</p>
      </div>
      <div className="px-6 py-5">{children}</div>
    </section>
  )
}
