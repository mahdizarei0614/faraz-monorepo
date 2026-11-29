# Faraz homepage content reference

Source: `/Users/mahdizarei/Desktop/Faraz Homepage.docx`, SHA-256 `5246d56054bdd91c466822f584f9eff71532ac7cf4f499ecd8288e514113f06c`.

`source-reference.json` preserves all 125 source blocks, 11 tables, 10 image transcriptions, document chrome and 2,993 literal word tokens with source identifiers and character offsets. `document-text.txt` is the ordered plain-text extraction. Canonical visitor copy and source IDs live in `libs/contracts/src/catalog.ts`.

The homepage contains ten sections. The original visual language is retained: navy/gold, WebGL particles, waves, GSAP reveals, interruptible section navigation, glass panels and card edge fades. All catalogs have real list/detail routes. Contact and consultation requests persist to SQLite, as do admin-managed opportunities and articles.

## Source boundaries

- The separate PDF cited for detailed discipline and country bodies was not supplied. Pages expose the supplied names, source introduction, related services and preselected consultation; missing factual bodies and dated immigration warnings are not fabricated.
- No real vacancies were supplied. Images contain placeholders. The public listings therefore start empty; admins can add verified official sources, review dates and deadlines, then activate them. Expired positions disappear automatically.
- The first three knowledge regions and counts come from image 9. Gulf (4) and Asia (5) are implementation groupings of the remaining supplied countries; they are not additional source claims.
- The laboratory visual is cropped from the supplied conceptual illustration, never identified as the Faraz team. No approved team photo or separate case-support channel was supplied.
- The source asks for management approval of the hero exclusivity claim and case statistics. Exact wording remains in the local review preview; management approval is not inferred. Railway deployment requires an explicit owner request.
- Unchanged original English demo articles are archived as drafts, not deleted. Edited or authored records are preserved.

## Shared data and endpoints

All endpoints use `/api/v1`. `site/opportunities` and `site/opportunities/:id` expose active, unexpired positions. `site/enquiries` stores a validated request and returns a receipt only after persistence. Request UUIDs make retries idempotent; altered payloads using the same UUID receive a conflict. Opportunity titles are snapshotted on enquiries.

`site/admin/opportunities` and `site/admin/opportunities/:id` support listing, creation, revision-checked updates and deletion. `site/admin/enquiries` lists saved requests. All admin endpoints reuse the existing password guard. On Railway, a missing admin password fails closed. The admin app has Opportunities and Enquiries navigation alongside its existing rich post editor. Article metadata now includes category, region and an optional review date; legacy records remain readable.

The existing `blog-data` volume stores `blog.sqlite`, including posts, media, enquiries and opportunities. No existing volume is removed.

## Local validation

Use Node 24 and pnpm 11. `pnpm test` includes domain checks and an isolated backend API test which verifies authentication, expiry, stale revisions, request retry safety and persistence across a restart. Its temporary database and records are removed after the test.

Run `pnpm docker:up` to rebuild and start website `http://localhost:3000`, admin `http://localhost:3001` and API `http://localhost:3333`. The public runtime now explicitly copies `public/` for the supplied laboratory crop and locally bundled OFL-licensed Persian font. No Railway deployment was performed for this content update.
