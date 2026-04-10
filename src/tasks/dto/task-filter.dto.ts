import { IsOptional, IsEnum, IsString, IsInt, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { TaskStatus } from '../../entities';

export class TaskFilterDto {
  @ApiPropertyOptional({
    description: 'Filtrar por estado de la tarea',
    enum: TaskStatus,
    example: TaskStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(TaskStatus, {
    message: 'Estado debe ser: pending, in_progress o done',
  })
  status?: TaskStatus;

  @ApiPropertyOptional({
    description: 'Término de búsqueda en título o descripción',
    example: 'informe',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Número de página (comenzando en 1)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Página debe ser un número entero' })
  @Min(1, { message: 'Página debe ser mayor a 0' })
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Cantidad de elementos por página',
    example: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Limit debe ser un número entero' })
  @Min(1, { message: 'Limit debe ser mayor a 0' })
  @Max(100, { message: 'Limit debe ser menor o igual a 100' })
  limit?: number = 10;

  @ApiPropertyOptional({
    description: 'Campo por el que ordenar (createdAt, updatedAt, title)',
    example: 'createdAt',
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({
    description: 'Dirección del ordenamiento (ASC, DESC)',
    example: 'DESC',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value as string)?.toUpperCase())
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
