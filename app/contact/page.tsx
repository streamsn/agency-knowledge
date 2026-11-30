import type { Metadata } from 'next'
import { LegalPage } from '@/app/legal/legal-page'
import { ContactForm } from '@/components/contact-form'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Ask a question about Policywright, request a copy of your data, or ask for it to be deleted.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <LegalPage title="Contact" updated="30 November 2026">
      <div className="space-y-3 text-[15px] leading-relaxed text-neutral-700">
        <p>
          Everything here is handled in writing, by one person, usually within
          one business day. There is no phone queue and no sales call unless
          you ask for one.
        </p>
        <p>Use this for any of these:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>A question about what the product does or does not do.</li>
          <li>Access for someone at an agency that already uses Policywright.</li>
          <li>
            A copy of the data held about you, a correction to it, or a request
            to delete it. These are done within 30 days and confirmed when they
            are.
          </li>
          <li>Reporting something that looks wrong or unsafe.</li>
        </ul>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-[#FAFAFA] p-6">
        <ContactForm />
      </div>

      <p className="text-sm leading-relaxed text-neutral-500">
        Please do not paste client policy documents or any client’s personal
        details into this form. If a question needs a document to answer it,
        say so and we will sort out a safe way to send it.
      </p>
    </LegalPage>
  )
}
