# Knowledge Hub

Open [Knowledge Hub](http://localhost:3001/posts). Create one article for all applicable countries. Select the countries under **Publication settings**. The regional lists follow the countries automatically. Leave countries empty for a region-wide post or choose General for the global list.

Use the topic and type suggestions or enter your own. Published topics populate the reader’s filters. A featured post appears once at the top of a matching list. The most recent matching featured post takes priority.

Add headings, paragraphs, quotations, lists, links, tables or images. In tables use one line per row with a vertical bar between cells. The first line contains column headings. In **Sources and SEO** enter a name and full HTTP or HTTPS address for each source. Add a cover image with descriptive alternative text.

Preview both languages. The English translation becomes public only when its checkbox is enabled and the title, summary and body are complete. Unpublish to return to draft. Archive to remove a published article from view while retaining the editable record. Deletion requires confirmation and is permanent.

For the About page, enable **Selected case study**, supply the discipline, country, goal, steps and documented outcome. Record consent and remove identifying details before confirming publication. Case studies are excluded from the general news feed.

## CSV schedule

Download the template under **Import and schedule articles**. Use a UTF-8 file of up to 800 KB and 500 articles.

```csv
Slug,Title,Summary,Body,Countries,Topic,Type,Author,SourceTitle,SourceURL,EventDate,Featured,TitleEN,SummaryEN,BodyEN,TopicEN,TypeEN,AuthorEN
```

- Include the first eight columns. Each slug must be unique and use lowercase Latin letters, numbers and hyphens.
- Separate country codes or slugs with `|`. Quote fields containing commas or line breaks. Double any quotation marks inside quoted fields.
- Optional columns include a source title and URL pair, event date in `YYYY-MM-DD`, and `Featured` as 0 or 1. Including translated title, summary and body enables the English edition.
- Set the start time in your local time zone and the number to publish per day. Leave the start blank to publish the first batch immediately. Each subsequent batch is released 24 hours later in file order. Publishing uses the server clock and requires no background job.
- Confirmation creates new posts. A duplicate slug or invalid record cancels the entire batch. Review the scheduled rows in the list and archive any you want to hold.

The website editor under [Services](http://localhost:3001/content?section=services) controls the course waiting lists and the standard and priority appointment wait times. Course availability applies to both languages.
