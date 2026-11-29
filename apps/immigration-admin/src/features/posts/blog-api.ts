export function adminBlogApi() {
  return {
    baseUrl: process.env.API_BASE_URL ?? 'http://127.0.0.1:3333',
    password: process.env.BLOG_ADMIN_PASSWORD,
  };
}
