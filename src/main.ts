import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  // Configuración global de validación
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Eliminar propiedades no definidas en DTOs
      forbidNonWhitelisted: true, // Lanzar error si hay propiedades no permitidas
      transform: true, // Transformar automáticamente tipos
      transformOptions: {
        enableImplicitConversion: true, // Conversión automática de tipos
      },
    }),
  );

  // Configuración CORS
  app.enableCors({
    origin:
      process.env.NODE_ENV === 'production'
        ? ['https://mi-frontend.com'] // Configurar dominios permitidos en producción
        : true, // Permitir todos en desarrollo
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  });

  // Configuración de Swagger
  if (configService.get<string>('NODE_ENV') !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Task Management API')
      .setDescription(
        `
        **API REST para Sistema de Gestión de Tareas**
        
        Esta API permite gestionar tareas de usuarios con autenticación JWT.
        
        **Características principales:**
        - ✅ Autenticación y autorización con JWT
        - ✅ CRUD completo de tareas
        - ✅ Filtrado y búsqueda de tareas
        - ✅ Cache con Redis para mejor performance
        - ✅ Paginación en listados
        - ✅ Validación exhaustiva de datos
        - ✅ Arquitectura limpia y escalable
        
        **Flujo de uso:**
        1. Registrarse o iniciar sesión en \`/auth/register\` o \`/auth/login\`
        2. Usar el token JWT en el header Authorization: Bearer <token>
        3. Gestionar tareas a través de los endpoints \`/tasks\`
        
        **Estados de tareas:** pending | in_progress | done
      `,
      )
      .setVersion('1.0')
      .setContact(
        'Desarrollador Backend Senior',
        'https://github.com/tu-repo',
        'contacto@example.com',
      )
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Ingresa tu token JWT',
          in: 'header',
        },
        'JWT',
      )
      .addTag(
        'Auth - Autenticación',
        'Endpoints para registro, login y gestión de sesiones',
      )
      .addTag(
        'Tasks - Gestión de Tareas',
        'CRUD completo de tareas con filtros y paginación',
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document, {
      customSiteTitle: 'Task Management API - Documentación',
      customfavIcon: 'https://nestjs.com/img/logo_text.svg',
      customCss: `
        .topbar-wrapper img { content: url('https://nestjs.com/img/logo_text.svg'); width: 120px; height: auto; }
        .swagger-ui .topbar { background-color: #ea2845; }
      `,
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        showExtensions: true,
        showCommonExtensions: true,
      },
    });

    logger.log(
      `📚 Swagger UI disponible en: http://localhost:${configService.get('port')}/api`,
    );
  }

  const port = configService.get<number>('port') || 3001;
  await app.listen(port);

  logger.log(`🚀 Aplicación iniciada en: http://localhost:${port}`);
  logger.log(`🏗️  Modo: ${configService.get<string>('NODE_ENV')}`);

  if (configService.get<string>('NODE_ENV') !== 'production') {
    logger.log(`📖 Swagger UI: http://localhost:${port}/api`);
  }
}

void bootstrap();
