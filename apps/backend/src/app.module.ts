import { Module } from '@nestjs/common';
import { BlogModule } from './blog/blog.module';
import { SiteModule } from './site/site.module';
import { SystemModule } from './system/system.module';

@Module({ imports: [SystemModule, BlogModule, SiteModule] })
export class AppModule {}
