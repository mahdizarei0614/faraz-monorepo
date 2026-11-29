# Runtime language and homepage navigation

The public website supports Persian (`fa`, RTL) and English (`en`, LTR). A client-side context owns the active catalogue. Switching language updates the root language and direction, persists the `faraz-locale` cookie, and keeps the current page, component state and entered form values. Server-rendered pages and metadata read the same cookie. No router reload is needed for a language switch.

## Content

`apps/immigration/src/features/i18n/messages.ts` contains the supplied Persian copy, its English counterparts and the public interface labels. Catalogue slugs and enquiry selections stay stable across languages. Persian interface wording uses Persian phrases; addresses and other identifiers remain literal. The original verbatim source reference and shared Persian catalogue remain unchanged.

Editorial content from the admin is rendered as authored. The locale catalogue translates supplied site copy and known interface labels; it does not machine-translate arbitrary future posts or opportunities. Multilingual editorial authoring would require separate translations for those records.

## Parallel GSAP transition

`locale-transition.ts` captures the rendered positions before changing direction. GSAP Flip moves both the layout containers and text-sized boxes directly from those positions to the new layout. Inert, accessibility-hidden snapshots retain the old typography and crop while the real translated text and images fade into focus. The outgoing blur, incoming fade and layout movement all start at timeline position zero.

Captured Flip matrices are rebased when translated text changes page height and the tour re-anchors the active section. This preserves viewport coordinates across the scroll adjustment. A repeated switch captures the partially completed motion instead of completing the previous animation. Visual snapshots follow their actual elements, including when the user navigates or scrolls, and are removed when the latest transition ends. Existing fully faded snapshots are pruned on interruption. Reduced-motion preferences bypass the animation.

The renderer shares the layout transition's duration and easing. Its cancellable direction tween rotates the DNA, the other particle fields and FAQ shells, and pans the wave lighting continuously. Each bottle turns around its own upright axis before its existing tilt; the liquid plane stays level and the story flask retains its left lean. Invisible `data-webgl-anchor` elements participate in Flip even when accessibility-hidden or offscreen, so bottles and FAQ geometry follow the same interpolated boxes as the interface, including during interrupted section morphs. Navigation and language changes do not remount the canvas or reset its simulation clock.

## Navigation

The logo scrolls to Overview. The nine primary links target homepage sections in document order: Services, Disciplines, About, Pathways, Countries, Opportunities, Roadmap, Knowledge and Contact. Roadmap uses the stable `faq` section identifier. Full catalogues and detail pages remain accessible through their own links. Internal-page Back links use the shared route-to-section mapping in `homepage-navigation.ts` and return to the matching `/#section` on the full homepage. Roadmap returns to `/#faq`; consultation returns to `/#contact`. A separate “View all” action opens each full catalogue. On internal pages the navbar also points to the matching homepage anchors. The tour owns scroll restoration for these return links (`scroll={false}`); its paging controller reinitializes when the homepage route becomes active and restores the selected anchor on browser history or page-cache restoration.

The tour tracks the latest requested section and cancels the previous movement on fresh input. URL state changes when navigation is accepted. Layout changes preserve that target rather than letting a stale animation callback select an older section.

Pixel-mode wheel streams have no standard gesture-end signal. The wheel classifier uses a quiet interval, deliberate reversal, or confirmed renewed acceleration after deceleration to distinguish a fresh swipe from momentum. One gesture owns one page turn; animation duration does not lock input. A nested reader owns its entire wheel burst, including the end of its scroll range. Touch handlers accept one step per touch sequence and reset at the next touch start.

## Verification

- Regression tests cover catalogue parity, translation lookup, anchor uniqueness, long wheel bursts, momentum spikes, fresh swipes, renewed acceleration, reversals and line-mode detents.
- Browser checks cover all nine anchors in both languages, rapid navigation interrupted by language switches, native pointer language changes, preserved form values, saved language on reload and the full Services catalogue.
- Return-navigation checks cover upper and lower Back links, separate full-catalogue actions, browser Back/Forward, full-document history restoration, direct entry, and paging after returning. Persian and English targets and arrow directions are verified. Mobile checks include returning during a language transition and fresh synthetic touch sequences immediately afterward.
- Continuous pixel-mode wheel input advanced one section. Three fresh swipes during movement advanced three sections. About text consumed its entire burst at the reader edge; a fresh gesture advanced to Pathways.
- Desktop and mobile viewport checks cover both directions and horizontal overflow. Reduced-motion switching leaves no animation or visual snapshots behind.
- GPU uniform and geometry checks cover all seven WebGL compositions, both bottle regions and FAQ anchors in both directions, rapid reversals interrupted by navigation, and language changes with the simulation paused. Desktop and mobile anchors retain their captured viewport position across translated page-height changes. The canvas and simulation clock remain continuous; the browser reports no shader or renderer errors.
- Synthetic touch-event checks verify one section per touch sequence and interruption by three new sequences. The in-app browser does not support native touch-event dispatch, so these checks do not constitute physical-device touch validation.

Use `pnpm docker:up` for the local stack. Railway deployment remains a separate explicit action.
