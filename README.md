# Morais Legacy Real Estate

A static HTML, CSS, and JavaScript website for Morais Legacy Real Estate LLC. The existing Home, About, Services, Portfolio, Contact, and 404 pages are joined by dedicated seller and investor pages. No package installation or build step is needed.

## Preview

Open `index.html` or serve the repository root with a local static server. The Vercel configuration supports clean URLs and static asset caching. Confirm the correct Vercel account, domain, and production branch before deploying.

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

Home, Contact, Sell Your House, and Investors use the shared inquiry form behavior. With a blank `data-endpoint`, each one opens a prefilled draft in the visitor’s email app. The visitor sends it from there. Direct phone and email links are available as a fallback.

For direct delivery, set `data-endpoint` on the appropriate forms to an approved HTTPS service or server-side endpoint. The handler posts multipart form data and expects a successful HTTP response after accepting the inquiry. Set up server-side validation, spam protection, email notifications, and any CRM routing there. Keep credentials in the service configuration. Verify success, failure, and inbox delivery with test data before public use.

## Publication checklist

- Approve founder and team photography and biographies, project data and photos, testimonials, any statistics, and license disclosure.
- Select a CMS if nontechnical project editing is needed. Confirm the analytics provider and consent configuration before adding tracking.
- Approve the Privacy Policy and Terms and Conditions with the actual form, analytics, and data-handling configuration.
- Confirm the production domain, update canonicals and sitemap, and map existing public URLs before a domain move.
