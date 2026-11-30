import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { LeadForm } from '@/components/lead-form'
import { PillNav } from '@/components/pill-nav'
import { Bento } from '@/components/bento'
import * as PricingCard from '@/components/pricing-card'
import { FaqSchema } from '@/components/faq-schema'

export const instant = false

const ACCENT = '#1B4965'
const GREEN = '#15803D'

export default async function LandingPage() {
  await connection()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <div className="bg-white text-[#0F1115]">
      {/* Floating nav — sits over the page, takes up no space of its own */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <div className="pointer-events-auto">
          <PillNav signedIn={Boolean(user)} />
        </div>
      </div>

      {/* Hero */}
      <section id="top" className="relative overflow-hidden bg-[#FAFAFA]">
        <div className="pw-grid-backdrop" aria-hidden />

        <div className="relative z-10 mx-auto max-w-3xl px-6 pb-4 pt-24 text-center sm:pt-32">
          <Eyebrow centered>For independent insurance agencies</Eyebrow>
          <h1 className="pw-display mt-5 text-[32px] leading-[1.1] sm:text-[48px]">
            Stop being the walking policy manual.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-neutral-600">
            Your staff ask a coverage question. Policywright answers it out of
            your own policies and shows the page it came from. Nobody has to
            interrupt you, and nobody has to guess.
          </p>

          <div className="mx-auto mt-8 max-w-lg">
            <LeadForm
              source="hero"
              buttonLabel="Show me how it answers"
              note="No call, no calendar link. A written reply from me, usually same day."
            />
          </div>
        </div>

        {/* Product mock */}
        <div className="relative z-10 mx-auto mt-12 max-w-3xl px-6">
          <div className="overflow-hidden rounded-none border border-neutral-200 bg-white shadow-[0_24px_60px_-24px_rgba(15,17,21,0.28)]">
            <div className="flex items-center gap-2 border-b border-neutral-100 bg-[#FBFBFB] px-4 py-2.5">
              <span className="pw-dot-red h-3 w-3 rounded-full" />
              <span className="pw-dot-amber h-3 w-3 rounded-full" />
              <span className="pw-dot-green h-3 w-3 rounded-full" />
              <span className="ml-3 text-xs text-neutral-400">Policywright</span>
            </div>
            <div className="px-6 py-6 text-left">
              <p className="text-sm font-semibold">
                A driver rents a box truck for six weeks. Is it covered for
                liability?
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-neutral-700">
                <span className="font-semibold text-[#0F1115]">No.</span>{' '}
                Endorsement CM-AU-104 removes hired auto liability for any auto
                hired for 30 or more consecutive days. Six weeks is 42 days, so
                the truck would have to be scheduled in the Declarations with a
                premium charged.
              </p>
              <div className="mt-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
                  Source
                </p>
                <div
                  className="mt-2 flex items-start gap-2.5 rounded-none border px-3 py-2.5"
                  style={{
                    borderColor: `${ACCENT}26`,
                    backgroundColor: `${ACCENT}0A`,
                  }}
                >
                  <svg
                    className="mt-0.5 shrink-0"
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke={ACCENT}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M3 2.5h7l3 3v8H3z" />
                    <path d="M9.5 2.5V6H13" />
                  </svg>
                  <span className="text-xs leading-relaxed text-neutral-600">
                    commercial-auto-policy.pdf, page 6 &mdash; ENDORSEMENT
                    CM-AU-104
                  </span>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-neutral-400">
            Real output, run against a sample commercial auto policy.
          </p>
        </div>

        <div className="h-20" />
      </section>

      {/* Problem */}
      <Section id="problem">
        <Eyebrow>The problem</Eyebrow>
        <H2>Your best person is everybody&rsquo;s search engine</H2>
        <div className="mt-5 max-w-xl space-y-4 text-[15px] leading-relaxed text-neutral-600">
          <p>
            A client is on the phone. The CSR can&rsquo;t find it in a 60-page
            policy, so they walk over and ask whoever has been there longest.
            That person stops what they&rsquo;re doing. Again.
          </p>
          <p>
            Then multiply it. Every new hire. Every carrier change. Every
            endorsement nobody has read in two years.
          </p>
          <p className="text-neutral-900">
            The quiet days are the worse ones. Nobody asks, the client gets told
            something the policy doesn&rsquo;t say, and you find out at claim
            time.
          </p>
        </div>
      </Section>

      {/* How it works */}
      <Section tint wide>
        <Eyebrow>How it works</Eyebrow>
        <H2>Three steps. The third one is the one you pay for.</H2>

        <ol className="mt-10 grid gap-px bg-neutral-200 sm:grid-cols-3">
          <Step
            n={1}
            label="Monday morning"
            title="Send me your documents"
            body="Policies, carrier guidelines, the procedures that live in someone’s head. PDF or Word."
            meta="Ready in seconds"
          />
          <Step
            n={2}
            label="Monday afternoon"
            title="Your staff start asking"
            body="Plain English, the way they’d ask the person two desks over. Works on a phone."
            meta="No training needed"
          />
          <Step
            n={3}
            label="Every day after"
            title="They get the page number"
            body="The answer, the document, the page, and the exact wording. Checkable in ten seconds."
            meta="This is the part that protects you"
            highlight
          />
        </ol>
      </Section>

      {/* Why it's different */}
      <Section wide>
        <Eyebrow>Why it&rsquo;s different</Eyebrow>
        <H2>It can only read what you give it</H2>
        <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-neutral-600">
          You have probably asked ChatGPT a coverage question. It answered.
          Confidently. Whether or not it had ever seen your policy. Policywright
          can&rsquo;t do that &mdash; and when the answer isn&rsquo;t in your
          documents, it says so.
        </p>
        <Bento />
      </Section>

      {/* Pricing */}
      <Section tint wide id="pricing">
        <div className="text-center">
          <Eyebrow centered>Pricing</Eyebrow>
          <h2 className="pw-display mt-4 text-[22px] leading-[1.2] sm:text-[27px]">
            Two ways to pay. Same product.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-neutral-600">
            Pay less up front and more each month, or more up front and less
            each month. Whole agency either way.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Plan
            name="Easy start"
            badge="Lower upfront"
            price="$350"
            setup="$500 one-time setup"
            blurb="Least to find today. Best if you want to try it without a big first cheque."
            features={[
              'Unlimited questions, every person in the office',
              'Unlimited documents',
              'Every answer shows its source',
              'Your files stay private to your agency',
            ]}
            extras={['Adding a new hire', 'Uploading more policies later', 'Cancelling, any month']}
          />

          <Plan
            name="Settled in"
            badge="Lower monthly"
            price="$250"
            setup="$750 one-time setup"
            blurb="Costs less overall from month three onward. Best if you already know you’ll keep it."
            features={[
              'Everything in Easy start',
              '$100 less every month, forever',
              'Cheaper in total from month 3',
              'Same unlimited use, same privacy',
            ]}
            extras={['Adding a new hire', 'Uploading more policies later', 'Cancelling, any month']}
            featured
          />
        </div>

      </Section>

      {/* FAQ */}
      <Section id="faq" wide>
        <FaqSchema />
        <Eyebrow>Questions</Eyebrow>
        <H2>What agency owners ask first</H2>

        <div className="mt-9 grid gap-px bg-neutral-200 sm:grid-cols-2">
          <Faq n="01" q="Who can see our documents?">
            Only your agency. They sit in a private database locked to your
            account, and nobody else using Policywright can reach them. To
            produce an answer the relevant text is sent to OpenAI&rsquo;s API,
            which does not train on it. Nothing you upload is used to train
            any model, here or there.
          </Faq>
          <Faq n="02" q="What if it gets one wrong?">
            Every answer shows the document and page, so a wrong one is visible
            instead of hidden. If two documents disagree it reports both. It is
            a research tool for your staff, not a replacement for their
            judgement.
          </Faq>
          <Faq n="03" q="Our policies are scanned. Does that work?">
            Not yet. A scan is a picture, so there is no text to read. It will
            tell you straight away rather than fail quietly, and you can ask the
            carrier for a text version.
          </Faq>
          <Faq n="04" q="Do my staff need training?">
            No. It is a box you type a question into. If they can ask a
            colleague, they can use it.
          </Faq>
          <Faq n="05" q="How long until it&rsquo;s useful?">
            Same day. Upload is seconds. The setup fee covers me checking the
            answers against your real policies first.
          </Faq>
          <Faq n="06" q="What happens if we stop paying?">
            Your documents are deleted. No lock-in, no export fee, no
            negotiation.
          </Faq>
        </div>
      </Section>

      {/* Closing CTA */}
      <section className="border-t border-neutral-200/70 bg-[#FAFAFA]">
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h2 className="pw-display text-[26px] leading-tight sm:text-[33px]">
            See it refuse to answer a question
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-neutral-600">
            Send me a coverage question your staff actually argue about. You
            get back the answer with its page number, and, where the documents
            do not cover it, the refusal instead. That second one is the whole
            pitch.
          </p>
          <div className="mx-auto mt-8 max-w-lg">
            <LeadForm source="footer" buttonLabel="Send me a question" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-12">
          <div className="grid gap-10 sm:grid-cols-3">
            <div>
              <p className="text-[15px] font-semibold tracking-tight text-neutral-900">
                Policywright
              </p>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-neutral-500">
                Policy answers for independent agencies, with the page number
                attached to every one.
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                Product
              </p>
              <ul className="mt-3 space-y-2 text-sm text-neutral-600">
                <li>
                  <a href="#pricing" className="hover:text-neutral-900">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-neutral-900">
                    Questions
                  </a>
                </li>
                <li>
                  <Link href="/login" className="hover:text-neutral-900">
                    Sign in
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                Get in touch
              </p>
              <ul className="mt-3 space-y-2 text-sm text-neutral-600">
                <li>Written replies, no phone tag.</li>
                <li>
                  <Link href="/contact" className="hover:text-neutral-900">
                    Contact
                  </Link>
                </li>
                <li>
                  <a href="#top" className="hover:text-neutral-900">
                    Ask for the demo
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-neutral-200 pt-6 text-xs text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
            <span>Built for independent agencies.</span>
            <div className="flex gap-5">
              <Link href="/terms" className="hover:text-neutral-700">
                Terms
              </Link>
              <Link href="/privacy" className="hover:text-neutral-700">
                Privacy
              </Link>
              <Link href="/contact" className="hover:text-neutral-700">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ---------------------------------------------------------------- pieces */

function Plan({
  name,
  badge,
  price,
  setup,
  blurb,
  features,
  extras,
  featured = false,
}: {
  name: string
  badge: string
  price: string
  setup: string
  blurb: string
  features: string[]
  extras: string[]
  featured?: boolean
}) {
  return (
    <PricingCard.Card
      className={
        'max-w-none ' +
        (featured ? 'border-[#1B4965]/40 shadow-[0_28px_70px_-30px_rgba(27,73,101,0.45)]' : '')
      }
    >
      <PricingCard.Header>
        <PricingCard.Plan>
          <PricingCard.PlanName>
            <span>{name}</span>
          </PricingCard.PlanName>
          <PricingCard.Badge
            className={featured ? 'bg-[#1B4965] text-white border-[#1B4965]' : ''}
          >
            {badge}
          </PricingCard.Badge>
        </PricingCard.Plan>

        <PricingCard.Price>
          <PricingCard.MainPrice>{price}</PricingCard.MainPrice>
          <PricingCard.Period>/ month</PricingCard.Period>
        </PricingCard.Price>

        <PricingCard.Description>{setup}</PricingCard.Description>
      </PricingCard.Header>

      <PricingCard.Body>
        <p className="text-sm leading-relaxed text-neutral-600">{blurb}</p>

        <PricingCard.List>
          {features.map((item) => (
            <PricingCard.ListItem key={item}>
              <Check />
              <span>{item}</span>
            </PricingCard.ListItem>
          ))}
        </PricingCard.List>

        <PricingCard.Separator>No charge for</PricingCard.Separator>

        <PricingCard.List>
          {extras.map((item) => (
            <PricingCard.ListItem key={item}>
              <Check />
              <span>{item}</span>
            </PricingCard.ListItem>
          ))}
        </PricingCard.List>
      </PricingCard.Body>
    </PricingCard.Card>
  )
}

function Section({
  children,
  tint = false,
  wide = false,
  id,
}: {
  children: React.ReactNode
  tint?: boolean
  wide?: boolean
  id?: string
}) {
  return (
    <section
      id={id}
      className={
        'border-t border-neutral-200/70 ' + (tint ? 'bg-[#FAFAFA]' : 'bg-white')
      }
    >
      <div className={`mx-auto ${wide ? 'max-w-5xl' : 'max-w-3xl'} px-6 py-20`}>
        {children}
      </div>
    </section>
  )
}

function Eyebrow({
  children,
  centered = false,
}: {
  children: React.ReactNode
  centered?: boolean
}) {
  return (
    <p
      className={
        'text-xs font-semibold uppercase tracking-[0.14em] ' +
        (centered ? 'text-center' : '')
      }
      style={{ color: ACCENT }}
    >
      {children}
    </p>
  )
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="pw-display mt-4 text-[22px] leading-[1.2] sm:text-[27px]">
      {children}
    </h2>
  )
}

function Check() {
  return (
    <span className="mt-0.5 shrink-0">
      <svg
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        stroke={GREEN}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M3 8.5l3.5 3.5L13 5" />
      </svg>
    </span>
  )
}

function Step({
  n,
  label,
  title,
  body,
  meta,
  highlight = false,
}: {
  n: number
  label: string
  title: string
  body: string
  meta: string
  highlight?: boolean
}) {
  return (
    <li className="flex flex-col bg-white">
      <div
        className="flex items-center gap-3 border-b border-neutral-200 px-5 py-3"
        style={highlight ? { backgroundColor: `${ACCENT}0D` } : undefined}
      >
        <span
          className="flex h-6 w-6 items-center justify-center text-xs font-bold text-white"
          style={{ backgroundColor: ACCENT }}
        >
          {n}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
          {label}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 py-5">
        <h3 className="text-[16px] font-semibold leading-snug">{title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-500">
          {body}
        </p>
        <p
          className="mt-5 border-t border-dashed border-neutral-200 pt-3 text-[11px] font-semibold uppercase tracking-[0.1em]"
          style={{ color: highlight ? ACCENT : '#A3A3A3' }}
        >
          {meta}
        </p>
      </div>
    </li>
  )
}

function Faq({
  n,
  q,
  children,
}: {
  n: string
  q: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white p-6">
      <span
        className="text-[11px] font-bold tracking-[0.12em]"
        style={{ color: ACCENT }}
      >
        {n}
      </span>
      <h3 className="mt-2 text-[15px] font-semibold leading-snug">{q}</h3>
      <p className="mt-2 text-sm leading-relaxed text-neutral-500">
        {children}
      </p>
    </div>
  )
}
