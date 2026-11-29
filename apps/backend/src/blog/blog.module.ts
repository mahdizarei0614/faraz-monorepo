import { Module } from '@nestjs/common';
import {
  AdminBlogController,
  BlogAdminGuard,
  PublicBlogController,
} from './blog.controller';
import { BlogStore } from './blog.store';

@Module({
  controllers: [PublicBlogController, AdminBlogController],
  providers: [BlogStore, BlogAdminGuard],
  exports: [BlogAdminGuard],
})
export class BlogModule {}
