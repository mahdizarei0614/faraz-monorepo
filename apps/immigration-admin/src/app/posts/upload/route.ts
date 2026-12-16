import {
  BlogApiError,
  boundedRequestBody,
  RequestBodyTooLargeError,
  uploadBlogImage,
} from '@faraz/api-client';
import { BLOG_IMAGE_MAX_BYTES, BLOG_IMAGE_TYPES } from '@faraz/contracts';
import type { NextRequest } from 'next/server';
import { adminAuthFailure } from '@/features/auth/admin-auth';
import { adminBlogApi } from '@/features/posts/blog-api';

function uploadResponse(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}

export async function POST(request: NextRequest) {
  const failure = adminAuthFailure(request);
  if (failure) return failure;

  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return uploadResponse({ message: 'Upload images from the editor.' }, 403);
  }
  const limit = BLOG_IMAGE_MAX_BYTES + 65_536;
  try {
    const data = await boundedRequestBody(request, limit).formData();
    const file = data.get('file');
    if (
      !(file instanceof File) ||
      !BLOG_IMAGE_TYPES.some((type) => type === file.type) ||
      !file.size ||
      file.size > BLOG_IMAGE_MAX_BYTES
    ) {
      return uploadResponse(
        { message: 'Choose a JPEG, PNG or WebP image under 5 MB.' },
        400,
      );
    }
    const upload = new FormData();
    upload.set('file', file);
    return uploadResponse(await uploadBlogImage(adminBlogApi(), upload), 201);
  } catch (error) {
    if (error instanceof RequestBodyTooLargeError) {
      return uploadResponse({ message: 'Select an image under 5 MB.' }, 413);
    }
    if (error instanceof BlogApiError)
      return uploadResponse({ message: error.message }, error.status);
    return uploadResponse(
      { message: 'Could not upload this image. Try again.' },
      502,
    );
  }
}
