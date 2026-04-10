import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';
import { Public } from './auth/decorators';

@ApiTags('Health - Estado del servicio')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Verificar estado de la API' })
  @ApiResponse({
    status: 200,
    description: 'API funcionando correctamente',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        timestamp: { type: 'string' },
        version: { type: 'string' },
        environment: { type: 'string' },
      },
    },
  })
  getHealth(): {
    message: string;
    timestamp: string;
    version: string;
    environment: string;
  } {
    return this.appService.getHealthStatus();
  }

  @Public()
  @Get('health')
  @ApiOperation({ summary: 'Health check para Docker' })
  @ApiResponse({
    status: 200,
    description: 'Servicio saludable',
  })
  healthCheck(): { status: string; timestamp: string } {
    return this.appService.getSimpleHealth();
  }
}
