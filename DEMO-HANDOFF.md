# Nailsthetics by Sarahjane — handoff

EN-020-30 · batch 020 · 11 December 2026. The [brief](../operations/batches/020/briefs/EN-020-30.json), Tim’s Instagram screenshots and Sarahjane’s [Goldie profile](https://book.heygoldie.com/nailstheticsbysj) identify the business in Hastings, East Sussex, and its Russian manicure, builder gel and hard gel offering. No newer conversation or launch record was found. The original outreach draft in batch 020 matches the result.

## Demo

- Public address [Nailsthetics preview](https://timok05.github.io/Nailsthetics/). Source [TimOk05/Nailsthetics](https://github.com/TimOk05/Nailsthetics).
- Local preview via `npm run dev` at `http://127.0.0.1:4427/Nailsthetics/`. The build produces static files in `dist/`.
- Real finishes from Sarahjane’s portfolio, treatment choices for the three Goldie overlays, first-visit and existing-product guidance, and an appointment note with a local preview and copy. The actual booking link leads to [Sarahjane’s Goldie checkout](https://book.heygoldie.com/nailstheticsbysj/checkout), verified with HTTP 200 and the correct business name. The draft confirms whether it was copied and makes zero outgoing requests.
- The page is labelled as an independent concept and carries `noindex`. Pricing, terms and live availability are available in Goldie. Photo clearance for an official launch remains with the business. Sources and licences appear in [ASSETS.md](ASSETS.md).

## Visual and copy review

First screens, motion and full pages were inspected in Chromium alongside Leelou at matching widths. Leelou’s rotated photo fan leads with the variety of the artist’s flash. Nailsthetics uses an unrotated close-up and a framed nail-art inset. On mobile the booking action and both finishes fit on the initial screen. Below it, the wider almond photograph and two smaller studies give way to a compact treatment menu and appointment note. The concept moved from a general headline to “From cuticle to colour”. The French-tip study was cropped closer after visual review exposed a caption in the original, and the form labels were linked explicitly to keep the controls’ accessible names concise.

Comparison images in `%TEMP%/nailsthetics-review` include `comparison-390.png`, `comparison-768.png` and `comparison-1440.png`. Final frames include `nailsthetics-390-hero.png` and `nailsthetics-1440-hero.png`, with motion and full-page images for all three widths. The WebGL examination covered the lit intermediate frame, the original still after the sweep, replay and reduced motion. Browser and spelling tools are recorded in [DESIGN.md](DESIGN.md) and [COPY-REVIEW.md](COPY-REVIEW.md).

## Checks

`npm run check`, `npm run build` and six Playwright tests passed. Chromium decoded all images and loaded all local fonts at 390, 768 and 1440 px. The layout check covered 320 through 1920 px, including the navigation breakpoint. Playwright exercised keyboard focus, menu and gallery dismissal, internal links, treatment selection, draft validation and copying, and the gloss and its reduced-motion state. A separate static check kept the natural photo and navigation with JavaScript disabled. Local pages had zero failed resources or uncaught JavaScript errors. Axe found no WCAG 2.0/2.1 A or AA violations on the 390 and 1440 px checks. No browser interaction completed a real booking.

Built in HTML, CSS and vanilla JavaScript. The only package dependency is Playwright for development and CI.

## Published version

[GitHub Actions run 48863948433](https://github.com/TimOk05/Nailsthetics/actions/runs/48863948433) built, tested and deployed commit `7a88bfc`. Playwright opened the public link at 390 and 1440 px. Both returned HTTP 200 with the correct title, `noindex`, seven decoded photographs, three loaded font faces and no console or resource errors. The mobile navigation and gallery worked on the public site. Public first-screen snapshots are `live-390.png` and `live-1440.png` in the review folder.
