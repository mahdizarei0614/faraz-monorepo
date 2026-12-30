import { contentValuesSchema, type ContentChange } from '@faraz/contracts';
import { z } from 'zod';
import {
  enquirySchema,
  enquiryReceiptSchema,
  opportunitySchema,
  type EnquiryInput,
  type OpportunityInput,
} from '@faraz/contracts';
import { request, readJson, type BlogApi } from './blog';
export async function getOpportunities(api: BlogApi, admin = false) {
  return readJson(
    await request(api, `site/${admin ? 'admin/' : ''}opportunities`),
    z.array(opportunitySchema),
  );
}
export async function getOpportunity(api: BlogApi, id: string, admin = false) {
  if (!z.uuid().safeParse(id).success) return null;
  const response = await request(
    api,
    `site/${admin ? 'admin/' : ''}opportunities/${encodeURIComponent(id)}`,
  );
  return response.status === 404 ? null : readJson(response, opportunitySchema);
}
export async function saveOpportunity(
  api: BlogApi,
  input: OpportunityInput,
  existing?: { id: string; revision: number },
) {
  return readJson(
    await request(
      api,
      `site/admin/opportunities${existing ? `/${encodeURIComponent(existing.id)}` : ''}`,
      {
        method: existing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          existing ? { ...input, revision: existing.revision } : input,
        ),
      },
    ),
    opportunitySchema,
  );
}
export async function deleteOpportunity(
  api: BlogApi,
  id: string,
  revision: number,
) {
  const response = await request(
    api,
    `site/admin/opportunities/${encodeURIComponent(id)}?revision=${revision}`,
    { method: 'DELETE' },
  );
  if (!response.ok) await readJson(response, z.never());
}
export async function submitEnquiry(api: BlogApi, input: EnquiryInput) {
  return readJson(
    await request(api, 'site/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }),
    enquiryReceiptSchema,
  );
}
export async function getEnquiries(api: BlogApi) {
  return readJson(
    await request(api, 'site/admin/enquiries'),
    z.array(enquirySchema),
  );
}

export async function getWebsiteValues(api: BlogApi) {
  return readJson(await request(api, 'site/content'), contentValuesSchema);
}
export async function publishWebsiteValues(
  api: BlogApi,
  changes: ContentChange[],
) {
  return readJson(
    await request(api, 'site/admin/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    }),
    contentValuesSchema,
  );
}

export async function importOpportunities(
  api: BlogApi,
  filename: string,
  source: string,
) {
  return readJson(
    await request(api, 'site/admin/opportunities/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename, source }),
    }),
    z.object({ count: z.number(), featured: z.number() }),
  );
}
