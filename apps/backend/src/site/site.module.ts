import { Module } from '@nestjs/common';
import { BlogModule } from '../blog/blog.module';
import { PublicSiteController, AdminSiteController } from './site.controller';
import { SiteStore } from './site.store';
@Module({
  imports: [BlogModule],
  controllers: [PublicSiteController, AdminSiteController],
  providers: [SiteStore],
})
export class SiteModule {}
