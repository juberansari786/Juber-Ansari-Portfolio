# Contact form setup

**Send Message** validates the fields and opens a choice. Gmail and the default mail app receive an encoded draft only when selected. Review it and press Send there. Copy Message works independently and provides selectable text when clipboard access fails. Email apps may limit the length of compose links, so use Copy Message if a long draft is cut short.

A GET request to `/api/contact` returns only a boolean indicating whether all five settings pass format validation. Only **Send Directly Through Website** posts JSON. The server validates the message, applies Redis limits and asks Resend to send it. Credentials stay on the server. A positive response confirms provider acceptance. Check Gmail separately for delivery.

## Set up delivery

1. [Create a Resend account](https://resend.com/signup) and confirm the account email. In [Domains](https://resend.com/domains), add a domain or sending subdomain you control.
2. At your DNS provider, copy the host, type and value of each sending record exactly as shown by Resend. Preserve existing records for receiving email. Return to Resend, start verification and wait for the domain to show **Verified**. See [Resend’s DNS checks](https://resend.com/docs/knowledge-base/what-if-my-domain-is-not-verifying) if a record stays pending.
3. Choose a sender on that verified domain, such as `portfolio@your-domain.example`. Replace the example domain with your own. Use a plain address without a display name. The visitor's address goes in Reply-To.
4. Under [API Keys](https://resend.com/api-keys), create a key with sending access restricted to that domain. Save it privately as `RESEND_API_KEY`. [Resend’s key guide](https://resend.com/docs/dashboard/api-keys/introduction) explains permissions and rotation.
5. In the [Upstash console](https://console.upstash.com/), create a Redis database near the Vercel function region. Copy the [REST URL and standard read/write token](https://upstash.com/docs/redis/features/restapi) from its connection details. The URL should start with `https://` and end in `.upstash.io`. The contact handler needs permission to execute a short script that checks limits and reserves a submission in one operation.

## Configure a local copy

Open the project root in VS Code. If `.env.local` does not exist, copy `.env.example` to `.env.local`. In PowerShell, this command preserves an existing file.

```powershell
if (-not (Test-Path -LiteralPath .env.local)) { Copy-Item -LiteralPath .env.example -Destination .env.local }
```

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | Private sending key from Resend |
| `CONTACT_FROM_EMAIL` | Sender on your verified domain |
| `CONTACT_TO_EMAIL` | `juberansari7052912106@gmail.com` |
| `UPSTASH_REDIS_REST_URL` | HTTPS REST endpoint for Redis |
| `UPSTASH_REDIS_REST_TOKEN` | Private read/write token for that endpoint |
| `NEXT_PUBLIC_SITE_URL` | Public HTTPS site origin when deployed. Leave blank while developing locally. |
| `GITHUB_TOKEN` | Optional GitHub key for public profile and repository reads. The activity section works anonymously within GitHub's quota. |

Keep secrets out of `.env.example`, browser code and Git. Only the site URL uses the `NEXT_PUBLIC_` prefix. Git ignores `.env.local`. If the public email address changes, also update `email` in `src/data/profile.js` so the direct link stays current.

## Test the form

1. Run `npm ci` after cloning the project, then `node --test tests/api.test.mjs`. These tests use local substitutes for external requests and never send mail.
2. Start or restart `npm run dev` after editing environment settings. Open the local URL shown in the terminal. Try an invalid address to check the validation feedback.
3. For a **real delivery test**, use a visitor address you control, a unique subject and a short message. Choose Send Message, then Send Directly Through Website once. Local and deployed forms both send real email when configured.
4. Look up the subject in [Resend Emails](https://resend.com/emails). Review any delivery, bounce or rejection details. In the recipient’s Gmail, search for the exact subject in Inbox, All Mail and Spam. Check all submitted fields and the UTC submission date. Click Reply and make sure the draft is addressed to the visitor. Discard the draft.

## Enable production delivery

In Vercel, open the project settings and add the variables under [Environment Variables](https://vercel.com/docs/environment-variables/managing-environment-variables) for **Production**. Enter the real site origin and the five required delivery settings. Use separate test credentials for previews if you enable delivery there. Deploy again for changes to take effect and repeat the real delivery test from your production URL.

## Troubleshooting

| HTTP status | What to check |
| --- | --- |
| 400, 403, 413 or 415 | Use the portfolio form on its own origin, complete every visible field, and keep the JSON request under 24 KiB. |
| 409 | The same message was attempted recently. Wait ten minutes before retrying. |
| 429 | Each ten-minute window permits five valid attempts per client and three per email address. Wait ten minutes. |
| 502 | Resend acceptance could not be confirmed. Check the sending domain, key permissions, account limits and Resend logs. |
| 503 | Check the five required settings, the Redis connection, token permissions and quota. Restart locally or redeploy after a change. |

On Vercel, the limiter uses the [platform-provided client address](https://vercel.com/docs/headers/request-headers). Outside Vercel, requests share a client limit. Redis stores temporary counters and keyed hashes. Message text and raw visitor addresses stay out of Redis. The duplicate reservation lasts ten minutes even after a provider timeout, and [Resend idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys) protect identical retries on the same UTC date. Use a fresh subject for each independent delivery test.
