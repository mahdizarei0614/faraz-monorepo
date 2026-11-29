import { getAdminPosts } from '@faraz/api-client';
import { adminBlogApi } from '@/features/posts/blog-api';

export async function GET() {
  const api = adminBlogApi();

  if (process.env.RAILWAY_ENVIRONMENT && !api.password) {
    return new Response(null, { status: 503 });
  }

  try {
    await getAdminPosts(api);
    return Response.json({ status: 'ok' });
  } catch {
    return new Response(null, { status: 503 });
  }
}
