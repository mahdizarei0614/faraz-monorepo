import 'reflect-metadata';
import { Logger, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { API_PREFIX, API_VERSION } from '@faraz/contracts';
import { AppModule } from './app.module';
import { readApiConfig } from './config/env';

async function bootstrap() {
  const config = readApiConfig();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    abortOnError: false,
  });

  app.disable('x-powered-by');
  app.useBodyParser('json', { limit: '1mb' });
  app.enableShutdownHooks();
  app.setGlobalPrefix(API_PREFIX);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: API_VERSION,
  });

  if (config.docsEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Faraz API')
      .setVersion(API_VERSION)
      .build();
    SwaggerModule.setup(`${API_PREFIX}/docs`, app, () =>
      SwaggerModule.createDocument(app, swaggerConfig),
    );
  }

  await app.listen(config.port, config.host);
  Logger.log(`Listening on ${await app.getUrl()}`, 'Faraz API');
}

bootstrap().catch((error: unknown) => {
  Logger.error(error, undefined, 'Faraz API');
  process.exitCode = 1;
});
