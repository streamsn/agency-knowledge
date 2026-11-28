import type { ExtractedPage } from './extract'

export type Chunk = { page: number | null; section: string | null; content: string }

// Roughly 500 tokens. Small enough to pinpoint an answer, big enough to keep context.
const TARGET_CHARS = 2000
const OVERLAP_CHARS = 250
const MIN_CHARS = 100

/**
 * Split extracted text into chunks, keeping the page number and the heading
 * the chunk's text actually sits under, so every answer can cite where it
 * came from and the citation matches the content.
 *
 * Works line by line rather than paragraph by paragraph: extracted PDF text
 * usually has single line breaks and no blank lines, so paragraph splitting
 * returns the whole page as one block.
 */
export function chunkPages(pages: ExtractedPage[]): Chunk[] {
  const noise = repeatedLines(pages)
  const chunks: Chunk[] = []

  for (const page of pages) {
    const lines = page.text
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !noise.has(l))

    let buffer = ''
    let heading: string | null = null // last heading seen anywhere so far
    let headingBefore: string | null = null // heading in force when this chunk began

    const flush = () => {
      const content = buffer.trim()
      if (content.length >= MIN_CHARS) {
        chunks.push({
          page: page.page,
          // Prefer a heading inside this chunk's own text. Only fall back to
          // the carried heading when the chunk contains none of its own,
          // otherwise the label describes the wrong part of the document.
          section: lastHeadingIn(content) ?? headingBefore,
          content,
        })
      }
      buffer =
        content.length > OVERLAP_CHARS ? content.slice(-OVERLAP_CHARS) + '\n' : ''
      headingBefore = heading
    }

    for (const line of lines) {
      const found = detectHeading(line)
      if (found) {
        // Start a new chunk at a major heading rather than straddling it.
        if (buffer.trim().length >= MIN_CHARS && isMajorHeading(line)) flush()
        heading = found
      }

      if (buffer.length + line.length + 1 > TARGET_CHARS) flush()
      buffer += (buffer ? '\n' : '') + line
    }

    flush()
  }

  return chunks.flatMap((c) =>
    c.content.length <= TARGET_CHARS * 1.5 ? [c] : hardSplit(c)
  )
}

/** The most specific heading a chunk contains: the last one in its own text. */
function lastHeadingIn(content: string): string | null {
  const lines = content.split('\n')
  for (let i = lines.length - 1; i >= 0; i--) {
    const found = detectHeading(lines[i].trim())
    if (found) return found
  }
  return null
}

/**
 * Headers and footers repeat on every page and add nothing but noise.
 * Anything short that shows up on most pages gets dropped.
 */
function repeatedLines(pages: ExtractedPage[]): Set<string> {
  if (pages.length < 3) return new Set()

  const counts = new Map<string, number>()
  for (const page of pages) {
    const seen = new Set(
      page.text
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && l.length < 120)
    )
    for (const line of seen) counts.set(line, (counts.get(line) ?? 0) + 1)
  }

  const threshold = Math.max(2, Math.ceil(pages.length * 0.6))
  const noise = new Set<string>()
  for (const [line, count] of counts) {
    if (count >= threshold) noise.add(line)
  }
  return noise
}

function isMajorHeading(line: string): boolean {
  return /^(SECTION|ITEM|ARTICLE|PART|ENDORSEMENT|SCHEDULE|EXHIBIT|APPENDIX)\b/i.test(
    line
  )
}

function detectHeading(line: string): string | null {
  const trimmed = line.trim()
  if (trimmed.length < 4 || trimmed.length > 90) return null
  if (/[.;:]$/.test(trimmed) && !isMajorHeading(trimmed)) return null

  const allCapsWords = /^[A-Z][A-Z0-9 ,.—–&'()/’-]{5,}$/.test(trimmed)
  const lettered = /^[A-Z0-9]{1,4}[.)]\s+[A-Z][A-Za-z]/.test(trimmed)

  if (isMajorHeading(trimmed) || allCapsWords || lettered) return trimmed
  return null
}

function hardSplit(chunk: Chunk): Chunk[] {
  const out: Chunk[] = []
  let i = 0
  while (i < chunk.content.length) {
    const slice = chunk.content.slice(i, i + TARGET_CHARS)
    out.push({
      page: chunk.page,
      section: lastHeadingIn(slice) ?? chunk.section,
      content: slice,
    })
    i += TARGET_CHARS - OVERLAP_CHARS
  }
  return out
}
