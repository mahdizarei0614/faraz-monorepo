import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
import { createServer } from 'node:net';

const directory = await mkdtemp(join(tmpdir(), 'faraz-api-'));
const listener = createServer();
listener.listen(0, '127.0.0.1');
await once(listener, 'listening');
const port = listener.address().port;
await new Promise((done) => listener.close(done));
const password = randomUUID();
const base = `http://127.0.0.1:${port}/api/v1/`;
let child;
let seedDemos = false;
let log = '';
async function start() {
  child = spawn(process.execPath, [resolve('apps/backend/dist/main.js')], {
    env: {
      ...process.env,
      API_HOST: '127.0.0.1',
      API_PORT: String(port),
      BLOG_DATA_DIR: directory,
      BLOG_ADMIN_PASSWORD: password,
      SITE_INITIAL_OPPORTUNITIES: 'false',
      SITE_DEMO_OPPORTUNITIES: seedDemos ? 'true' : 'false',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (chunk) => {
    log += chunk;
  });
  child.stderr.on('data', (chunk) => {
    log += chunk;
  });
  for (let n = 0; n < 150; n++) {
    if (child.exitCode !== null) throw new Error(log);
    try {
      if ((await fetch(base + 'system/health')).ok) return;
    } catch {}
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('API did not start: ' + log);
}
async function stop() {
  if (!child || child.exitCode !== null) return;
  const end = once(child, 'exit');
  child.kill('SIGTERM');
  await end;
}
async function call(
  path,
  { method = 'GET', body, auth = true, status = 200 } = {},
) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(auth ? { Authorization: `Bearer ${password}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  assert.equal(
    response.status,
    status,
    `${method} ${path}: ${await response.clone().text()}`,
  );
  return status === 204 ? null : response.json();
}
try {
  await start();
  await call('site/admin/opportunities', { auth: false, status: 401 });
  await call('site/admin/enquiries', { auth: false, status: 401 });
  assert.deepEqual(await call('blog/posts'), []);
  const id = 'guides/services/roadmap/sections/0/title';
  const edit = {
    id,
    locale: 'en',
    previous: null,
    value: 'Editing a roadmap section',
  };
  const publish = (change, status = 200) =>
    call('site/admin/content', { method: 'PUT', body: [change], status });
  await publish(edit);
  assert.deepEqual((await call('site/content', { auth: false }))[id], {
    en: edit.value,
  });
  await publish({ ...edit, value: 'An older draft' }, 409);
  await publish(
    { ...edit, id: 'guides/services/roadmap/sections/999/title' },
    400,
  );
  await publish(
    {
      ...edit,
      id: 'guides/services/roadmap/image',
      value: '/blog/media/' + randomUUID(),
    },
    400,
  );
  await publish({ ...edit, previous: edit.value, value: null });
  assert.equal((await call('site/content'))[id], undefined);
  const input = {
    kind: 'academic',
    title: 'Isolated QA position',
    organization: 'QA laboratory',
    country: 'germany',
    description: 'A local test record',
    active: true,
    officialUrl: 'https://example.org/official',
    reviewedAt: new Date().toISOString().slice(0, 10),
    deadline: '2099-12-31',
  };
  await call('site/admin/opportunities', {
    method: 'POST',
    body: { ...input, officialUrl: '' },
    status: 400,
  });
  let entry = await call('site/admin/opportunities', {
    method: 'POST',
    body: input,
    status: 201,
  });
  assert.equal((await call('site/opportunities')).length, 1);
  await call(`site/admin/opportunities/${entry.id}`, {
    method: 'PUT',
    body: { ...input, revision: 99 },
    status: 409,
  });
  const expired = await call('site/admin/opportunities', {
    method: 'POST',
    body: { ...input, title: 'Expired QA', deadline: '2000-01-01' },
    status: 201,
  });
  assert.equal((await call('site/opportunities')).length, 2);
  assert.equal((await call('site/opportunities'))[0].id, entry.id);
  assert.equal((await call(`site/opportunities/${expired.id}`)).id, expired.id);
  const enquiry = {
    requestId: randomUUID(),
    kind: 'consultation',
    name: 'Local QA',
    phone: '+989120000000',
    subject: 'QA request',
    message: 'Persistence verification',
    country: 'germany',
    opportunityId: entry.id,
  };
  const receipt = await call('site/enquiries', {
    method: 'POST',
    body: enquiry,
    auth: false,
    status: 201,
  });
  assert.deepEqual(
    await call('site/enquiries', {
      method: 'POST',
      body: enquiry,
      auth: false,
      status: 201,
    }),
    receipt,
  );
  await call('site/enquiries', {
    method: 'POST',
    body: { ...enquiry, message: 'Changed' },
    auth: false,
    status: 409,
  });
  let enquiries = await call('site/admin/enquiries');
  assert.equal(enquiries.length, 1);
  assert.equal(enquiries[0].opportunityTitle, input.title);
  await stop();
  await start();
  assert.equal((await call('site/admin/enquiries'))[0].id, receipt.id);
  assert.equal((await call('site/opportunities')).length, 2);
  entry = await call(`site/admin/opportunities/${entry.id}`, {
    method: 'PUT',
    body: { ...input, active: false, revision: entry.revision },
  });
  assert.equal((await call('site/opportunities')).length, 2);
  assert.equal((await call(`site/opportunities/${entry.id}`)).active, false);
  entry = await call(`site/admin/opportunities/${entry.id}`, {
    method: 'PUT',
    body: { ...input, hidden: true, revision: entry.revision },
  });
  assert.equal((await call('site/opportunities')).length, 1);
  await call(`site/opportunities/${entry.id}`, { status: 404 });
  await call('site/enquiries', {
    method: 'POST',
    body: { ...enquiry, requestId: randomUUID() },
    auth: false,
    status: 400,
  });
  await call(`site/admin/opportunities/${entry.id}?revision=1`, {
    method: 'DELETE',
    status: 409,
  });
  await call(
    `site/admin/opportunities/${entry.id}?revision=${entry.revision}`,
    { method: 'DELETE', status: 204 },
  );
  await call(
    `site/admin/opportunities/${expired.id}?revision=${expired.revision}`,
    { method: 'DELETE', status: 204 },
  );
  assert.equal(
    (await call('site/admin/enquiries'))[0].opportunityTitle,
    input.title,
  );
  const draft = {
    title: 'مقاله آزمایشی',
    slug: 'qa-test',
    description: 'A source summary',
    cover: null,
    category: 'راهنما',
    region: 'europe',
    reviewedAt: '2026-11-24',
    status: 'published',
    blocks: [{ type: 'text', text: 'An article body.' }],
  };
  const post = await call('blog/admin/posts', {
    method: 'POST',
    body: draft,
    status: 201,
  });
  assert.equal((await call('blog/posts/qa-test')).category, 'راهنما');
  await call(`blog/admin/posts/${post.id}?revision=${post.revision}`, {
    method: 'DELETE',
    status: 204,
  });
  seedDemos = true;
  await stop();
  await start();
  const samples = await call('site/admin/opportunities');
  assert.equal(samples.length, 8);
  assert.equal(samples.filter((e) => e.demo).length, 8);
  assert.equal(samples.filter((e) => e.hidden).length, 2);
  const publicSamples = await call('site/opportunities');
  assert.equal(publicSamples.length, 6);
  assert.deepEqual(
    publicSamples.map((e) => e.active),
    [true, true, true, true, false, false],
  );
  assert.ok(publicSamples.every((e) => e.english.title));
  const sample = publicSamples[0];
  const editedSample = await call(`site/admin/opportunities/${sample.id}`, {
    method: 'PUT',
    body: {
      ...sample,
      title: 'Edited sample retained',
      hidden: true,
      revision: sample.revision,
    },
  });
  await stop();
  await start();
  assert.equal((await call('site/admin/opportunities')).length, 8);
  assert.equal(
    (await call(`site/admin/opportunities/${sample.id}`)).title,
    'Edited sample retained',
  );
  await call(`site/opportunities/${sample.id}`, { status: 404 });
  await call(
    `site/admin/opportunities/${sample.id}?revision=${editedSample.revision}`,
    { method: 'DELETE', status: 204 },
  );
  await stop();
  await start();
  assert.equal(
    (await call('site/admin/opportunities')).length,
    7,
    'Deleted demos must not respawn',
  );
  // Replacement must be all-or-nothing. Use this isolated database for destructive checks.
  const imports = 'site/admin/opportunities/import';
  const filename = 'FARAZ_Website_Source_Audit_2026-12-14.csv';
  const source =
    'PositionTitle,InstitutionName,PositionType,Country,RequiredDegree,Amount,Deadline,IsFeatured\r\n"Clinical, QA",QA Lab,بالینی تمام‌وقت,DE,Genetics,5000 EUR,2099-01-01,1';
  await call(imports, {
    method: 'POST',
    auth: false,
    status: 401,
    body: { filename, source },
  });
  await call(imports, {
    method: 'POST',
    status: 400,
    body: { filename, source: source + '\ninvalid' },
  });
  assert.equal((await call('site/admin/opportunities')).length, 7);
  await call(imports, {
    method: 'POST',
    status: 201,
    body: { filename, source },
  });
  const positions = await call('site/opportunities');
  assert.equal(positions.length, 1);
  assert.equal(positions[0].title, 'Clinical, QA');
  assert.equal(positions[0].requirements, 'Genetics');
  assert.equal(positions[0].featured, true);
  await call(imports, {
    method: 'POST',
    status: 400,
    body: { filename, source: source.replace('Genetics', 'bad"quotes') },
  });
  assert.deepEqual(await call('site/opportunities'), positions);

  const editorial = {
    countries: ['canada', 'germany'],
    featured: true,
    author: 'Editorial',
    kind: 'Report',
    seoTitle: '',
    meta: '',
    analysis: '',
    eventDate: null,
    sources: [],
    englishPublished: false,
  };
  const inputPost = {
    ...draft,
    editorial,
    english: {
      title: 'Hidden translation',
      blocks: [{ type: 'text', text: 'private' }],
    },
  };
  const save = (body, status = 201) =>
    call('blog/admin/posts', { method: 'POST', status, body });
  await save(
    {
      ...inputPost,
      blocks: [{ type: 'link', url: 'javascript:foo', text: 'Unsafe' }],
    },
    400,
  );
  await save(
    {
      ...inputPost,
      editorial: {
        ...editorial,
        caseStudy: {
          goal: 'Goal',
          outcome: 'Outcome',
          discipline: 'Test',
          steps: 'QA',
          approved: false,
        },
      },
    },
    400,
  );
  const published = await save(inputPost);
  assert.equal((await call('blog/posts/qa-test')).english, undefined);
  await save({ ...inputPost, slug: 'a-draft', status: 'draft' });
  await save({ ...inputPost, slug: 'archived', status: 'archived' });
  for (const slug of ['a-draft', 'archived'])
    await call('blog/posts/' + slug, { status: 404 });
  for (const [region, country] of [
    ['north-america', 'canada'],
    ['europe', 'germany'],
  ]) {
    const feed = await call(
      'blog/feed?locale=fa&region=' +
        region +
        '&country=' +
        country +
        '&q=body&topic=' +
        encodeURIComponent('راهنما'),
    );
    assert.equal(feed.featured.id, published.id);
    assert.equal(feed.featured.english, undefined);
    assert.deepEqual(feed.items, []);
  }
  for (const scope of [
    'locale=fa&country=singapore',
    'locale=en',
    'locale=fa&q=private',
    'locale=fa&region=asia',
  ]) {
    const feed = await call('blog/feed?' + scope);
    assert.equal(feed.featured, null);
    assert.deepEqual(feed.items, []);
  }
  const schedule = {
    start: new Date(Date.now() - 5000).toISOString(),
    daily: 1,
    source:
      'Slug,Title,Summary,Body,Countries,Topic,Type,Author\nfirst,One,Intro,Full text,CA|DE,Study,News,Test\nsecond,Two,Intro,Full text,CA,Study,News,Test',
  };
  await call('blog/admin/import', {
    method: 'POST',
    status: 401,
    auth: false,
    body: schedule,
  });
  await call('blog/admin/import', {
    method: 'POST',
    status: 201,
    body: schedule,
  });
  await call('blog/posts/second', { status: 404 });
  await call('blog/posts/second/related', { status: 404 });
  assert.deepEqual(
    (await call('blog/posts/qa-test/related')).map((p) => p.slug),
    ['first'],
  );
  assert.equal((await call('blog/posts/first')).title, 'One');
  assert.equal(
    (await call('blog/feed?locale=fa&country=canada')).items.length,
    1,
  );
  await call('blog/admin/import', {
    method: 'POST',
    status: 409,
    body: { ...schedule, source: schedule.source.replace('first,', 'third,') },
  });
  assert.ok(!(await call('blog/admin/posts')).some((p) => p.slug === 'third'));
  console.log(
    'PASS: atomic imports, scheduled publication, cross-region articles, private translations, consent and safe links.',
  );

  console.log(
    'PASS: authentication, validation, active-first ordering, visible inactive and private hidden listings, idempotent demo seeding, revision conflicts, idempotent submissions, restart persistence, title snapshots and blog metadata.',
  );
} finally {
  await stop();
  await rm(directory, { recursive: true, force: true });
}
