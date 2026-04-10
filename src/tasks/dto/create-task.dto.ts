import {
  IsNotEmpty,
  IsString,
  IsOptional,
  MaxLength,
  MinLength,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatus } from '../../entities';

export class CreateTaskDto {
  @ApiProperty({
    description: 'Título de la tarea',
    example: 'Completar informe mensual',
    minLength: 3,
    maxLength: 200,
  })
  @IsString({ message: 'Título debe ser un texto' })
  @IsNotEmpty({ message: 'Título es requerido' })
  @MinLength(3, { message: 'Título debe tener al menos 3 caracteres' })
  @MaxLength(200, { message: 'Título debe tener máximo 200 caracteres' })
  title: string;

  @ApiPropertyOptional({
    description: 'Descripción detallada de la tarea',
    example:
      'Generar el reporte financiero correspondiente al mes de marzo con todos los detalles requeridos.',
  })
  @IsOptional()
  @IsString({ message: 'Descripción debe ser un texto' })
  @MaxLength(1000, {
    message: 'Descripción debe tener máximo 1000 caracteres',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'Estado inicial de la tarea',
    enum: TaskStatus,
    default: TaskStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(TaskStatus, {
    message: 'Estado debe ser: pending, in_progress o done',
  })
  status?: TaskStatus;
}
