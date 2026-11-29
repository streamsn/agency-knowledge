/**
 * Join class names, skipping anything falsy.
 * A dependency-free stand-in for shadcn's `cn` so the pricing card can be
 * dropped in without pulling in clsx and tailwind-merge.
 */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}
