import { PartialType } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  IsEnum,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatus } from '../../entities';
import { CreateTaskDto } from './create-task.dto';

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @ApiPropertyOptional({
    description: 'Título de la tarea',
    example: 'Completar informe mensual actualizado',
    minLength: 3,
    maxLength: 200,
  })
  @IsOptional()
  @IsString({ message: 'Título debe ser un texto' })
  @MinLength(3, { message: 'Título debe tener al menos 3 caracteres' })
  @MaxLength(200, { message: 'Título debe tener máximo 200 caracteres' })
  title?: string;

  @ApiPropertyOptional({
    description: 'Descripción detallada de la tarea',
    example: 'Descripción actualizada de la tarea...',
  })
  @IsOptional()
  @IsString({ message: 'Descripción debe ser un texto' })
  @MaxLength(1000, {
    message: 'Descripción debe tener máximo 1000 caracteres',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'Estado de la tarea',
    enum: TaskStatus,
    example: TaskStatus.IN_PROGRESS,
  })
  @IsOptional()
  @IsEnum(TaskStatus, {
    message: 'Estado debe ser: pending, in_progress o done',
  })
  status?: TaskStatus;
}
