import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
  type OnModuleDestroy,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import {
  type FeedQuery,
  type KnowledgeBatch,
  parseKnowledge,
  siteContent,
  type BlogPostSummary,
  blogPostSchema,
  blogPostSummarySchema,
  makeBlogSlug,
  type BlogPost,
  type BlogPostInput,
} from '@faraz/contracts';
import { demoPosts } from './demo-posts';

const summaryContent = "json_remove(content, '$.blocks', '$.english.blocks')";

function publicRecord<T extends BlogPostSummary>(post: T): T {
  if (post.editorial && !post.editorial.englishPublished) delete post.english;
  return post;
}

@Injectable()
export class BlogStore implements OnModuleDestroy {
  private readonly db: DatabaseSync;

  constructor() {
    const directory = resolve(process.env.BLOG_DATA_DIR || '.data');
    mkdirSync(directory, { recursive: true });
    // SQLite is a prefix-only Node built-in. Load it after the Rspack build.
    const sqlite = process.getBuiltinModule('node:sqlite');
    this.db = new sqlite.DatabaseSync(join(directory, 'blog.sqlite'));
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS blog_posts (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        status TEXT NOT NULL,
        published_at TEXT,
        updated_at TEXT NOT NULL,
        revision INTEGER NOT NULL,
        content TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS blog_publication ON blog_posts(status, published_at DESC);
      CREATE TABLE IF NOT EXISTS blog_images (id TEXT PRIMARY KEY, mime TEXT NOT NULL, bytes BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS blog_settings (name TEXT PRIMARY KEY);
    `);
    this.seed();
  }

  onModuleDestroy() {
    this.db.close();
  }

  listPublished(limit: number, cases = false) {
    const rows = this.db
      .prepare(
        `SELECT ${summaryContent} AS content FROM blog_posts WHERE status = 'published' AND published_at <= ? AND ${cases ? "json_extract(content,'$.editorial.caseStudy.approved')=1" : "json_extract(content,'$.editorial.caseStudy') IS NULL"} ORDER BY published_at DESC, id LIMIT ?`,
      )
      .iterate(new Date().toISOString(), limit);
    return Array.from(rows, (row) =>
      publicRecord(
        blogPostSummarySchema.parse(JSON.parse(String(row.content))),
      ),
    );
  }
  // Filter and page summaries inside SQLite. Full article bodies stay on the server.
  feed({ country, region, q, topic, page, locale }: FeedQuery) {
    const en = locale === 'en';
    const select = (field: string) =>
      "json_extract(content,'$." + (en ? 'english.' : '') + field + "')";
    const clauses = [
      "status='published'",
      'published_at<=?',
      "json_extract(content,'$.editorial.caseStudy') IS NULL",
    ];
    const args: string[] = [new Date().toISOString()];
    if (en)
      clauses.push(
        "coalesce(json_extract(content,'$.editorial.englishPublished'),1)=1",
        'length(trim(' + select('title') + '))>0',
      );
    const countries = siteContent.countries.filter(
      (c) =>
        (!region || c.region === region) &&
        (!country || c.slug === country) &&
        c.slug !== 'saudi-arabia',
    );
    if (country || region) {
      clauses.push(
        "(EXISTS (SELECT 1 FROM json_each(content,'$.editorial.countries') WHERE value IN (SELECT value FROM json_each(?))) OR (? = '' AND coalesce(json_array_length(content,'$.editorial.countries'),0)=0 AND json_extract(content,'$.region')=?))",
      );
      args.push(JSON.stringify(countries.map((c) => c.slug)), country, region);
    }
    const category = "json_extract(content,'$.category')";
    const label = en
      ? 'coalesce(nullif(' + select('category') + ",'')," + category + ')'
      : category;
    const topics = this.db
      .prepare(
        'SELECT ' +
          category +
          ' AS id, min(' +
          label +
          ') AS label FROM blog_posts WHERE ' +
          clauses.join(' AND ') +
          ' AND ' +
          category +
          "<>'' GROUP BY 1 ORDER BY 2",
      )
      .all(...args);
    if (topic) {
      clauses.push(category + '=?');
      args.push(topic);
    }
    if (q.trim()) {
      clauses.push(
        '(instr(lower(' +
          select('title') +
          '),?) OR instr(lower(' +
          select('description') +
          '),?) OR EXISTS(SELECT 1 FROM json_each(' +
          select('blocks') +
          ") AS b WHERE instr(lower(json_extract(b.value,'$.text')),?) OR instr(lower(json_extract(b.value,'$.caption')),?)))",
      );
      args.push(...Array<string>(4).fill(q.trim().toLowerCase()));
    }
    const sql =
      'SELECT ' +
      summaryContent +
      ' AS content FROM blog_posts WHERE ' +
      clauses.join(' AND ');
    const order = ' ORDER BY published_at DESC,id';
    const featuredRow = this.db
      .prepare(
        sql +
          " AND json_extract(content,'$.editorial.featured')=1" +
          order +
          ' LIMIT 1',
      )
      .get(...args);
    const parse = (row: { content?: unknown }) =>
      publicRecord(
        blogPostSummarySchema.parse(JSON.parse(String(row.content))),
      );
    const featured = featuredRow ? parse(featuredRow) : null;
    const rows = this.db
      .prepare(sql + ' AND id<>?' + order + ' LIMIT ?')
      .all(...args, featured?.id ?? '', page * 10 + 1);
    return {
      topics,
      featured,
      items: rows.slice(0, page * 10).map(parse),
      more: rows.length > page * 10,
    };
  }

  importKnowledge({ source, daily, start }: KnowledgeBatch) {
    let batch;
    try {
      batch = parseKnowledge(source);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Invalid CSV.',
      );
    }
    this.db.exec('BEGIN IMMEDIATE');
    try {
      batch.forEach((input, index) =>
        this.create(
          input,
          new Date(
            Date.parse(start) + Math.floor(index / daily) * 86400000,
          ).toISOString(),
        ),
      );
      this.db.exec('COMMIT');
      return { count: batch.length };
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  related(slug: string) {
    const post = this.findPublished(slug);
    const rows = this.db
      .prepare(
        `SELECT ${summaryContent} AS content FROM blog_posts
     WHERE status='published' AND published_at<=? AND id<>?
     AND json_extract(content,'$.editorial.caseStudy') IS NULL
     AND ((?<>'' AND json_extract(content,'$.category')=?)
       OR EXISTS (SELECT 1 FROM json_each(content,'$.editorial.countries')
          WHERE value IN (SELECT value FROM json_each(?))))
     ORDER BY published_at DESC,id LIMIT 8`,
      )
      .all(
        new Date().toISOString(),
        post.id,
        post.category,
        post.category,
        JSON.stringify(post.editorial?.countries ?? []),
      );
    return rows.map((row) =>
      publicRecord(
        blogPostSummarySchema.parse(JSON.parse(String(row.content))),
      ),
    );
  }

  listAll() {
    const rows = this.db
      .prepare(
        `SELECT ${summaryContent} AS content FROM blog_posts ORDER BY updated_at DESC, id`,
      )
      .iterate();
    return Array.from(rows, (row) =>
      blogPostSummarySchema.parse(JSON.parse(String(row.content))),
    );
  }

  findPublished(slug: string) {
    const row = this.db
      .prepare(
        "SELECT content FROM blog_posts WHERE slug = ? AND status = 'published' AND published_at<=? AND (json_extract(content,'$.editorial.caseStudy') IS NULL OR json_extract(content,'$.editorial.caseStudy.approved')=1)",
      )
      .get(slug, new Date().toISOString());
    if (!row) throw new NotFoundException('This post is unavailable.');
    return publicRecord(blogPostSchema.parse(JSON.parse(String(row.content))));
  }

  find(id: string) {
    const row = this.db
      .prepare('SELECT content FROM blog_posts WHERE id = ?')
      .get(id);
    if (!row) throw new NotFoundException('This post no longer exists.');
    return blogPostSchema.parse(JSON.parse(String(row.content)));
  }

  private insert(post: BlogPost) {
    this.db
      .prepare('INSERT INTO blog_posts VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(
        post.id,
        post.slug,
        post.status,
        post.publishedAt,
        post.updatedAt,
        post.revision,
        JSON.stringify(post),
      );
  }

  private slugFor(input: BlogPostInput, id: string) {
    const base =
      input.slug || makeBlogSlug(input.title) || `post-${id.slice(0, 8)}`;
    const usedByOther = (slug: string) =>
      this.db
        .prepare('SELECT 1 FROM blog_posts WHERE slug = ? AND id != ?')
        .get(slug, id);
    if (!usedByOther(base)) return base;
    if (input.slug)
      throw new ConflictException('This URL slug is already in use.');
    let suffix = 2;
    while (usedByOther(`${base.slice(0, 90)}-${suffix}`)) suffix += 1;
    return `${base.slice(0, 90)}-${suffix}`;
  }

  private checkImages(input: BlogPostInput) {
    const refs = [
      input.cover,
      input.english?.cover,
      ...[...input.blocks, ...(input.english?.blocks ?? [])].flatMap((block) =>
        'image' in block ? [block.image] : [],
      ),
    ];
    const exists = this.db.prepare('SELECT 1 FROM blog_images WHERE id = ?');
    if (refs.some((ref) => ref && !exists.get(ref.id))) {
      throw new BadRequestException(
        'One of the selected images is unavailable.',
      );
    }
  }

  create(input: BlogPostInput, scheduled?: string) {
    this.checkImages(input);
    const id = randomUUID();
    const updatedAt = new Date().toISOString();
    const post: BlogPost = {
      ...input,
      id,
      slug: this.slugFor(input, id),
      revision: 1,
      updatedAt,
      publishedAt:
        input.status === 'published' ? (scheduled ?? updatedAt) : null,
    };
    this.insert(post);
    return post;
  }

  update(id: string, input: BlogPostInput, revision: number) {
    const existing = this.find(id);
    if (existing.revision !== revision)
      throw new ConflictException(
        'This post changed elsewhere. Reload it before saving.',
      );
    this.checkImages(input);
    const updatedAt = new Date().toISOString();
    const post: BlogPost = {
      ...input,
      id,
      english: input.english ?? existing.english,
      slug: existing.publishedAt ? existing.slug : this.slugFor(input, id),
      revision: revision + 1,
      updatedAt,
      publishedAt:
        existing.publishedAt ??
        (input.status === 'published' ? updatedAt : null),
    };
    const result = this.db
      .prepare(
        'UPDATE blog_posts SET slug = ?, status = ?, published_at = ?, updated_at = ?, revision = ?, content = ? WHERE id = ? AND revision = ?',
      )
      .run(
        post.slug,
        post.status,
        post.publishedAt,
        post.updatedAt,
        post.revision,
        JSON.stringify(post),
        id,
        revision,
      );
    if (!result.changes)
      throw new ConflictException(
        'This post changed elsewhere. Reload it before saving.',
      );
    return post;
  }

  delete(id: string, revision: number) {
    const result = this.db
      .prepare('DELETE FROM blog_posts WHERE id = ? AND revision = ?')
      .run(id, revision);
    if (result.changes) return;
    this.find(id);
    throw new ConflictException(
      'This post changed elsewhere. Reload it before deleting.',
    );
  }

  saveImage(mime: string, bytes: Buffer) {
    const id = randomUUID();
    this.db
      .prepare('INSERT INTO blog_images VALUES (?, ?, ?)')
      .run(id, mime, bytes);
    return { id };
  }

  image(id: string) {
    const row = this.db
      .prepare('SELECT mime, bytes FROM blog_images WHERE id = ?')
      .get(id);
    if (!row || !(row.bytes instanceof Uint8Array))
      throw new NotFoundException('Image unavailable.');
    return { mime: String(row.mime), bytes: row.bytes };
  }

  private seed() {
    // Preserve authored or edited posts. Archive only byte-for-byte original demo records.
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const migrated = this.db
        .prepare(
          "INSERT OR IGNORE INTO blog_settings VALUES ('source_content_demo_archive_v1')",
        )
        .run();
      this.db
        .prepare(
          "INSERT OR IGNORE INTO blog_settings VALUES ('demo_posts_seeded')",
        )
        .run();
      if (migrated.changes) {
        for (const row of this.db
          .prepare('SELECT content FROM blog_posts WHERE revision = 1')
          .all()) {
          const post = blogPostSchema.parse(JSON.parse(String(row.content)));
          const index = demoPosts.findIndex(
            (entry) => makeBlogSlug(entry.title) === post.slug,
          );
          const seed = demoPosts[index];
          if (!seed) continue;
          const date = new Date(
            Date.UTC(2025, 4, 20 - index, 12),
          ).toISOString();
          const blocks = [
            { type: 'heading', level: 2, text: seed.heading },
            { type: 'text', text: seed.text },
            { type: 'list', style: 'bullet', text: seed.items.join('\n') },
          ];
          if (
            post.title !== seed.title ||
            post.description !== seed.description ||
            post.cover ||
            post.status !== 'published' ||
            post.updatedAt !== date ||
            post.publishedAt !== date ||
            post.category ||
            post.region ||
            post.reviewedAt ||
            JSON.stringify(post.blocks) !== JSON.stringify(blocks)
          )
            continue;
          const archived = {
            ...post,
            status: 'draft',
            revision: 2,
            updatedAt: new Date().toISOString(),
          };
          this.db
            .prepare(
              "UPDATE blog_posts SET status='draft',revision=2,updated_at=?,content=? WHERE id=? AND revision=1",
            )
            .run(archived.updatedAt, JSON.stringify(archived), post.id);
        }
      }
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
}
