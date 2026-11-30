import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, Clause } from '@/app/legal/legal-page'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'What Policywright collects, where it is stored, who can see it, and how to have it deleted.',
}

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="29 November 2026">
      <Clause heading="The short version">
        <p>
          Your documents are stored in a private database, readable only by
          people at your own agency. They are sent to OpenAI for processing when
          a document is uploaded and when a question is asked. They are not used
          to train any model. Ask and everything is deleted.
        </p>
      </Clause>

      <Clause heading="What we collect">
        <p>
          <strong>Account details.</strong> Your name, email address, your role,
          and the agency you belong to.
        </p>
        <p>
          <strong>Documents you upload.</strong> The files themselves and the
          text extracted from them. These are policies and procedure documents
          that may contain information about your clients.
        </p>
        <p>
          <strong>Questions and answers.</strong> Every question your staff ask,
          the answer given, and who asked it. This is what the History page
          shows your colleagues.
        </p>
        <p>
          <strong>Technical records.</strong> Standard server and error logs
          kept by our hosting providers.
        </p>
        <p>
          We do not use advertising trackers and we do not sell anything to
          anyone.
        </p>
      </Clause>

      <Clause heading="How we use it">
        <p>
          Only to run the service for you: to let your staff ask questions and
          get answers with the source attached, to show your agency its own
          history, and to support and bill your account.
        </p>
        <p>
          Your documents are never used to train a model, never shown to another
          customer, and never used to improve the service for anyone else.
        </p>
      </Clause>

      <Clause heading="Where it is stored, and who processes it">
        <p>
          <strong>Supabase</strong> hosts the database and file storage. Row
          level security is enabled, which means a request can only ever return
          rows belonging to the requester&rsquo;s own agency.
        </p>
        <p>
          <strong>OpenAI</strong> processes document text and questions in order
          to produce answers. Content sent through the OpenAI API is not used to
          train their models.
        </p>
        <p>
          <strong>Vercel</strong> hosts the application.
        </p>
        <p>
          These providers store data in the United States. Each is used only as
          a processor acting on our instructions.
        </p>
      </Clause>

      <Clause heading="Who can see your documents">
        <p>
          Everyone at your agency with an account. That is the point of the
          product, and it includes the question history, so assume a colleague
          can see what you asked.
        </p>
        <p>
          No other customer can reach your data. The operator can access the
          database for support and maintenance, and will look at your documents
          only when you ask for help with something specific.
        </p>
      </Clause>

      <Clause heading="How long we keep it">
        <p>
          Documents and history are kept while your account is open. When you
          cancel, or when you ask, they are deleted. Backups fall out of
          rotation within 30 days.
        </p>
      </Clause>

      <Clause heading="Delete your data">
        <p>
          You can delete any document yourself from the Documents page, and
          every document at once from Settings under Danger zone. Deletion
          removes the file, the extracted text, and the search index built from
          it.
        </p>
        <p>
          To delete your entire account, including your question history, ask
          through the{' '}
          <Link href="/contact" className="underline underline-offset-2">
            contact form
          </Link>
          . It will be done within 30 days and you will get confirmation when
          it is.
        </p>
        <p>
          You can also ask for a copy of what is held about you, or ask for
          something to be corrected.
        </p>
      </Clause>

      <Clause heading="Security">
        <p>
          Traffic is encrypted in transit. Data is encrypted at rest by our
          providers. Access to an agency&rsquo;s data is enforced in the
          database, not only in the application, so a bug in the interface
          cannot expose another agency&rsquo;s documents.
        </p>
        <p>
          If a breach affects your data, you will be told promptly, with what
          happened and what to do.
        </p>
      </Clause>

      <Clause heading="Children">
        <p>
          This is a business tool and is not intended for anyone under 18.
        </p>
      </Clause>

      <Clause heading="Changes">
        <p>
          If this policy changes in a way that materially affects you, you will
          be emailed at least 30 days beforehand.
        </p>
      </Clause>

      <Clause heading="Contact">
        <p>
          For anything about your data — a copy of it, a correction, or
          deletion — use the{' '}
          <Link href="/contact" className="underline underline-offset-2">
            contact form
          </Link>
          . Replies are in writing, normally within one business day.
        </p>
      </Clause>
    </LegalPage>
  )
}
