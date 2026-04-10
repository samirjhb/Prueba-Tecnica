import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';
import { TaskStatus } from '../../entities';

export class TaskResponseDto {
  @ApiProperty({ description: 'ID único de la tarea' })
  @Expose()
  id: string;

  @ApiProperty({ description: 'Título de la tarea' })
  @Expose()
  title: string;

  @ApiPropertyOptional({ description: 'Descripción de la tarea' })
  @Expose()
  description?: string;

  @ApiProperty({
    description: 'Estado actual de la tarea',
    enum: TaskStatus,
  })
  @Expose()
  status: TaskStatus;

  @ApiProperty({ description: 'Fecha de creación' })
  @Expose()
  createdAt: Date;

  @ApiProperty({ description: 'Fecha de última actualización' })
  @Expose()
  updatedAt: Date;

  @ApiProperty({ description: 'ID del usuario propietario' })
  @Expose()
  userId: string;

  @ApiProperty({ description: 'Nombre del usuario propietario' })
  @Expose()
  @Transform(({ obj }) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return
    return obj?.user?.fullName || 'Usuario desconocido';
  })
  ownerName?: string;

  @ApiProperty({ description: 'Indica si la tarea está completada' })
  @Expose()
  @Transform(({ obj }) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return obj?.status === TaskStatus.DONE;
  })
  isCompleted: boolean;

  @ApiProperty({ description: 'Indica si la tarea está en progreso' })
  @Expose()
  @Transform(({ obj }) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return obj?.status === TaskStatus.IN_PROGRESS;
  })
  isInProgress: boolean;

  @ApiProperty({ description: 'Indica si la tarea está pendiente' })
  @Expose()
  @Transform(({ obj }) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return obj?.status === TaskStatus.PENDING;
  })
  isPending: boolean;
}
