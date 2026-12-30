import {
  BadRequestException,
  Body,
  CanActivate,
  Controller,
  Delete,
  ExecutionContext,
  Get,
  Header,
  HttpCode,
  Inject,
  Injectable,
  Param,
  Post,
  Put,
  Query,
  StreamableFile,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import {
  feedQuerySchema,
  knowledgeBatchSchema,
  BLOG_ADMIN_ROUTE,
  BLOG_IMAGE_MAX_BYTES,
  BLOG_ROUTE,
  blogImageIdSchema,
  blogPostInputSchema,
  blogRevisionSchema,
  blogSlugSchema,
} from '@faraz/contracts';
import { BlogStore } from './blog.store';

function validate<T>(schema: z.ZodType<T>, value: unknown) {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const problem = result.error.issues[0];
  throw new BadRequestException(problem?.message ?? 'Invalid blog request.');
}

@Injectable()
export class BlogAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const password = process.env.BLOG_ADMIN_PASSWORD;
    if (!password) {
      if (process.env.RAILWAY_ENVIRONMENT)
        throw new UnauthorizedException('Admin credentials are unavailable.');
      return true;
    }

    const header = context
      .switchToHttp()
      .getRequest<{ headers: { authorization?: string } }>()
      .headers.authorization;
    const hash = (value: string) => createHash('sha256').update(value).digest();
    if (header && timingSafeEqual(hash(header), hash(`Bearer ${password}`)))
      return true;
    throw new UnauthorizedException('Blog editor credentials are required.');
  }
}

@Controller(BLOG_ROUTE)
export class PublicBlogController {
  constructor(@Inject(BlogStore) private readonly store: BlogStore) {}

  @Get('posts')
  list(@Query('limit') limit?: string) {
    return this.store.listPublished(
      limit === undefined
        ? -1
        : validate(z.coerce.number().int().min(1).max(100), limit),
    );
  }

  @Get('feed')
  feed(@Query() query: unknown) {
    return this.store.feed(validate(feedQuerySchema, query));
  }
  @Get('cases')
  cases() {
    return this.store.listPublished(-1, true);
  }
  @Get('posts/:slug/related')
  related(@Param('slug') slug: string) {
    return this.store.related(validate(blogSlugSchema, slug));
  }

  @Get('posts/:slug')
  post(@Param('slug') slug: string) {
    return this.store.findPublished(validate(blogSlugSchema, slug));
  }

  @Get('media/:id')
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  @Header('X-Content-Type-Options', 'nosniff')
  image(@Param('id') id: string) {
    const image = this.store.image(validate(blogImageIdSchema, id));
    return new StreamableFile(image.bytes, {
      type: image.mime,
      length: image.bytes.length,
    });
  }
}

@Controller(BLOG_ADMIN_ROUTE)
@UseGuards(BlogAdminGuard)
export class AdminBlogController {
  constructor(@Inject(BlogStore) private readonly store: BlogStore) {}

  @Get('posts')
  list() {
    return this.store.listAll();
  }

  @Get('posts/:id')
  post(@Param('id') id: string) {
    return this.store.find(validate(z.uuid(), id));
  }

  @Post('import')
  batch(@Body() body: unknown) {
    return this.store.importKnowledge(validate(knowledgeBatchSchema, body));
  }
  @Post('posts')
  create(@Body() body: unknown) {
    return this.store.create(validate(blogPostInputSchema, body));
  }

  @Put('posts/:id')
  update(@Param('id') id: string, @Body() body: unknown) {
    const { revision } = validate(
      z.object({ revision: blogRevisionSchema }),
      body,
    );
    return this.store.update(
      validate(z.uuid(), id),
      validate(blogPostInputSchema, body),
      revision,
    );
  }

  @Delete('posts/:id')
  @HttpCode(204)
  delete(@Param('id') id: string, @Query('revision') revision: string) {
    this.store.delete(
      validate(z.uuid(), id),
      validate(z.coerce.number().int().positive(), revision),
    );
  }

  @Post('images')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: BLOG_IMAGE_MAX_BYTES, files: 1 },
    }),
  )
  upload(@UploadedFile() file?: { buffer: Buffer }) {
    if (!file?.buffer?.length)
      throw new BadRequestException('Select an image to upload.');
    const bytes = file.buffer;
    if (
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    ) {
      return this.store.saveImage('image/png', bytes);
    }
    if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) {
      return this.store.saveImage('image/jpeg', bytes);
    }
    if (
      bytes.toString('ascii', 0, 4) === 'RIFF' &&
      bytes.toString('ascii', 8, 12) === 'WEBP'
    ) {
      return this.store.saveImage('image/webp', bytes);
    }
    throw new BadRequestException('Use a JPEG, PNG, or WebP image.');
  }
}
