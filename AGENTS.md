# Morais Legacy Real Estate

## Locked typography and section spacing

Follow [the design guidelines](DESIGN-GUIDELINES.md) for every site change. The font families, roles, sizes, weights, line heights, letter spacing, heading hierarchy, and section padding are locked. Change a locked value only when the site owner explicitly requests that change.

- Keep typography centralized in `css/styles.css`. New pages must load the shared stylesheet and the approved Instrument Serif and Geist font stylesheet. New components inherit the standard or use its typography classes and tokens.
- Use semantic headings in order and reserve the visual heading classes for elements that serve another semantic role. Reuse the existing section label, navigation, button, FAQ, and footer styles.
- Resolve fit issues through wrapping, internal component spacing, or layout. Reuse the existing type scale and `--section-padding` for section content. Avoid new fonts, local type scales, hard-coded font sizes, and one-off section padding.
- Run `node --test` and check desktop, tablet, and mobile before completing a site change. Update the contract checks and design guidelines together when the owner approves a change to the standard.
