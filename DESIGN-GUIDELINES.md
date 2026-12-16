# MLRE design guidelines

## Locked typography

This standard applies to every page, section, and component. An explicit request from the site owner is required to change a font family, size, weight, line height, letter spacing, or level in the type hierarchy.

| Role | Family and weight | Desktop | Tablet | Mobile |
| --- | --- | ---: | ---: | ---: |
| H1 | Instrument Serif 400 | 65px | 56px | 40px |
| H2 | Instrument Serif 400 | 45px | 45px | 45px |
| H3 | Instrument Serif 400 | 30px | 28px | 24px |
| H4 | Instrument Serif 400 | 20px | 22px | 20px |
| Body and FAQ answers | Geist 400 | 18px | 16px | 16px |
| FAQ questions | Geist 600 | 20px | 18px | 18px |
| Navigation | Geist 500 | 16px | 15px | 16px |
| Buttons | Geist 600 | 16px | 16px | 16px |
| Section labels | Geist 600 | 13px | 12px | 12px |
| Footer copy | Geist 400 | 14px | 14px | 14px |

At the default root font size, mobile values hold through 600px, tablet values from 768px through 900px, and desktop values from 1200px. The shared CSS interpolates between those ranges. The H4 and navigation sizes intentionally change direction between tablet and desktop.

- Use a line height of 1.1 for headings and 1.65 for body, FAQ, labels, navigation, and buttons.
- Use Instrument Serif Italic 400 for gold heading highlights. Use `<em>` inside a heading or `.type-highlight` for a decorative highlight. The existing champagne highlight applies on dark backgrounds.
- Use uppercase section labels with 2px tracking. Existing tracking for H1–H2 is −0.015em, H3–H4 is −0.01em, navigation is 0.02em, buttons are 0.04em, and text action links are 0.08em.
- Footer labels and group headings stay at 14px. Group headings use Instrument Serif 400. The brand name and tag use semibold Geist, and semantic emphasis in body copy keeps its meaning.

## Locked section padding

Use the shared `--section-padding` token for the top and bottom of page sections, including heroes and calls to action. In split heroes with a full-bleed image, apply it to the text panel. The responsive standard is 72px above 900px, 56px from 601px through 900px, and 40px at 600px and below. Preserve the existing extra mobile bottom space on Property Transformations for its background image and the footer's existing bottom padding cap.

Keep section padding fixed during content and design edits. Use the component layout and internal gaps to accommodate new content. Changes to the shared padding or its existing exceptions require an explicit request from the site owner.

## Applying the standard

Each page loads `css/styles.css` and the approved Google Fonts stylesheet for Geist and Instrument Serif, including regular and italic Instrument Serif. Copy the shared head setup when adding a page.

Use native H1–H4 elements for the heading hierarchy. Use `.type-h1` through `.type-h4` on elements such as captions that need heading styling. Use `.label` for section labels and `.btn` for calls to action. Use the shared `.nav-links`, `.faq`, and `.site-footer` structures. Body content inherits its typography from the page. Adjust wrapping and layout when a component needs more room.

Run `node --test` to check the locked typography and section padding. In the browser, check representative viewport widths of 1440px, 768px, and 390px. Confirm that Instrument Serif and Geist load, that narrow layouts have no horizontal overflow, and that the navigation, buttons, and FAQs remain usable.
