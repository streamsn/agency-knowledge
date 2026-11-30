/**
 * FAQ structured data. This is what lets a search engine or an AI assistant
 * quote an answer from this page and attribute it, instead of guessing.
 * Keep it in step with the FAQ section on the landing page.
 */
const FAQ: { q: string; a: string }[] = [
  {
    q: 'Who can see our documents?',
    a: 'Only your agency. They sit in a private database locked to your account, and nobody else using Policywright can reach them. To produce an answer the relevant text is sent to OpenAI\u2019s API, which does not train on it. Nothing you upload is used to train any model, here or there.',
  },
  {
    q: 'What if it gets one wrong?',
    a: 'Every answer shows the document and page, so a wrong one is visible instead of hidden. If two documents disagree it reports both. It is a research tool for your staff, not a replacement for their judgement.',
  },
  {
    q: 'Our policies are scanned. Does that work?',
    a: 'Not yet. A scan is a picture, so there is no text to read. It will tell you straight away rather than fail quietly, and you can ask the carrier for a text version.',
  },
  {
    q: 'Do my staff need training?',
    a: 'No. It is a box you type a question into. If they can ask a colleague, they can use it.',
  },
  {
    q: 'How long until it is useful?',
    a: 'Same day. Upload is seconds. The setup fee covers checking the answers against your real policies first.',
  },
  {
    q: 'What happens if we stop paying?',
    a: 'Your documents are deleted. No lock-in, no export fee, no negotiation.',
  },
]

export function FaqSchema() {
  const json = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  )
}
