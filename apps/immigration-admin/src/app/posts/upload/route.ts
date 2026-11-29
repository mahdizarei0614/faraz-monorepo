import { BlogApiError, uploadBlogImage } from '@faraz/api-client';
import { BLOG_IMAGE_MAX_BYTES, BLOG_IMAGE_TYPES } from '@faraz/contracts';
import { adminBlogApi } from '@/features/posts/blog-api';

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return Response.json(
      { message: 'Upload images from the editor.' },
      { status: 403 },
    );
  }
  const limit = BLOG_IMAGE_MAX_BYTES + 65_536;
  if (Number(request.headers.get('content-length')) > limit) {
    return Response.json(
      { message: 'Select an image under 5 MB.' },
      { status: 413 },
    );
  }

  try {
    const data = await request.formData();
    const file = data.get('file');
    if (
      !(file instanceof File) ||
      !BLOG_IMAGE_TYPES.some((type) => type === file.type) ||
      !file.size ||
      file.size > BLOG_IMAGE_MAX_BYTES
    ) {
      return Response.json(
        { message: 'Choose a JPEG, PNG or WebP image under 5 MB.' },
        { status: 400 },
      );
    }
    const upload = new FormData();
    upload.set('file', file);
    return Response.json(await uploadBlogImage(adminBlogApi(), upload), {
      status: 201,
    });
  } catch (error) {
    if (error instanceof BlogApiError)
      return Response.json(
        { message: error.message },
        { status: error.status },
      );
    return Response.json(
      { message: 'Could not upload this image. Try again.' },
      { status: 502 },
    );
  }
}
