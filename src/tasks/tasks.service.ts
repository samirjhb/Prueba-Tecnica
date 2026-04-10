import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import type { Cache } from 'cache-manager';
import { Task, TaskStatus } from '../entities';
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskResponseDto,
  TaskFilterDto,
} from './dto';
import { plainToInstance } from 'class-transformer';

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepository: Repository<Task>,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  ) {}

  async create(
    createTaskDto: CreateTaskDto,
    userId: string,
  ): Promise<TaskResponseDto> {
    try {
      const task = this.taskRepository.create({
        ...createTaskDto,
        userId,
        status: createTaskDto.status || TaskStatus.PENDING,
      });

      const savedTask = await this.taskRepository.save(task);

      // Invalidar cache del usuario
      await this.invalidateUserTasksCache(userId);

      return plainToInstance(TaskResponseDto, savedTask, {
        excludeExtraneousValues: true,
      });
    } catch {
      throw new BadRequestException('Error al crear la tarea');
    }
  }

  async findAll(
    userId: string,
    filterDto: TaskFilterDto,
  ): Promise<PaginatedResult<TaskResponseDto>> {
    const { status, search, page, limit, sortBy, sortOrder } = filterDto;

    // Generar clave de cache
    const cacheKey = this.generateCacheKey(userId, filterDto);

    // Intentar obtener desde cache
    const cachedResult =
      await this.cacheManager.get<PaginatedResult<TaskResponseDto>>(cacheKey);

    if (cachedResult) {
      return cachedResult;
    }

    // Construir query
    const queryBuilder = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.user', 'user')
      .where('task.userId = :userId', { userId });

    // Aplicar filtros
    if (status) {
      queryBuilder.andWhere('task.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Aplicar ordenamiento
    const validSortFields = ['createdAt', 'updatedAt', 'title', 'status'];
    const sortField = validSortFields.includes(sortBy || '')
      ? sortBy
      : 'createdAt';
    queryBuilder.orderBy(`task.${sortField}`, sortOrder);

    // Aplicar paginación
    const currentPage = page || 1;
    const pageLimit = limit || 10;
    const skip = (currentPage - 1) * pageLimit;
    queryBuilder.skip(skip).take(pageLimit);

    // Ejecutar query
    const [tasks, total] = await queryBuilder.getManyAndCount();

    const taskResponses = tasks.map((task) =>
      plainToInstance(TaskResponseDto, task, {
        excludeExtraneousValues: true,
      }),
    );

    const result: PaginatedResult<TaskResponseDto> = {
      data: taskResponses,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
    };

    // Guardar en cache por 5 minutos
    await this.cacheManager.set(cacheKey, result, 300);

    return result;
  }

  async findOne(id: string, userId: string): Promise<TaskResponseDto> {
    const task = await this.taskRepository.findOne({
      where: { id, userId },
      relations: ['user'],
    });

    if (!task) {
      throw new NotFoundException(`Tarea con ID ${id} no encontrada`);
    }

    return plainToInstance(TaskResponseDto, task, {
      excludeExtraneousValues: true,
    });
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    userId: string,
  ): Promise<TaskResponseDto> {
    const task = await this.taskRepository.findOne({
      where: { id, userId },
    });

    if (!task) {
      throw new NotFoundException(`Tarea con ID ${id} no encontrada`);
    }

    // Verificar ownership
    if (!task.isOwnedBy(userId)) {
      throw new ForbiddenException(
        'No tienes permisos para modificar esta tarea',
      );
    }

    try {
      // Aplicar métodos de dominio según el cambio de estado
      if (updateTaskDto.status && updateTaskDto.status !== task.status) {
        switch (updateTaskDto.status) {
          case TaskStatus.IN_PROGRESS:
            task.markAsInProgress();
            break;
          case TaskStatus.DONE:
            task.markAsCompleted();
            break;
          case TaskStatus.PENDING:
            task.markAsPending();
            break;
        }
      }

      // Aplicar otros cambios
      Object.assign(task, updateTaskDto);

      const updatedTask = await this.taskRepository.save(task);

      // Invalidar cache del usuario
      await this.invalidateUserTasksCache(userId);

      return plainToInstance(TaskResponseDto, updatedTask, {
        excludeExtraneousValues: true,
      });
    } catch {
      throw new BadRequestException('Error al actualizar la tarea');
    }
  }

  async remove(id: string, userId: string): Promise<void> {
    const task = await this.taskRepository.findOne({
      where: { id, userId },
    });

    if (!task) {
      throw new NotFoundException(`Tarea con ID ${id} no encontrada`);
    }

    // Verificar ownership
    if (!task.isOwnedBy(userId)) {
      throw new ForbiddenException(
        'No tienes permisos para eliminar esta tarea',
      );
    }

    try {
      await this.taskRepository.remove(task);

      // Invalidar cache del usuario
      await this.invalidateUserTasksCache(userId);
    } catch {
      throw new BadRequestException('Error al eliminar la tarea');
    }
  }

  async getTaskStats(userId: string): Promise<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
  }> {
    const cacheKey = `user:${userId}:task-stats`;

    // Intentar obtener desde cache
    const cachedStats = await this.cacheManager.get<{
      total: number;
      pending: number;
      inProgress: number;
      completed: number;
    }>(cacheKey);
    if (cachedStats) {
      return cachedStats;
    }

    // Calcular estadísticas
    const [pending, inProgress, completed, total] = await Promise.all([
      this.taskRepository.count({
        where: { userId, status: TaskStatus.PENDING },
      }),
      this.taskRepository.count({
        where: { userId, status: TaskStatus.IN_PROGRESS },
      }),
      this.taskRepository.count({
        where: { userId, status: TaskStatus.DONE },
      }),
      this.taskRepository.count({ where: { userId } }),
    ]);

    const stats = {
      total,
      pending,
      inProgress,
      completed,
    };

    // Guardar en cache por 2 minutos
    await this.cacheManager.set(cacheKey, stats, 120);

    return stats;
  }

  private generateCacheKey(userId: string, filterDto: TaskFilterDto): string {
    const { status, search, page, limit, sortBy, sortOrder } = filterDto;
    return `user:${userId}:tasks:${status || 'all'}:${search || ''}:${page}:${limit}:${sortBy}:${sortOrder}`;
  }

  private async invalidateUserTasksCache(userId: string): Promise<void> {
    // Invalidar cache de tareas y estadísticas del usuario
    const keys = [`user:${userId}:task-stats`];

    await Promise.all(
      keys.map(async (key) => {
        try {
          await this.cacheManager.del(key);
        } catch (error) {
          // Log error pero no fallar por problemas de cache
          console.warn(`Error al invalidar cache ${key}:`, error);
        }
      }),
    );
  }
}
