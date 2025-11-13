import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { CustomExceptionFilter } from './common/filters/custom-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,           // শুধু DTO তে থাকা ফিল্ড গ্রহণ করবে
      forbidNonWhitelisted: true, // অতিরিক্ত ফিল্ড দিলে এরর
      transform: true,           // string → number ইত্যাদি অটো কনভার্ট
      transformOptions: {
        enableImplicitConversion: true,
      }
    }),
  );

  app.useGlobalInterceptors(new ResponseInterceptor);
  app.useGlobalFilters(new CustomExceptionFilter);
  
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
