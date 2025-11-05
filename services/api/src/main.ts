import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import * as compression from 'compression';
import * as cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);
  const port = configService.get('PORT') || 4000;
  const env = configService.get('NODE_ENV') || 'development';

  // Security
  app.use(helmet());
  app.enableCors({
    origin: configService.get('CORS_ORIGIN') || 'http://localhost:3000',
    credentials: true,
  });

  // Compression
  app.use(compression());

  // Cookie parser
  app.use(cookieParser());

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger API Documentation
  if (env === 'development') {
    const config = new DocumentBuilder()
      .setTitle('FoodieGo API')
      .setDescription('The FoodieGo API - AI-Powered Restaurant Management Platform')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Authentication endpoints')
      .addTag('users', 'User management')
      .addTag('restaurants', 'Restaurant management')
      .addTag('reservations', 'Reservation system')
      .addTag('orders', 'Order management')
      .addTag('payments', 'Payment processing')
      .addTag('menus', 'Menu management')
      .addTag('ai', 'AI-powered features')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(port);
  
  console.log(`
    🚀 FoodieGo API is running!
    🔗 URL: http://localhost:${port}
    📚 API Docs: http://localhost:${port}/api/docs
    🌍 Environment: ${env}
  `);
}

bootstrap();

