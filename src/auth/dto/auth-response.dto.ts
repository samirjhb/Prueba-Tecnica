/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Transform } from 'class-transformer';

export class UserResponseDto {
  @ApiProperty({ description: 'ID único del usuario' })
  @Expose()
  id: string;

  @ApiProperty({ description: 'Email del usuario' })
  @Expose()
  email: string;

  @ApiProperty({ description: 'Nombre del usuario' })
  @Expose()
  firstName: string;

  @ApiProperty({ description: 'Apellido del usuario' })
  @Expose()
  lastName: string;

  @ApiProperty({ description: 'Estado de activación del usuario' })
  @Expose()
  isActive: boolean;

  @ApiProperty({ description: 'Fecha de creación' })
  @Expose()
  createdAt: Date;

  @ApiProperty({ description: 'Fecha de actualización' })
  @Expose()
  updatedAt: Date;

  @ApiProperty({ description: 'Nombre completo del usuario' })
  @Expose()
  @Transform(({ obj }) => `${obj.firstName} ${obj.lastName}`)
  fullName: string;

  @Exclude()
  password: string;
}

export class AuthResponseDto {
  @ApiProperty({ description: 'Token de acceso JWT' })
  access_token: string;

  @ApiProperty({ description: 'Tipo de token' })
  token_type: string = 'Bearer';

  @ApiProperty({ description: 'Tiempo de expiración en segundos' })
  expires_in: number;

  @ApiProperty({
    description: 'Información del usuario',
    type: UserResponseDto,
  })
  user: UserResponseDto;
}
