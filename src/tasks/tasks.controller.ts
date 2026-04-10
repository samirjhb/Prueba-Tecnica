import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseUUIDPipe,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiForbiddenResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { TasksService, PaginatedResult } from './tasks.service';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskResponseDto,
  TaskFilterDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards';
import { CurrentUser } from '../auth/decorators';
import { User } from '../entities';

@ApiTags('Tasks - Gestión de Tareas')
@Controller('tasks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({
    summary: 'Crear nueva tarea',
    description: 'Crea una nueva tarea para el usuario autenticado',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Tarea creada exitosamente',
    type: TaskResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o expirado',
  })
  async create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser() user: User,
  ): Promise<TaskResponseDto> {
    return this.tasksService.create(createTaskDto, user.id);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar tareas del usuario',
    description:
      'Obtiene todas las tareas del usuario con filtros y paginación',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    description: 'Filtrar por estado',
    enum: ['pending', 'in_progress', 'done'],
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Buscar en título o descripción',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Número de página',
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Elementos por página',
    type: Number,
  })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    description: 'Campo para ordenar',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    description: 'Dirección del ordenamiento',
    enum: ['ASC', 'DESC'],
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Lista de tareas con paginación',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/TaskResponseDto' },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        totalPages: { type: 'number' },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o expirado',
  })
  async findAll(
    @Query() filterDto: TaskFilterDto,
    @CurrentUser() user: User,
  ): Promise<PaginatedResult<TaskResponseDto>> {
    return this.tasksService.findAll(user.id, filterDto);
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Obtener estadísticas de tareas',
    description: 'Retorna estadísticas resumidas de las tareas del usuario',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Estadísticas de tareas',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number', description: 'Total de tareas' },
        pending: { type: 'number', description: 'Tareas pendientes' },
        inProgress: { type: 'number', description: 'Tareas en progreso' },
        completed: { type: 'number', description: 'Tareas completadas' },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o expirado',
  })
  async getStats(@CurrentUser() user: User) {
    return this.tasksService.getTaskStats(user.id);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Obtener tarea por ID',
    description: 'Obtiene una tarea específica del usuario autenticado',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tarea encontrada',
    type: TaskResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Tarea no encontrada',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o expirado',
  })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<TaskResponseDto> {
    return this.tasksService.findOne(id, user.id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Actualizar tarea',
    description: 'Actualiza una tarea existente del usuario autenticado',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tarea actualizada exitosamente',
    type: TaskResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Tarea no encontrada',
  })
  @ApiForbiddenResponse({
    description: 'Sin permisos para modificar esta tarea',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o expirado',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() user: User,
  ): Promise<TaskResponseDto> {
    return this.tasksService.update(id, updateTaskDto, user.id);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Eliminar tarea',
    description: 'Elimina una tarea del usuario autenticado',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Tarea eliminada exitosamente',
  })
  @ApiNotFoundResponse({
    description: 'Tarea no encontrada',
  })
  @ApiForbiddenResponse({
    description: 'Sin permisos para eliminar esta tarea',
  })
  @ApiUnauthorizedResponse({
    description: 'Token inválido o expirado',
  })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ): Promise<void> {
    await this.tasksService.remove(id, user.id);
  }
}
