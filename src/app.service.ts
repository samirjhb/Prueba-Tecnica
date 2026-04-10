import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private configService: ConfigService) {}

  getHealthStatus(): {
    message: string;
    timestamp: string;
    version: string;
    environment: string;
  } {
    return {
      message: '🚀 Task Management API - Funcionando correctamente',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: this.configService.get<string>('NODE_ENV') || 'development',
    };
  }

  getSimpleHealth(): { status: string; timestamp: string } {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    };
  }
}
