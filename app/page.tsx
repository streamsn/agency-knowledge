import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Wordmark } from '@/components/nav'
import { LeadForm } from '@/components/lead-form'
import { GridBackdrop } from '@/components/grid-backdrop'

export const instant = false

export default async function LandingPage() {
  await connection()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-neutral-100">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Wordmark />
          {user ? (
            <Link
              href="/dashboard"
              className="text-sm text-neutral-600 transition-colors hover:text-neutral-900"
            >
              Go to dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="text-sm text-neutral-600 transition-colors hover:text-neutral-900"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <GridBackdrop />
        <div className="relative z-10 mx-auto max-w-3xl px-6 pb-20 pt-20 sm:pt-28">
          <h1 className="text-[34px] font-semibold leading-[1.1] tracking-tight text-neutral-900 sm:text-5xl">
            Stop being the walking policy manual.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-neutral-600">
            Your staff ask coverage questions about your agency&rsquo;s own
            policies and procedures. Policywright answers them, and shows the
            exact document and page the answer came from.
          </p>

          <div className="mt-8 max-w-xl">
            <LeadForm source="hero" />
          </div>
        </div>
      </section>

      {/* The problem */}
      <Section>
        <H2>Every answer runs through someone who already knows it</H2>
        <Prose>
          <p>
            A new CSR hits a question they can&rsquo;t answer. They open the
            policy PDF, scroll, give up, and ask the person who has been there
            longest. That person stops what they&rsquo;re doing. This happens
            all day.
          </p>
          <p>
            Sometimes nobody checks, and a client is told something the policy
            doesn&rsquo;t say. That is the expensive version.
          </p>
        </Prose>
      </Section>

      {/* How it works */}
      <Section tint>
        <H2>How it works</H2>
        <ol className="mt-7 grid gap-5 sm:grid-cols-3">
          <Step
            n={1}
            title="Upload your documents"
            body="Policies, carrier guidelines, written procedures. PDF or Word. It reads them in seconds."
          />
          <Step
            n={2}
            title="Staff ask a question"
            body="In plain English, the way they'd ask a colleague. From a desk or a phone."
          />
          <Step
            n={3}
            title="Get an answer with the source"
            body="The answer, plus the document, the page, and the exact wording it came from."
          />
        </ol>
      </Section>

      {/* Why citations */}
      <Section>
        <H2>Why the source matters more than the answer</H2>
        <Prose>
          <p>
            A general AI chatbot will answer a coverage question confidently
            whether or not it has read your policy. In insurance that is not a
            feature, it is a liability.
          </p>
          <p>
            Policywright reads nothing but the documents you upload. It never
            searches the internet. Every answer points at the page it came from,
            so anyone can check it in ten seconds. And when the answer
            isn&rsquo;t in your documents, it says exactly that instead of
            guessing.
          </p>
        </Prose>

        <ExampleAnswer />
      </Section>

      {/* Pricing */}
      <Section tint>
        <H2>Pricing</H2>
        <div className="mt-7 max-w-md rounded-xl border border-neutral-200 bg-white p-7 shadow-sm">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight text-neutral-900">
              $350
            </span>
            <span className="text-sm text-neutral-500">per month</span>
          </div>
          <p className="mt-1.5 text-sm text-neutral-500">
            Plus a one-time $500 setup, which covers getting your documents in
            and working.
          </p>
          <ul className="mt-5 space-y-2.5 border-t border-neutral-100 pt-5 text-sm text-neutral-700">
            <Tick>Unlimited questions for your whole team</Tick>
            <Tick>Unlimited documents</Tick>
            <Tick>Your documents stay private to your agency</Tick>
            <Tick>Cancel any time</Tick>
          </ul>
        </div>
      </Section>

      {/* FAQ */}
      <Section>
        <H2>Questions people ask first</H2>
        <div className="mt-7 divide-y divide-neutral-200 border-y border-neutral-200">
          <Faq q="Where do my documents live, and who can see them?">
            They&rsquo;re stored in a private, access-controlled database, and
            they&rsquo;re locked to your agency. Nobody else using Policywright
            can see them, and they are never used to train anything.
          </Faq>
          <Faq q="What happens if it gets an answer wrong?">
            Every answer shows the document and page it came from, so a wrong
            answer is visible rather than hidden. If the documents disagree with
            each other, it reports the conflict instead of picking a side. It is
            a research tool for your staff, not a replacement for their
            judgement.
          </Faq>
          <Faq q="What about scanned documents?">
            A scan is a picture, so there is no text to read. If a file
            won&rsquo;t process it will tell you, and you&rsquo;ll need a
            text-searchable version from the carrier.
          </Faq>
          <Faq q="How long does setup take?">
            You upload files and they&rsquo;re ready in seconds. The setup fee
            covers me doing it with you and checking the answers against your
            actual policies before your staff touch it.
          </Faq>
        </div>
      </Section>

      {/* Closing CTA */}
      <Section tint>
        <H2>See it answer a real policy question</H2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-neutral-600">
          Ninety seconds, no call, no calendar link. You&rsquo;ll see a
          question answered with its source, and a question it refuses to
          answer.
        </p>
        <div className="mt-7 max-w-xl">
          <LeadForm source="footer" compact />
        </div>
      </Section>

      <footer className="border-t border-neutral-100">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-6 py-8 text-sm text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
          <Wordmark muted />
          <div className="flex items-center gap-5">
            <Link
              href="/login"
              className="transition-colors hover:text-neutral-900"
            >
              Sign in
            </Link>
            <span>Built for independent agencies</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ---------------------------------------------------------------- pieces */

function Section({
  children,
  tint = false,
}: {
  children: React.ReactNode
  tint?: boolean
}) {
  return (
    <section className={tint ? 'border-y border-neutral-100 bg-neutral-50' : ''}>
      <div className="mx-auto max-w-3xl px-6 py-16">{children}</div>
    </section>
  )
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">
      {children}
    </h2>
  )
}

function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 max-w-xl space-y-4 text-[15px] leading-relaxed text-neutral-600">
      {children}
    </div>
  )
}

function Step({
  n,
  title,
  body,
}: {
  n: number
  title: string
  body: string
}) {
  return (
    <li className="rounded-xl border border-neutral-200 bg-white p-5">
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-xs font-medium text-white">
        {n}
      </span>
      <h3 className="mt-3 text-sm font-semibold text-neutral-900">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">{body}</p>
    </li>
  )
}

function Tick({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span aria-hidden className="mt-[3px] text-neutral-400">
        &#10003;
      </span>
      <span>{children}</span>
    </li>
  )
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group py-4">
      <summary className="cursor-pointer list-none text-[15px] font-medium text-neutral-900">
        {q}
      </summary>
      <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-neutral-600">
        {children}
      </p>
    </details>
  )
}

/** A genuine answer from the product, run against a sample policy. */
function ExampleAnswer() {
  return (
    <figure className="mt-8 max-w-xl overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
      <div className="border-b border-neutral-100 px-5 py-3.5">
        <p className="text-sm font-semibold text-neutral-900">
          A driver rents a box truck for six weeks. Is it covered for liability?
        </p>
      </div>
      <div className="px-5 py-4">
        <p className="text-[15px] leading-relaxed text-neutral-800">
          No. Endorsement CM-AU-104 removes hired auto liability for any auto
          hired for 30 or more consecutive days. Six weeks is 42 days, so the
          truck would have to be scheduled in the Declarations with a premium
          charged before any coverage applies.
        </p>
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
            Source
          </p>
          <p className="mt-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-600">
            commercial-auto-policy.pdf, page 6 &mdash; ENDORSEMENT CM-AU-104
          </p>
        </div>
      </div>
      <figcaption className="border-t border-neutral-100 bg-neutral-50 px-5 py-2.5 text-xs text-neutral-400">
        Real output, run against a sample commercial auto policy.
      </figcaption>
    </figure>
  )
}
