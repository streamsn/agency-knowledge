/** Where invite links point. Falls back to a relative path if unset. */
export function inviteLink(token: string) {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')
  return `${base}/login?invite=${token}`
}
