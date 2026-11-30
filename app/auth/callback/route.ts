import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Where Supabase sends people back to after they click a link in an email.
 *
 * Password-reset links land here with a one-time ?code=. We trade it for a
 * session and then send them on to ?next=. Without this route the reset email
 * pointed at a URL that did not exist, so there was no way back into an
 * account at all.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const errorDescription = searchParams.get('error_description')

  // Only ever redirect inside this site.
  const requested = searchParams.get('next') ?? '/dashboard'
  const next = requested.startsWith('/') && !requested.startsWith('//')
    ? requested
    : '/dashboard'

  if (errorDescription) {
    return NextResponse.redirect(
      `${origin}/reset?error=${encodeURIComponent(errorDescription)}`
    )
  }

  if (!code) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(
        'That link is incomplete. Ask for a new one.'
      )}`
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(
      `${origin}/reset?error=${encodeURIComponent(
        'That link has expired or has already been used. Ask for a new one.'
      )}`
    )
  }

  return NextResponse.redirect(`${origin}${next}`)
}
