export type Member = {
  id: string
  full_name: string | null
  role: string
}

export type Invite = {
  id: string
  email: string
  role: string
  token: string
  expires_at: string
  accepted_at: string | null
}
