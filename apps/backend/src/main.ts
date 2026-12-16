import 'reflect-metadata';
import { Logger, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { API_PREFIX, API_VERSION, systemHealthSchema } from '@faraz/contracts';
import { AppModule } from './app.module';
import { readApiConfig } from './config/env';
import { startMemorySamples } from './config/memory-samples';
import { SystemController } from './system/system.controller';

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
    // Keep this import dynamic in the Nest production bundle.
    const { ApiOkResponse, ApiTags, DocumentBuilder, SwaggerModule } =
      await import(/* webpackIgnore: true */ '@nestjs/swagger');
    const controller = SystemController.prototype;
    ApiTags('System')(SystemController);
    ApiOkResponse({
      description: 'The API process is accepting requests.',
      standardSchema: systemHealthSchema,
    })(
      controller,
      'getHealth',
      Object.getOwnPropertyDescriptor(controller, 'getHealth')!,
    );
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
  startMemorySamples();
}

bootstrap().catch((error: unknown) => {
  Logger.error(error, undefined, 'Faraz API');
  process.exitCode = 1;
});
