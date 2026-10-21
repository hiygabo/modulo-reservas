import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('API de reservas de canchas deportivas')
    .setDescription(
      'Modulo de reservas, pagos, comprobantes y verificacion de pagos',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const documento = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, documento, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const puerto = Number(process.env.PORT || 3000);

  app.enableShutdownHooks();
  await app.listen(puerto);

  Logger.log(`API disponible en http://localhost:${puerto}/api/v1`);
  Logger.log(`Documentacion disponible en http://localhost:${puerto}/api/docs`);
}

void bootstrap();
