import { z } from 'zod';
import { siteContent } from './catalog';

export const regionSchema = z.enum([
  'europe',
  'north-america',
  'oceania',
  'gulf',
  'asia',
]);
export const siteDateSchema = z.iso.date();
const optionalText = z.string().trim().max(400).default('');
export const opportunityTextFields = [
  'title',
  'organization',
  'discipline',
  'location',
  'positionType',
  'funding',
  'requirements',
  'registration',
  'description',
] as const;
const englishFields = z
  .object({
    title: z.string().trim().max(180),
    organization: z.string().trim().max(200),
    discipline: z.string().trim().max(400),
    location: z.string().trim().max(400),
    positionType: z.string().trim().max(400),
    funding: z.string().trim().max(400),
    requirements: z.string().trim().max(4000),
    registration: z.string().trim().max(400),
    description: z.string().trim().max(12000),
  })
  .partial();
export const opportunityFields = z.object({
  kind: z.enum(['academic', 'work']),
  title: z.string().trim().min(1).max(180),
  organization: z.string().trim().min(1).max(200),
  country: z
    .string()
    .refine(
      (value) => siteContent.countries.some((c) => c.slug === value),
      'Choose a covered country.',
    ),
  discipline: optionalText,
  location: optionalText,
  positionType: optionalText,
  funding: optionalText,
  requirements: z.string().trim().max(4000).default(''),
  registration: optionalText,
  description: z.string().trim().max(12000).default(''),
  deadline: siteDateSchema.nullable().default(null),
  reviewedAt: siteDateSchema.nullable().default(null),
  officialUrl: z
    .url({ protocol: /^https$/ })
    .max(2000)
    .or(z.literal(''))
    .default(''),
  active: z.boolean().default(false),
  hidden: z.boolean().default(false),
  featured: z.boolean().default(false),
  imported: z.boolean().default(false),
  demo: z.boolean().default(false),
  english: englishFields.default({}),
});
export const opportunityInputSchema = opportunityFields.superRefine(
  (value, context) => {
    if (!value.active || value.imported) return;
    if (!value.demo && !value.officialUrl)
      context.addIssue({
        code: 'custom',
        path: ['officialUrl'],
        message: 'Active opportunities need an official HTTPS source.',
      });
    if (!value.demo && !value.reviewedAt)
      context.addIssue({
        code: 'custom',
        path: ['reviewedAt'],
        message: 'Add the last verification date before activation.',
      });
    if (!value.description)
      context.addIssue({
        code: 'custom',
        path: ['description'],
        message: 'Add a description before activation.',
      });
  },
);
export const opportunitySchema = opportunityFields.extend({
  id: z.uuid(),
  revision: z.number().int().positive(),
  updatedAt: z.iso.datetime(),
});
export type OpportunityInput = z.infer<typeof opportunityInputSchema>;
export type Opportunity = z.infer<typeof opportunitySchema>;
export function opportunityIsCurrent(entry: Opportunity, now = new Date()) {
  return (
    !entry.hidden &&
    entry.active &&
    (!entry.deadline || entry.deadline >= now.toISOString().slice(0, 10))
  );
}
export function opportunityIsVisible(entry: Opportunity) {
  return !entry.hidden;
}
export function opportunityText(
  entry: Opportunity,
  field: (typeof opportunityTextFields)[number],
  locale: 'fa' | 'en',
) {
  return locale === 'en' ? entry.english[field] || entry[field] : entry[field];
}
export function sortOpportunities(entries: Opportunity[], now = new Date()) {
  return [...entries].sort(
    (a, b) =>
      Number(opportunityIsCurrent(b, now)) -
        Number(opportunityIsCurrent(a, now)) ||
      Number(a.hidden) - Number(b.hidden) ||
      (b.reviewedAt ?? '').localeCompare(a.reviewedAt ?? '') ||
      b.updatedAt.localeCompare(a.updatedAt) ||
      a.id.localeCompare(b.id),
  );
}
export function opportunityDeadlineNear(entry: Opportunity, now = new Date()) {
  if (!entry.deadline || !opportunityIsCurrent(entry, now)) return false;
  return (
    Date.parse(`${entry.deadline}T23:59:59.999Z`) - now.getTime() <=
    14 * 86400000
  );
}
const catalogValue = (items: readonly { slug: string }[]) =>
  z
    .string()
    .refine(
      (value) => !value || items.some((item) => item.slug === value),
      'Choose an available option.',
    )
    .default('');
export const enquiryInputSchema = z.object({
  requestId: z.uuid(),
  kind: z.enum(['contact', 'consultation']),
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(32)
    .regex(/^[+\d\s()\-۰-۹٠-٩]+$/),
  email: z.email().max(200).or(z.literal('')).default(''),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(6000),
  service: catalogValue(siteContent.services),
  discipline: catalogValue(siteContent.disciplines),
  country: catalogValue(siteContent.countries),
  pathway: catalogValue(siteContent.pathways),
  opportunityId: z.uuid().or(z.literal('')).default(''),
});
export const enquirySchema = enquiryInputSchema.extend({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  opportunityTitle: z.string().default(''),
});
export const enquiryReceiptSchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
});
export type EnquiryInput = z.infer<typeof enquiryInputSchema>;
export type Enquiry = z.infer<typeof enquirySchema>;
