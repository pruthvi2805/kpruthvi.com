# Mandatory Brand & Design Rules (`kpruthvi.com` Ecosystem)

Every UI change, new page, or new tool in this repository MUST follow the `kpruthvi.com` design language. Do not invent new color palettes, font stacks, or visual styles.

## 1. Exact Colors & Theme
- **Default theme:** Dark (`data-theme="dark"`), with a working light/dark toggle persisted in `localStorage`.
- **Dark mode:** Background `#0e1114`, alt section `#14181d`, card/input surface `#191e24`, primary text `#f1f3f5`, secondary `#b8c0c8`, muted `#8b949e`, accent `#38b2ac` (hover `#4fd1c5`), hairline border `rgba(241, 243, 245, 0.1)`.
- **Light mode:** Background `#f8f9fa`, alt section `#f1f3f5`, card/input surface `#ffffff`, primary text `#111418`, secondary `#495057`, muted `#5c6570`, accent `#0f5257` (hover `#0a3d41`), hairline border `rgba(17, 20, 24, 0.1)`.

## 2. Typography
- Headings & brand mark: `Space Grotesk` (weights `500`, `600`).
- Body & UI controls: `IBM Plex Sans` (weights `400`, `500`, `600`).
- Numbers, outputs, domain labels, technical metadata: `IBM Plex Mono` (weights `400`, `500`, `tabular-nums`).
- Use sentence case everywhere. Never use all-caps tracked pill labels.

## 3. Geometry & Chrome
- Spacing on a `4px` grid (`8px`, `12px`, `16px`, `20px`, `24px`, `32px`).
- Border radius: `8px` for buttons, inputs, icon tiles, and the `PK` mark; `12px` for cards.
- Borders: `1px solid var(--color-border)`. Never use colored glows, radial mesh gradients, or multi-hue gradients.

## 4. Brand Attribution (Header & Footer)
- Header left: Solid `32x32` `8px`-radius `PK` monogram (`--color-accent` background, `--color-accent-contrast` text).
  - On `kpruthvi.com` and `portfolio.kpruthvi.com`: `PK` `Pruthvi Kauticwar`
  - On browser tools: `PK` `<Tool Name>` `· by kpruthvi.com` (linking to `https://www.kpruthvi.com`)
- Header right: Only the current site's own navigation/controls + theme toggle (keep cross-site links in the footer).
- Footer: `© 2026 Pruthvi Kauticwar · kpruthvi.com` with links to sibling sites.

## 5. Forbidden Patterns (Anti-Slop)
- NO ambient radial glows or gradient blobs behind heroes.
- NO uppercase pill badges (`NEW ✨`, `100% PRIVATE` green pills, `BETA`).
- NO emojis in UI labels, headings, or buttons — use `16px`–`18px` monochrome line icons.
- NO marketing hype ("Supercharge", "Seamless", "Unlock", "Magic") or "by day / by night" clichés.
