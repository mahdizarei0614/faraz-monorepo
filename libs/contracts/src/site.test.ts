import { expect, it } from 'vitest';
import {
  opportunityInputSchema,
  opportunityIsCurrent,
  opportunityIsVisible,
  opportunitySchema,
  opportunityText,
  sortOpportunities,
  opportunityDeadlineNear,
  enquiryInputSchema,
  siteContent as c,
} from './index';
it('requires verified source data before activating an opportunity', () => {
  const base = {
    kind: 'academic',
    title: 'Research position',
    organization: 'Research centre',
    country: 'germany',
  };
  expect(opportunityInputSchema.safeParse(base).success).toBe(true);
  expect(
    opportunityInputSchema.safeParse({ ...base, active: true }).success,
  ).toBe(false);
  expect(
    opportunityInputSchema.safeParse({
      ...base,
      active: true,
      description: 'A verified role',
      officialUrl: 'javascript:alert(1)',
      reviewedAt: '2026-11-24',
    }).success,
  ).toBe(false);
  expect(
    opportunityInputSchema.safeParse({
      ...base,
      active: true,
      description: 'A verified role',
      officialUrl: 'https://example.org/role',
      reviewedAt: '2026-11-24',
    }).success,
  ).toBe(true);
});
it('keeps deadline day inclusive and closes expired or disabled positions', () => {
  const entry = {
    ...opportunityInputSchema.parse({
      kind: 'work',
      title: 'A role',
      organization: 'A lab',
      country: 'portugal',
      active: true,
      description: 'Role',
      officialUrl: 'https://example.org',
      reviewedAt: '2026-11-24',
      deadline: '2026-11-24',
    }),
    id: 'cfc9b020-8c4a-4e03-8fc2-6612c4f39e69',
    revision: 1,
    updatedAt: '2026-11-24T10:00:00.000Z',
  };
  expect(opportunityIsCurrent(entry, new Date('2026-11-24T23:59:59Z'))).toBe(
    true,
  );
  expect(opportunityDeadlineNear(entry, new Date('2026-11-24T10:00:00Z'))).toBe(
    true,
  );
  expect(opportunityIsCurrent(entry, new Date('2026-11-25T00:00:00Z'))).toBe(
    false,
  );
  expect(
    opportunityIsCurrent(
      { ...entry, active: false },
      new Date('2026-11-24T10:00:00Z'),
    ),
  ).toBe(false);
  expect(
    opportunityDeadlineNear(
      { ...entry, deadline: '2027-01-01' },
      new Date('2026-11-24T10:00:00Z'),
    ),
  ).toBe(false);
});
it('rejects enquiry context outside the supplied catalog', () => {
  const base = {
    requestId: 'cfc9b020-8c4a-4e03-8fc2-6612c4f39e69',
    kind: 'consultation',
    name: 'Sample person',
    phone: '+989120000000',
    subject: 'Consultation',
    message: 'A request',
  };
  expect(
    enquiryInputSchema.safeParse({ ...base, discipline: 'invented-field' })
      .success,
  ).toBe(false);
  expect(
    enquiryInputSchema.safeParse({
      ...base,
      discipline: 'medical-genetics',
      country: 'germany',
    }).success,
  ).toBe(true);
});
it('accounts for every supplied destination in exactly one knowledge region', () => {
  expect(c.services).toHaveLength(9);
  expect(c.disciplines).toHaveLength(23);
  expect(c.countries).toHaveLength(27);
  for (const region of c.regions)
    expect(
      c.countries.filter((country) => country.region === region.id),
    ).toHaveLength(region.count);
  expect(new Set(c.countries.map((country) => country.slug)).size).toBe(27);
  expect(
    c.countries.find((country) => country.code === 'GB')?.aliases,
  ).toContain('انگلستان');
});

it('distinguishes hidden listings from visible closed applications and sorts active entries first', () => {
  const make = (id: string, input: object) =>
    opportunitySchema.parse({
      id,
      revision: 1,
      updatedAt: '2026-11-26T10:00:00.000Z',
      kind: 'academic',
      title: 'عنوان فارسی',
      organization: 'مرکز پژوهشی',
      country: 'germany',
      ...input,
    });
  const active = make('cfc9b020-8c4a-4e03-8fc2-6612c4f39e69', { active: true });
  const inactive = make('cfc9b020-8c4a-4e03-8fc2-6612c4f39e70', {
    active: false,
  });
  const hidden = make('cfc9b020-8c4a-4e03-8fc2-6612c4f39e71', {
    active: true,
    hidden: true,
  });
  expect(opportunityIsVisible(inactive)).toBe(true);
  expect(opportunityIsVisible(hidden)).toBe(false);
  expect(opportunityIsCurrent(hidden)).toBe(false);
  expect(
    sortOpportunities([hidden, inactive, active]).map((e) => e.id),
  ).toEqual([active.id, inactive.id, hidden.id]);
  expect(active.hidden).toBe(false);
  expect(active.demo).toBe(false);
  expect(active.english).toEqual({});
  expect(
    opportunityText(
      { ...active, english: { title: 'English title' } },
      'title',
      'en',
    ),
  ).toBe('English title');
  expect(
    opportunityText(
      { ...active, english: { title: 'English title' } },
      'title',
      'fa',
    ),
  ).toBe('عنوان فارسی');
});
it('permits clearly identified active demos without inventing source verification', () => {
  const input = {
    kind: 'academic',
    title: 'Demo',
    organization: 'Demo centre',
    country: 'germany',
    active: true,
    description: 'Demonstration only',
  };
  expect(opportunityInputSchema.safeParse(input).success).toBe(false);
  expect(
    opportunityInputSchema.safeParse({ ...input, demo: true }).success,
  ).toBe(true);
});
