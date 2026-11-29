import { proxyBlogImage } from '@faraz/api-client';
import { adminBlogApi } from '@/features/posts/blog-api';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { baseUrl } = adminBlogApi();
  return proxyBlogImage({ baseUrl }, (await params).id);
}
