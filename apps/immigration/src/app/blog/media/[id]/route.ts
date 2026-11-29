import { proxyBlogImage } from '@faraz/api-client';
import { publicBlogApi } from '../../../../features/blog/blog-api';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return proxyBlogImage(publicBlogApi(), (await params).id);
}
