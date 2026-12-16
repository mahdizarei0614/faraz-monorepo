import {
  BlogApiError,
  boundedRequestBody,
  RequestBodyTooLargeError,
  submitEnquiry,
} from '@faraz/api-client';
import { enquiryInputSchema } from '@faraz/contracts';
import { publicBlogApi } from '../../../features/blog/blog-api';

const enquiryMaxLength = 24_000;

function enquiryTooLong() {
  return Response.json(
    { message: 'پیام بیش از حد طولانی است.' },
    { status: 413 },
  );
}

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
  let body: unknown;
  try {
    const text = await boundedRequestBody(request, enquiryMaxLength * 4).text();
    if (text.length > enquiryMaxLength) return enquiryTooLong();
    body = JSON.parse(text);
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) return enquiryTooLong();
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
