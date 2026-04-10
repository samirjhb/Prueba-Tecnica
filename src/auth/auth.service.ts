import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { User } from '../entities';
import { RegisterDto, LoginDto, AuthResponseDto, UserResponseDto } from './dto';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, password, firstName, lastName } = registerDto;

    // Verificar si el usuario ya existe
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException(
        'Ya existe un usuario registrado con este email',
      );
    }

    try {
      // Crear nuevo usuario
      const user = await this.usersService.create({
        email: email.toLowerCase().trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });

      // Generar token JWT
      const token = this.generateJwtToken(user);
      const userResponse = plainToInstance(UserResponseDto, user, {
        excludeExtraneousValues: true,
      });

      return {
        access_token: token.access_token,
        token_type: token.token_type,
        expires_in: token.expires_in,
        user: userResponse,
      };
    } catch {
      throw new BadRequestException(
        'Error al crear el usuario. Verifica los datos ingresados.',
      );
    }
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    // Validar credenciales
    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException(
        'Credenciales inválidas. Verifica tu email y contraseña.',
      );
    }

    // Generar token JWT
    const token = this.generateJwtToken(user);
    const userResponse = plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });

    return {
      access_token: token.access_token,
      token_type: token.token_type,
      expires_in: token.expires_in,
      user: userResponse,
    };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    try {
      const user = await this.usersService.findByEmail(email.toLowerCase());
      if (!user) {
        return null;
      }

      if (!user.isActive) {
        throw new UnauthorizedException('Usuario inactivo');
      }

      const isPasswordValid = await user.validatePassword(password);
      if (!isPasswordValid) {
        return null;
      }

      return user;
    } catch {
      return null;
    }
  }

  private generateJwtToken(user: User): {
    access_token: string;
    token_type: string;
    expires_in: number;
  } {
    const payload = {
      sub: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    const expiresIn = this.configService.get<string>('jwt.expiresIn') || '24h';
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      token_type: 'Bearer',
      expires_in: this.getExpirationTimeInSeconds(expiresIn),
    };
  }

  private getExpirationTimeInSeconds(expiresIn: string): number {
    // Parsear tiempo de expiración (ej: "24h" -> 86400 segundos)
    const timeUnit = expiresIn.slice(-1);
    const timeValue = parseInt(expiresIn.slice(0, -1));

    switch (timeUnit) {
      case 'h':
        return timeValue * 3600;
      case 'm':
        return timeValue * 60;
      case 's':
        return timeValue;
      case 'd':
        return timeValue * 86400;
      default:
        return 86400; // Default: 24 horas
    }
  }

  async getCurrentUser(userId: string): Promise<UserResponseDto> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    return plainToInstance(UserResponseDto, user, {
      excludeExtraneousValues: true,
    });
  }
}
