import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  type OnModuleDestroy,
} from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import {
  parseOpportunities,
  type ContentChange,
  type ContentValues,
  enquirySchema,
  opportunitySchema,
  opportunityIsCurrent,
  opportunityIsVisible,
  sortOpportunities,
  type EnquiryInput,
  type OpportunityInput,
  type Opportunity,
} from '@faraz/contracts';

import { guideField } from '@faraz/guides';
import { demoOpportunities } from './demo-opportunities';
import { localizeImport } from './opportunity-english';
import { initialOpportunities } from './initial-opportunities';

@Injectable()
export class SiteStore implements OnModuleDestroy {
  private readonly db: DatabaseSync;
  constructor() {
    const directory = resolve(process.env.BLOG_DATA_DIR || '.data');
    mkdirSync(directory, { recursive: true });
    const sqlite = process.getBuiltinModule('node:sqlite');
    this.db = new sqlite.DatabaseSync(join(directory, 'blog.sqlite'));
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS site_opportunities (id TEXT PRIMARY KEY, revision INTEGER NOT NULL, updated_at TEXT NOT NULL, content TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS site_enquiries (id TEXT PRIMARY KEY, request_id TEXT UNIQUE NOT NULL, payload_hash TEXT NOT NULL, created_at TEXT NOT NULL, content TEXT NOT NULL);
      CREATE INDEX IF NOT EXISTS site_enquiry_date ON site_enquiries(created_at DESC);
      CREATE TABLE IF NOT EXISTS website_content (field TEXT NOT NULL, locale TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY(field,locale));
      CREATE TABLE IF NOT EXISTS site_seed_versions (version TEXT PRIMARY KEY);
    `);
    // Only upgrade an empty or demo-only installation. A later restart must never replace an editor's work.
    const version = 'opportunities-2026-12-14';
    if (
      process.env.SITE_INITIAL_OPPORTUNITIES === 'true' &&
      !this.db
        .prepare('SELECT 1 FROM site_seed_versions WHERE version=?')
        .get(version) &&
      this.opportunities(true).every((item) => item.demo)
    ) {
      this.replaceOpportunities(
        'FARAZ_Website_Source_Audit_2026-12-14.csv',
        initialOpportunities,
        version,
      );
    } else if (
      process.env.SITE_INITIAL_OPPORTUNITIES !== 'true' &&
      process.env.SITE_DEMO_OPPORTUNITIES === 'true'
    )
      this.seedDemoOpportunities();
  }
  private seedDemoOpportunities() {
    const version = 'opportunities-demo-v1';
    if (
      this.db
        .prepare('SELECT version FROM site_seed_versions WHERE version=?')
        .get(version)
    )
      return;
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const insert = this.db.prepare(
        'INSERT OR IGNORE INTO site_opportunities VALUES (?,?,?,?)',
      );
      for (const { id, input } of demoOpportunities()) {
        const entry = {
          ...input,
          id,
          revision: 1,
          updatedAt: new Date().toISOString(),
        };
        insert.run(id, entry.revision, entry.updatedAt, JSON.stringify(entry));
      }
      this.db.prepare('INSERT INTO site_seed_versions VALUES (?)').run(version);
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  replaceOpportunities(filename: string, source: string, version?: string) {
    let entries: OpportunityInput[];
    try {
      entries = parseOpportunities(filename, source);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Invalid CSV.',
      );
    }
    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.exec('DELETE FROM site_opportunities');
      for (const entry of entries) this.create(entry);
      if (version)
        this.db
          .prepare('INSERT INTO site_seed_versions VALUES (?)')
          .run(version);
      this.db.exec('COMMIT');
      return {
        count: entries.length,
        featured: entries.filter((e) => e.featured).length,
      };
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }
  content(): ContentValues {
    const values: ContentValues = {};
    for (const row of this.db
      .prepare('SELECT field, locale, value FROM website_content')
      .iterate()) {
      (values[String(row.field)] ??= {})[row.locale === 'fa' ? 'fa' : 'en'] =
        String(row.value);
    }
    return values;
  }
  publish(changes: ContentChange[]) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const current = this.db.prepare(
        'SELECT value FROM website_content WHERE field=? AND locale=?',
      );
      const put = this.db.prepare(
        'INSERT INTO website_content VALUES(?,?,?) ON CONFLICT(field,locale) DO UPDATE SET value=excluded.value',
      );
      const remove = this.db.prepare(
        'DELETE FROM website_content WHERE field=? AND locale=?',
      );
      for (const { id, locale, value, previous } of changes) {
        const saved = current.get(id, locale)?.value ?? null;
        if (saved === value) continue;
        if (
          value?.startsWith('/blog/media/') &&
          (id.startsWith('images/') || guideField(id)?.kind === 'image') &&
          !this.db
            .prepare('SELECT 1 FROM blog_images WHERE id=?')
            .get(value.slice('/blog/media/'.length))
        )
          throw new BadRequestException('Image unavailable.');
        if (saved !== previous)
          throw new ConflictException('This field was edited elsewhere.');
        if (value === null) remove.run(id, locale);
        else put.run(id, locale, value);
      }
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
    return this.content();
  }
  onModuleDestroy() {
    this.db.close();
  }
  opportunities(admin = false) {
    const entries = this.db
      .prepare(
        'SELECT content FROM site_opportunities ORDER BY updated_at DESC,id',
      )
      .all()
      .map((row) =>
        localizeImport(
          opportunitySchema.parse(JSON.parse(String(row.content))),
        ),
      );
    return sortOpportunities(
      admin ? entries : entries.filter(opportunityIsVisible),
    );
  }
  opportunity(id: string, admin = false): Opportunity {
    const row = this.db
      .prepare('SELECT content FROM site_opportunities WHERE id=?')
      .get(id);
    if (!row) throw new NotFoundException('Opportunity unavailable.');
    const entry = localizeImport(
      opportunitySchema.parse(JSON.parse(String(row.content))),
    );
    if (!admin && !opportunityIsVisible(entry))
      throw new NotFoundException('Opportunity unavailable.');
    return entry;
  }
  create(input: OpportunityInput) {
    const entry = {
      ...input,
      id: randomUUID(),
      revision: 1,
      updatedAt: new Date().toISOString(),
    };
    this.db
      .prepare('INSERT INTO site_opportunities VALUES (?,?,?,?)')
      .run(entry.id, entry.revision, entry.updatedAt, JSON.stringify(entry));
    return entry;
  }
  update(id: string, input: OpportunityInput, revision: number) {
    const current = this.opportunity(id, true);
    if (input.imported !== current.imported)
      throw new BadRequestException('Cannot change import status.');
    const entry = {
      ...input,
      id,
      revision: revision + 1,
      updatedAt: new Date().toISOString(),
    };
    const result = this.db
      .prepare(
        'UPDATE site_opportunities SET revision=?,updated_at=?,content=? WHERE id=? AND revision=?',
      )
      .run(
        entry.revision,
        entry.updatedAt,
        JSON.stringify(entry),
        id,
        revision,
      );
    if (!result.changes)
      throw new ConflictException(
        'This opportunity changed elsewhere. Reload before saving.',
      );
    return entry;
  }
  delete(id: string, revision: number) {
    const result = this.db
      .prepare('DELETE FROM site_opportunities WHERE id=? AND revision=?')
      .run(id, revision);
    if (result.changes) return;
    this.opportunity(id, true);
    throw new ConflictException(
      'This opportunity changed elsewhere. Reload before deleting.',
    );
  }
  saveEnquiry(input: EnquiryInput) {
    const hash = createHash('sha256')
      .update(JSON.stringify(input))
      .digest('hex');
    const previous = this.db
      .prepare(
        'SELECT content,payload_hash FROM site_enquiries WHERE request_id=?',
      )
      .get(input.requestId);
    if (previous) {
      if (previous.payload_hash !== hash)
        throw new ConflictException(
          'This request key was already used with different details.',
        );
      const entry = enquirySchema.parse(JSON.parse(String(previous.content)));
      return { id: entry.id, createdAt: entry.createdAt };
    }
    let opportunityTitle = '';
    if (input.opportunityId) {
      try {
        const opportunity = this.opportunity(input.opportunityId);
        if (!opportunityIsCurrent(opportunity))
          throw new Error('Opportunity is closed.');
        opportunityTitle = opportunity.title;
      } catch {
        throw new BadRequestException(
          'This opportunity is no longer active. Please choose another opportunity.',
        );
      }
    }
    const entry = {
      ...input,
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      opportunityTitle,
    };
    this.db
      .prepare('INSERT INTO site_enquiries VALUES (?,?,?,?,?)')
      .run(
        entry.id,
        input.requestId,
        hash,
        entry.createdAt,
        JSON.stringify(entry),
      );
    return { id: entry.id, createdAt: entry.createdAt };
  }
  enquiries() {
    return this.db
      .prepare('SELECT content FROM site_enquiries ORDER BY created_at DESC,id')
      .all()
      .map((row) => enquirySchema.parse(JSON.parse(String(row.content))));
  }
}
