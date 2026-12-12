# Morais Legacy Real Estate — website

Official website for **Morais Legacy Real Estate LLC** (Massachusetts) — *Flip Your Legacy.*

A fast, static, five-page site: plain HTML, CSS and JavaScript with no build step, ready for automatic deployment on Vercel.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: hero, services overview, approach, selected work, process, call to action |
| `about.html` | About: philosophy, founder (Marco Morais), principles, company facts |
| `services.html` | Construction Management, Project Management, Real Estate Development, Property Acquisition, Real Estate Investment |
| `portfolio.html` | Project showcase with service filters |
| `contact.html` | Contact details and inquiry form |
| `404.html` | Not-found page |

## Structure

```
css/styles.css     All styles (brand colours and fonts are set at the top in :root)
js/main.js         Mobile menu, scroll animations, portfolio filter, contact form
assets/            Logo, house mark, favicons, social share image
vercel.json        Clean URLs (/about instead of /about.html) and caching headers
robots.txt         Search engine rules
```

## Brand

- Colours: gold `#A37E2D`, light gold `#C5A45D`, deep gold `#6E5618`, ivory `#F8F6F0`, espresso `#2B2418`
- Fonts: Playfair Display (headings) and DM Sans (text), from Google Fonts

## Editing

- Text: edit the matching `.html` file. The header and footer appear on every page, so change them in all six files.
- Contact form: by default it opens the visitor's email app addressed to the company email. To send messages directly, set `data-endpoint` on `<form id="contact-form">` in `contact.html` to a form service URL (e.g. Formspree or Web3Forms).
- Photos: currently stock photography from Unsplash. Replace the `src`/`srcset` URLs with real project photos (ideally saved in `assets/`).

## Before launch — still to confirm

- [ ] Phone `508-441-7387`, email `moraislegacyrealestate@gmail.com` and office `770 Legacy Place, Suite 68, Dedham, MA`
- [ ] License number (footer shows `License # [pending]`)
- [ ] Founder biography and portrait for Marco Morais (`about.html`)
- [ ] Real project names, locations, details and photos (portfolio cards are marked **SAMPLE**)
- [ ] Contact form delivery (form service or email)
- [ ] Custom domain, then add `sitemap.xml`, canonical links and the sitemap line in `robots.txt`

## Deployment

Connect this repository to Vercel (Framework preset: **Other**, no build command, output directory: root). Every push to `main` then deploys automatically.
