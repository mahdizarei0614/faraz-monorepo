# Opportunity management

The admin Opportunities screen supports search, type filters, visibility totals and quick per-listing controls. The editor includes Persian fields and optional English translations.

- **Active**: visible first on the website; enquiries are accepted until the inclusive UTC deadline.
- **Inactive**: remains visible below active listings, with applications closed. Detail pages offer a general enquiry about similar opportunities.
- **Hidden**: excluded from public lists and returns 404 at its detail URL. Retained in admin for later editing or publication.

Passed deadlines close applications automatically. Hidden and inactive records cannot be attached to new enquiries. Existing enquiry title snapshots remain intact. Updates and deletion require the current revision.

Real active listings require a description, an official HTTPS source and a review date. Clearly labelled demonstration listings can be used without inventing a real source or verification date.

## Local sample data

`pnpm docker:up` enables `SITE_DEMO_OPPORTUNITIES=true` on the local backend. The first start adds eight bilingual demonstration records: four active, two inactive and two hidden. The sample IDs and seed version are stable, so restarts preserve edits and deletions rather than recreating the samples. Other records are untouched.

The seed is opt-in; Railway does not receive sample data unless its backend is explicitly configured with that environment variable.
