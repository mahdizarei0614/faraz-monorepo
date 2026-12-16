import { beforeEach, expect, it, vi } from 'vitest';
import { submitEnquiry } from '@faraz/api-client';
import { POST } from './route';
vi.mock('@faraz/api-client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@faraz/api-client')>()),
  submitEnquiry: vi.fn(),
}));
const payload = {
  requestId: '8b17c985-f09a-4cf6-8933-6e5bdd01a2ee',
  kind: 'contact',
  name: 'Local QA',
  phone: '+98000000000',
  subject: 'A request',
  message: 'A local request.',
};
function request(origin = 'http://localhost:3000', body: unknown = payload) {
  return new Request('http://0.0.0.0:3000/api/enquiries', {
    method: 'POST',
    headers: {
      Host: 'localhost:3000',
      Origin: origin,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}
beforeEach(() => {
  vi.mocked(submitEnquiry).mockReset();
});
it('accepts the browser origin behind a standalone internal hostname and returns a persisted receipt', async () => {
  const receipt = {
    id: '1be25292-259a-4481-bc48-faf8005147b2',
    createdAt: '2026-11-24T12:00:00.000Z',
  };
  vi.mocked(submitEnquiry).mockResolvedValue(receipt);
  const response = await POST(request());
  expect(response.status).toBe(201);
  expect(await response.json()).toEqual(receipt);
  expect(submitEnquiry).toHaveBeenCalledOnce();
});
it('rejects cross-origin, invalid-origin and invalid-field requests without saving', async () => {
  expect((await POST(request('https://unrelated.example'))).status).toBe(403);
  expect((await POST(request('null'))).status).toBe(403);
  expect((await POST(request('http://localhost:3000', {}))).status).toBe(400);
  expect(submitEnquiry).not.toHaveBeenCalled();
});
it('enforces the enquiry limit for both decoded text and larger requests', async () => {
  expect(
    (await POST(request(undefined, { message: 'م'.repeat(24_001) }))).status,
  ).toBe(413);
  expect(
    (await POST(request(undefined, { message: 'م'.repeat(50_000) }))).status,
  ).toBe(413);
  expect(submitEnquiry).not.toHaveBeenCalled();
});
it('does not report success when backend persistence fails', async () => {
  vi.mocked(submitEnquiry).mockRejectedValue(new Error('Offline'));
  const response = await POST(request());
  expect(response.status).toBe(502);
  expect(await response.json()).not.toHaveProperty('id');
});
