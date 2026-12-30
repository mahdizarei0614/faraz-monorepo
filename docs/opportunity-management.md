# Opportunity management

Open [Opportunities](http://localhost:3001/opportunities) and expand **Replace monthly listings from CSV**. Download the template or use the monthly source audit. Save as UTF-8 CSV using the filename `FARAZ_Website_Source_Audit_YYYY-MM-DD.csv` with a real date. The upload previews record and featured counts. **Confirm full replacement** replaces the entire list, including hidden and manually entered positions. Keep the previous CSV if you may need to restore it. An invalid upload leaves the existing list unchanged.

## Monthly template

```csv
PositionTitle,InstitutionName,PositionType,Country,RequiredDegree,Amount,Deadline,IsFeatured
```

Use the Persian country name, internal slug or uppercase country code. Enter the monthly amount including currency. Use `YYYY-MM-DD` for the deadline or leave it blank. The optional fields `PositionTitleEN`, `InstitutionNameEN`, `RequiredDegreeEN` and `AmountEN` supply English copy. The five position types are

- فول‌فاند ارشد
- فول‌فاند دکتری
- فول‌فاند پست‌داک
- بالینی تمام‌وقت
- صنعتی تمام‌وقت

The audit format uses `MonthlyAmount`, `Currency` and `DeadlineGregorian` instead of `Amount` and `Deadline`. It accepts an optional `RequiredDegree`. The importer discards internal evidence, source URLs and spreadsheet row numbers. The degree filter uses only the supplied degree text. Missing data displays as unspecified.

## Visibility

- Active, unexpired listings appear in the [full directory](http://localhost:3000/opportunities). Deadlines include the entire UTC date.
- `IsFeatured=1` also shows a current listing on the homepage under study or jobs. Use `0` for directory only.
- Inactive and expired positions remain available to editors. Hidden entries are also excluded from public API results.
- Cards take applicants straight to a consultation. Replacing a listing preserves its title in existing enquiries.
- Manually activated listings require a description, a review date and a verified source. A validated monthly import uses the supplied audit fields.

Local Compose sets `SITE_INITIAL_OPPORTUNITIES=true`. The December audit loads once on an empty or demo-only database. Existing authored listings take precedence. The bundled data contains only public fields. Other environments can import the file from the editor. The old `SITE_DEMO_OPPORTUNITIES` option is reserved for isolated tests.
