import { BlogApiError, submitEnquiry } from '@faraz/api-client';
import { enquiryInputSchema } from '@faraz/contracts';
import { publicBlogApi } from '../../../features/blog/blog-api';
export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  // Next standalone builds its request URL from the internal listening address.
  // The HTTP Host header carries the public origin used by the browser.
  const host = request.headers.get('host') ?? new URL(request.url).host;
  if (origin) {
    let source: URL;
    try {
      source = new URL(origin);
    } catch {
      return Response.json(
        { message: 'درخواست نامعتبر است.' },
        { status: 403 },
      );
    }
    if (!['http:', 'https:'].includes(source.protocol) || source.host !== host)
      return Response.json(
        { message: 'درخواست نامعتبر است.' },
        { status: 403 },
      );
  }
  const text = await request.text();
  if (text.length > 24000)
    return Response.json(
      { message: 'پیام بیش از حد طولانی است.' },
      { status: 413 },
    );
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ message: 'درخواست نامعتبر است.' }, { status: 400 });
  }
  const input = enquiryInputSchema.safeParse(body);
  if (!input.success)
    return Response.json(
      { message: 'اطلاعات فرم را بررسی کنید.' },
      { status: 400 },
    );
  try {
    return Response.json(await submitEnquiry(publicBlogApi(), input.data), {
      status: 201,
    });
  } catch (error) {
    return Response.json(
      {
        message:
          error instanceof BlogApiError && error.status === 400
            ? 'فرصت انتخاب‌شده دیگر فعال نیست. لطفاً فرم مشاوره را دوباره باز کنید.'
            : 'ثبت درخواست انجام نشد. دوباره تلاش کنید.',
      },
      { status: error instanceof BlogApiError ? error.status : 502 },
    );
  }
}
