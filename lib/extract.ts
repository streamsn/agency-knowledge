import mammoth from 'mammoth'

export type ExtractedPage = { page: number | null; text: string }

/**
 * Pull plain text out of an uploaded file.
 * PDFs come back one entry per page so citations can show a page number.
 * Everything else comes back as a single entry with page = null.
 */
export async function extractText(
  buffer: Buffer,
  filename: string
): Promise<ExtractedPage[]> {
  const lower = filename.toLowerCase()

  if (lower.endsWith('.pdf')) {
    const { extractText: pdfExtract, getDocumentProxy } = await import('unpdf')
    const pdf = await getDocumentProxy(new Uint8Array(buffer))
    const { text } = await pdfExtract(pdf, { mergePages: false })
    const pages = Array.isArray(text) ? text : [text]
    return pages
      .map((t, i) => ({ page: i + 1, text: clean(t) }))
      .filter((p) => p.text.length > 0)
  }

  if (lower.endsWith('.docx')) {
    const { value } = await mammoth.extractRawText({ buffer })
    return [{ page: null, text: clean(value) }]
  }

  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    return [{ page: null, text: clean(buffer.toString('utf8')) }]
  }

  throw new Error(
    'Unsupported file type. Upload a PDF, Word document, text or markdown file.'
  )
}

function clean(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
