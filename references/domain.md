# The domain

A domain is the address people type, like `mirafennwick.dev`. It is rented by the year. Without one the site still works, at a free address ending in `workers.dev`.

## Ask
"Do you already own a domain?" If yes: which one, where was it bought, is email used on it, is a website already there? If not: do you want one (often 10 to 20 US dollars a year), or is a free address fine for now?

## Choosing a name
```bash
node $SKILL/scripts/domain.mjs ideas "Mira Fennwick"
node $SKILL/scripts/domain.mjs check mirafennwick.dev mirafennwick.com
```
FREE means the official registry has no such name right now. UNKNOWN means that ending has no public lookup: check at a seller. Some free names are still "premium" and expensive, so the price at the seller decides. The lookup reserves nothing.

- Full name first, short, no numbers, easy to say on the phone.
- `.com` is what people guess. `.dev` is common for developers and works only over https, which this site uses anyway. `.me` suits a personal page. A country ending is good if the work is local, but may have rules on who can register.
- Compare the **renewal** price, not the first year. A cheap first year can renew much higher.
- Read the name as one word and check it does not contain an unlucky one.

## Where to buy
Look up today's prices before recommending; the numbers here are only a guide (December 2026).
- **Cloudflare Registrar:** `.dev` was $8.20 for the first year and $12.20 after that, with personal details hidden at no extra cost. The site, domain and email forwarding then live in one account. It requires using Cloudflare for DNS, which this workflow does.
- **GitHub Student Developer Pack:** a free first year for verified students at a partner seller. Needs student verification first; check the renewal price there.
- Others are fine if the person already has an account there. Avoid sellers that charge extra for hiding personal details.

## Buying: the person does this
Open the right page for them and stop before payment. They need to:
1. Create the account or sign in, and turn on two-step sign-in. This account controls their address on the web.
2. Search the name, check the spelling twice (a purchase normally cannot be refunded), choose one year, leave auto-renew on.
3. Enter their real name and contact details (required by the rules) and pay.
4. Click the link in the verification email. If it is ignored, the domain can be put on hold.

Never enter their personal, card or sign-in details for them.

Afterwards check: `domain.mjs check` shows TAKEN; auto-renew, transfer lock and hidden details are on. Turn on DNSSEC (a signature that stops others from faking the address) in the DNS settings; it can take one to two days, and the site works meanwhile. Warn them about letters and emails with fake renewal invoices.

## A domain they already own
1. **Save what is there:** `domain.mjs records <domain>` finds the usual records, not all of them, so also copy the full list from their current provider into `_private/DNS-BEFORE.md`. Email depends on MX, SPF, DKIM and DMARC records; losing them stops their mail.
2. If a website is already there, ask what should happen to it before anything changes.
3. To host as described in publish.md, add the domain to Cloudflare (free plan), compare the imported records with the saved list, add what is missing, and only then change the nameservers where the domain was bought. If DNSSEC is on, turn it off at the old provider first and wait until that has spread (a day is safe), otherwise the domain can become unreachable.
4. If they do not want to move DNS, use a host that accepts a record at their provider, and adapt publish.md.

## An address for email (optional)
`contact@<domain>` that forwards to their usual inbox keeps the personal address off the page.
- **Receiving:** Cloudflare Email Routing: one rule, `contact@` to their inbox, confirmed by a link sent there. Leave "catch-all" off.
- **Replying as contact@:** Gmail "Send mail as" through a sending service such as Resend (it had a free plan). The person creates the account and pastes the sending key themselves; it belongs only in Gmail's settings.
- Test both directions with a second address and read the From line. Then add a DMARC record (`v=DMARC1; p=quarantine`) so that fakes land in spam, and test again.
- Until forwarding works, show an address they are happy to make public.
