import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, Clause } from '@/app/legal/legal-page'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms you agree to when you use Policywright.',
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="29 November 2026">
      <Clause heading="Who these terms are between">
        <p>
          These terms are between you (the agency subscribing to the service)
          and the operator of Policywright. By creating an account or using the
          service you accept them.
        </p>
      </Clause>

      <Clause heading="What the service does">
        <p>
          Policywright stores documents you upload and answers questions about
          them. Every answer cites the document and page it came from. The
          service does not search the internet and does not use any source
          other than the documents in your own account.
        </p>
        <p>
          When the uploaded documents do not contain an answer, the service
          says so rather than guessing.
        </p>
      </Clause>

      <Clause heading="This is not advice, and you stay responsible">
        <p>
          Policywright is a research tool for your staff. It is not legal
          advice, coverage advice, or a professional opinion, and it does not
          replace your own review of a policy or your duty of care to your
          clients.
        </p>
        <p>
          Answers can be wrong, incomplete, or drawn from a document that is out
          of date. You remain responsible for anything you tell a client,
          including anything you tell them after reading an answer here. Check
          the cited page before you rely on it.
        </p>
      </Clause>

      <Clause heading="Your documents stay yours">
        <p>
          You keep all rights in the documents you upload. You grant permission
          to store and process them only so far as is needed to run the service
          for you. They are not used to train any model, and they are not shared
          with other customers.
        </p>
        <p>
          You confirm you have the right to upload what you upload, and that
          doing so does not breach an agreement with a carrier or a client.
        </p>
      </Clause>

      <Clause heading="Accounts">
        <p>
          Accounts are created by invitation from an administrator at your
          agency. You are responsible for who you invite and for keeping
          passwords secure. Anyone you invite can read every document in your
          agency&rsquo;s account and every question anyone there has asked.
        </p>
      </Clause>

      <Clause heading="What you may not do">
        <p>
          Do not upload documents you have no right to, attempt to reach another
          agency&rsquo;s data, resell access, or use the service to break the
          law. Access may be suspended if you do.
        </p>
      </Clause>

      <Clause heading="Payment">
        <p>
          Fees are the setup fee and the monthly subscription agreed when you
          signed up. The subscription is billed monthly in advance. Setup fees
          cover work already done and are not refundable once that work has
          started.
        </p>
      </Clause>

      <Clause heading="Cancelling">
        <p>
          You may cancel at any time, with no notice period. Cancelling stops
          the next monthly charge; the month already paid for runs to its end.
          There is no cancellation fee and no charge to get your documents
          back.
        </p>
        <p>
          On cancellation your documents and the questions your staff asked are
          deleted. Ask for a copy before you cancel if you want one.
        </p>
      </Clause>

      <Clause heading="Availability">
        <p>
          The service is provided as it is, without a guaranteed uptime level.
          It runs on third-party infrastructure and may be unavailable during
          maintenance or an outage at a provider.
        </p>
      </Clause>

      <Clause heading="Liability">
        <p>
          To the extent the law allows, total liability for any claim arising
          from the service is limited to the fees you paid in the twelve months
          before the claim. There is no liability for lost profits, lost
          business, or indirect loss.
        </p>
        <p>
          Nothing here limits liability for fraud, or for anything that cannot
          legally be limited.
        </p>
      </Clause>

      <Clause heading="Changes to these terms">
        <p>
          These terms may change. If a change materially affects you, notice
          will be given by email at least 30 days beforehand. Continuing to use
          the service after that counts as acceptance.
        </p>
      </Clause>

      <Clause heading="Governing law">
        <p>
          These terms are governed by the laws of the State of Washington,
          United States.
        </p>
      </Clause>

      <Clause heading="Contact">
        <p>
          Questions about these terms, or about the data held about you, go
          through the{' '}
          <Link href="/contact" className="underline underline-offset-2">
            contact form
          </Link>
          . Replies are in writing, normally within one business day.
        </p>
      </Clause>
    </LegalPage>
  )
}
