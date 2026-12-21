# Morais Legacy Real Estate

A static HTML, CSS, and JavaScript website for Morais Legacy Real Estate LLC, with a Vercel Function for inquiry delivery. The existing Home, About, Services, Portfolio, Contact, and 404 pages are joined by dedicated seller and investor pages. No application dependencies need to be installed.

## Preview

Serve the repository root with a local static server to preview the pages. Use `vercel dev` in the linked project to run the inquiry API locally. The Vercel configuration supports clean URLs and static asset caching. Confirm the correct Vercel account, domain, and production branch before deploying.

## Typography and section spacing

Follow the [locked design guidelines](DESIGN-GUIDELINES.md) and run `node --test` to check for typography and section padding regressions. The checks use Node.js and require no package installation.

## Editing content

- Edit copy in the corresponding HTML page. Update the shared navigation and footer in all pages if those links change.
- The Contact page lists the Dedham office at 770 Legacy Place, Suite 68, Dedham, Massachusetts. The same details appear in the page footers and home-page structured data.
- The portfolio uses supplied project photos. Each card’s space-delimited `data-category` can include its service, project type, and status. To add an approved project detail page, duplicate `project-template.html`, link the finished page from its card, and remove its draft noindex tag when the page is ready.
- For approved before-and-after pairs, add the following markup and replace the filenames and descriptions with approved images of the same project.

```html
<figure class="comparison" data-comparison>
  <div class="comparison-images">
    <img src="assets/approved-before.webp" alt="Describe the property before renovation" width="1200" height="900" loading="lazy">
    <img src="assets/approved-after.webp" alt="Describe the same view after renovation" width="1200" height="900" loading="lazy">
  </div>
  <label>Adjust the before-and-after comparison
    <input type="range" min="0" max="100" value="50">
  </label>
</figure>
```

## Inquiry delivery

Home, Contact, Sell Your House, and Investors submit to `/api/inquiry`. Resend sends the inquiry to both `moraislegacyrealestate@gmail.com` and `cassion.moraislegacyrealestate@gmail.com`. Replies go to the visitor. Seller and investor submissions include their form-specific details, and the notification shows the submission time in Massachusetts local time.

1. In Resend, [verify a sending domain](https://resend.com/docs/dashboard/domains/introduction) you control, such as `notify.moraislegacyrealestate.com`. Add the DNS records Resend supplies and wait for verification. The Gmail addresses are recipients.
2. Create a [Sending access API key](https://resend.com/docs/dashboard/api-keys/introduction) for the verified domain. Add these [Vercel environment variables](https://vercel.com/docs/environment-variables) under **Project Settings → Environment Variables** for Production, and for Preview if that environment should send notifications.

| Variable | Value |
| --- | --- |
| `RESEND_API_KEY` | Resend’s Sending access API key. Set it as Sensitive and store it only on the server. |
| `RESEND_FROM_EMAIL` | Address on the verified domain, for example `Morais Legacy Real Estate <inquiries@notify.moraislegacyrealestate.com>`. |
| `RESEND_TO_EMAILS` | `moraislegacyrealestate@gmail.com,cassion.moraislegacyrealestate@gmail.com` |

3. Redeploy after saving the variables. Submit a test inquiry and confirm it reaches both inboxes, that Reply-To goes to the test sender, and that a failed submission preserves the visitor’s entries. Run `node --test` for offline checks with mocked email delivery.

### Preview testing without a custom domain

For a test deployment, set `RESEND_FROM_EMAIL=onboarding@resend.dev` and `RESEND_TO_EMAILS=cassion.moraislegacyrealestate@gmail.com` in Vercel Preview. Add a Sensitive `RESEND_API_KEY` scoped to Preview using a key from the Resend account that owns the recipient address. Resend’s test sender can only send to that account’s email address. Keep these values out of Production and redeploy the preview after saving them.

The endpoint rejects cross-origin requests and validates the hidden spam field, input types, and request size. The form blocks repeat clicks while sending. Retries for an unchanged submission reuse the same [Resend idempotency key](https://resend.com/docs/dashboard/emails/idempotency-keys). For additional protection against automated traffic, add a [Vercel Firewall rate limit](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for `POST /api/inquiry`, such as five requests per IP per minute, where your plan supports it.

## Publication checklist

- Approve founder and team photography and biographies, project data and photos, testimonials, any statistics, and license disclosure.
- Select a CMS if nontechnical project editing is needed. Confirm the analytics provider and consent configuration before adding tracking.
- Approve the Privacy Policy and Terms and Conditions with the actual form, analytics, and data-handling configuration.
- Confirm HTTPS on `moraislegacyrealestate.com` before promoting the custom-domain SEO release. The canonicals and sitemap use the non-www domain. The Vercel project redirects `www` to the same destination after DNS is connected.
- At cutover, replace the old website DNS records with the project-specific values in Vercel Domains. Preserve unrelated email and verification records.
- After publishing on the custom domain, verify the domain in Google Search Console and submit `https://moraislegacyrealestate.com/sitemap.xml`. If Search Console requests a TXT record, use the value shown for that property.
