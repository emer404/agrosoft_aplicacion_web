import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

// Validación de variables de entorno requeridas
const requiredEnvVars = [
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_NAME',
  'JWT_SECRET',
];
const missingEnvVars = requiredEnvVars.filter(
  (varName) => !process.env[varName],
);

if (missingEnvVars.length > 0) {
  console.error(
    '❌ Error: Faltan las siguientes variables de entorno requeridas:',
  );
  missingEnvVars.forEach((varName) => console.error(`   - ${varName}`));
  console.error(
    'Por favor, configura tu archivo .env con las variables necesarias.',
  );
  process.exit(1);
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Necesario para leer la cookie HttpOnly de sesión en JwtAuthGuard.
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe());
  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, permitir?: boolean) => void,
    ) => {
      const allowedOrigins = [
        'http://localhost:3000',
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
        'http://localhost:36869',
        // URLs extra separadas por coma, por ejemplo la web publicada
        ...(process.env.FRONTEND_URLS ?? '')
          .split(',')
          .map((u) => u.trim())
          .filter(Boolean),
      ];
      // Permitir requests sin origin (postman, curl, etc.)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('No permitido por CORS'));
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
