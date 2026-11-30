# Policywright — road to the first paying customer

Updated 28 Nov 2026.

Pricing you settled on:
- **$350/mo + $500 setup**
- **$250/mo + $750 setup** (less upfront, more monthly — let them pick)

Buyer: independent insurance agencies, 3–30 people.
Your edge: you don't like phone or in-person, so this whole plan is written, async, and self-serve.

---

## Phase 1 — Finish the product (you can't demo what's broken)

- [ ] **Fix Q11 retrieval.** Asking "is it covered if the sewer backs up" doesn't find the section called *Water Back-Up and Sump Overflow*. A real agent uses the human phrase, not the policy phrase. Fix is query expansion: before searching, have the model rewrite the question into 2–3 phrasings including insurance terminology, then search all of them and merge. This is the only remaining item that is real engineering.
- [ ] **Re-run the 19-question test set** after the fix. You were at 16/19 with 6/6 on refusals. Target 18/19, and refusals must stay perfect — a wrong confident answer is worse than no answer.
- [ ] **Deliberately break an upload.** Upload a scanned PDF with no selectable text and a corrupt file. Watch what the Documents page shows. If either sits on "processing" forever with no retry and no error, fix that — it will happen to a customer in week one.
- [ ] **Turn "Confirm email" back ON** in Supabase → Authentication → Providers → Email. Right now anyone can claim any address. The invite flow already handles the confirmation step.
- [ ] **Change the Supabase account password.** It was pasted into a chat on 28 Nov.

## Phase 2 — Make it legal to charge (do before the first invoice, not after)

- [ ] **Upgrade off Vercel Hobby** ($20/mo). Hobby forbids commercial use. You are in breach the moment money changes hands.
- [ ] **Write a Terms of Service.** Plain, one page. What the service does, that answers come only from their documents, that it is not legal or coverage advice, that they stay responsible for what they tell clients, payment terms, 30-day cancellation.
- [ ] **Write a Privacy Policy.** Where data lives (Supabase, which region), who can see it (only their agency), that documents are sent to OpenAI for processing, that you don't train on their data, how to get it deleted. They *will* ask this — their documents contain client information.
- [ ] **Add both pages to the site** and restore the "Terms & privacy" link in the user menu (I removed it because it pointed nowhere).
- [ ] **Decide how you get paid.** For the first 1–3 customers, a Stripe payment link or an invoice is enough. Don't build billing into the app yet.
- [ ] **Buy the domain** and point the site at it. Update `NEXT_PUBLIC_SITE_URL` or every invite link will say localhost.

## Phase 3 — Build the sales assets

- [ ] **Record the 90-second demo video.** Screen recording, no face, no talking head needed. Script: (1) here's the problem — a producer asks the same coverage question for the third time this week; (2) upload a policy; (3) ask it in plain English; (4) the answer with the page number; (5) ask something the documents don't cover and show it refusing. **That refusal is the most important five seconds in the video** — it's what separates you from "just use ChatGPT."
- [ ] **Host the video** somewhere with no signup wall. Loom free tier or an unlisted YouTube link.
- [ ] **Build a demo agency** with 3–4 realistic documents loaded, so a prospect can click around without uploading anything. Use the fake documents you already made.
- [ ] **Write the one-page leave-behind** — what it is, what it costs, what happens in week one. Something you can attach to an email.

## Phase 4 — Build the list (25 agencies)

Target: independent agencies, 3–30 staff, ideally within a few hours of Renton so you can say "local."

Where to find them, in order of quality:

- [ ] **Big "I" / Trusted Choice member directory** (independentagent.com). These are *independent* agencies by definition — exactly your buyer. Search by state and city.
- [ ] **Washington State Office of the Insurance Commissioner licensee lookup.** Public record of every licensed agency in the state, with business addresses.
- [ ] **Google Maps.** Search "independent insurance agency" across Renton, Kent, Bellevue, Auburn, Tacoma, Federal Way, Everett. Skip anything that's a single-carrier storefront (State Farm, Allstate, Farmers) — captive agents don't have the multi-carrier problem you solve.
- [ ] **Filter by size.** Open each site, find the Team or About page, count the faces. Under 3 people, skip — they don't have the "interrupting each other" problem. Over 30, skip — they have an ops person and a procurement process.

Record for each: agency name, city, website, staff count, the name and title of the person you'll email, their email, and where you found it.

**Finding the actual email:**
- [ ] Most small agency sites list staff emails directly on the Team or Contact page. Check there first — it's free and it's right.
- [ ] If not listed, the pattern is usually `first@domain` or `firstlast@domain`. Confirm with Hunter.io's free tier (25 searches/month) or Apollo's free tier.
- [ ] Aim for the **principal, owner, or agency manager** — not a producer, not `info@`. At 3–30 people the owner makes this decision alone.
- [ ] Never guess and blast. A bounce rate above ~5% will hurt your domain.

## Phase 5 — Send

- [ ] **Set up a sending domain properly.** Use a domain that is *not* your main one if you have one, or accept the risk. Set up SPF, DKIM and DMARC before the first send or you'll land in spam. Google Workspace is $7/mo and handles this.
- [ ] **Warm the inbox for ~2 weeks** before volume sending — send a handful of real emails a day. Skipping this is the most common reason cold email dies at step one.
- [ ] **Send Pitch A to 12 agencies, Pitch B to 13.** You already have both at a 9/10. Send manually, one at a time, personalised with one specific line about *their* agency. Don't use a sequencer for 25 emails.
- [ ] **Follow up twice**, 4 days apart, each one short and adding something new — never "just bumping this." Follow-up 1: the demo video. Follow-up 2: one sentence offering to load three of their own policies for free.
- [ ] **Track replies in a sheet.** Sent date, opened, replied, outcome. After 25 emails you'll know whether the problem is the list, the subject line, or the offer — but only if you wrote it down.

## Phase 6 — Convert

- [ ] **Offer a paid pilot, not a free trial.** "$500 setup, I load your first ten policies, you run it for 30 days, cancel any time." Free trials to small agencies mostly go unused.
- [ ] **Do the setup yourself for the first customer.** Collect their documents, upload them, check the answers against the source, then hand over logins. The $500 pays for your time and guarantees the thing works before they touch it.
- [ ] **Watch their first week of questions** in the History tab. Every question your documents can't answer is either a document you're missing or a retrieval bug. This is the best product feedback you will ever get.

---

## Benchmarks so you know if it's working

25 cold emails to a well-built list should produce roughly:
- 3–6 replies
- 1–2 calls or demo requests
- 0–1 customers

**If you get 25 sends and zero replies, the problem is the list or the subject line, not the product.** Fix the list before you touch the pitch. If you get replies but no conversions, it's the offer or the price. Don't rewrite the product until someone has told you what's wrong with it.

## Deliberately not doing yet

- Billing inside the app — invoice manually until customer 3
- Usage caps and cost dashboards — you're the only user
- SSO, audit logs, SOC 2 — nobody at 3–30 people is asking
- A mobile app
