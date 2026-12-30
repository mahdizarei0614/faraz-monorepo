import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';
import { enquiryInputSchema, opportunityInputSchema } from '@faraz/contracts';
import { BlogAdminGuard } from '../blog/blog.controller';
import { editorChangesSchema } from '@faraz/guides';
import { SiteStore } from './site.store';
function validate<T>(schema: z.ZodType<T>, value: unknown) {
  const result = schema.safeParse(value);
  if (!result.success)
    throw new BadRequestException(
      result.error.issues[0]?.message || 'Invalid request.',
    );
  return result.data;
}
@Controller('site')
export class PublicSiteController {
  constructor(@Inject(SiteStore) private readonly store: SiteStore) {}
  @Get('content') content() {
    return this.store.content();
  }
  @Get('opportunities') list() {
    return this.store.opportunities();
  }
  @Get('opportunities/:id') find(@Param('id') id: string) {
    return this.store.opportunity(validate(z.uuid(), id));
  }
  @Post('enquiries') enquiry(@Body() body: unknown) {
    return this.store.saveEnquiry(validate(enquiryInputSchema, body));
  }
}
@Controller('site/admin')
@UseGuards(BlogAdminGuard)
export class AdminSiteController {
  constructor(@Inject(SiteStore) private readonly store: SiteStore) {}
  @Put('content') publish(@Body() body: unknown) {
    return this.store.publish(validate(editorChangesSchema, body));
  }
  @Get('opportunities') list() {
    return this.store.opportunities(true);
  }
  @Get('opportunities/:id') find(@Param('id') id: string) {
    return this.store.opportunity(validate(z.uuid(), id), true);
  }
  @Post('opportunities') create(@Body() body: unknown) {
    const input = validate(opportunityInputSchema, body);
    if (input.imported) throw new BadRequestException('Use CSV import.');
    return this.store.create(input);
  }
  @Post('opportunities/import')
  import(@Body() body: unknown) {
    const { filename, source } = validate(
      z.object({
        filename: z.string().max(128),
        source: z.string().max(800000),
      }),
      body,
    );
    return this.store.replaceOpportunities(filename, source);
  }
  @Put('opportunities/:id') update(
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const { revision } = validate(
      z.object({ revision: z.number().int().positive() }),
      body,
    );
    return this.store.update(
      validate(z.uuid(), id),
      validate(opportunityInputSchema, body),
      revision,
    );
  }
  @Delete('opportunities/:id')
  @HttpCode(204)
  delete(@Param('id') id: string, @Query('revision') revision: string) {
    this.store.delete(
      validate(z.uuid(), id),
      validate(z.coerce.number().int().positive(), revision),
    );
  }
  @Get('enquiries') enquiries() {
    return this.store.enquiries();
  }
}
