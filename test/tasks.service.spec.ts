import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { TasksService } from '../src/tasks/tasks.service';
import { Task, TaskStatus } from '../src/entities';
import { NotFoundException } from '@nestjs/common';

describe('TasksService', () => {
  let service: TasksService;

  const mockTask = {
    id: '1',
    title: 'Test Task',
    description: 'Test Description',
    status: TaskStatus.PENDING,
    userId: 'user1',
    createdAt: new Date(),
    updatedAt: new Date(),
    isOwnedBy: jest.fn().mockReturnValue(true),
    markAsInProgress: jest.fn(),
    markAsCompleted: jest.fn(),
    markAsPending: jest.fn(),
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(),
    count: jest.fn(),
  };

  const mockCacheManager = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockRepository,
        },
        {
          provide: CACHE_MANAGER,
          useValue: mockCacheManager,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should successfully create a task', async () => {
      const createTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
      };
      const userId = 'user1';

      mockRepository.create.mockReturnValue(mockTask);
      mockRepository.save.mockResolvedValue(mockTask);
      mockCacheManager.del.mockResolvedValue(undefined);

      const result = await service.create(createTaskDto, userId);

      expect(result).toBeDefined();
      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createTaskDto,
        userId,
        status: TaskStatus.PENDING,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockTask);
    });
  });

  describe('findOne', () => {
    it('should return a task if found and owned by user', async () => {
      const taskId = '1';
      const userId = 'user1';

      mockRepository.findOne.mockResolvedValue(mockTask);

      const result = await service.findOne(taskId, userId);

      expect(result).toBeDefined();
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: taskId, userId },
        relations: ['user'],
      });
    });

    it('should throw NotFoundException if task not found', async () => {
      const taskId = '1';
      const userId = 'user1';

      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(taskId, userId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should successfully update a task', async () => {
      const taskId = '1';
      const userId = 'user1';
      const updateTaskDto = {
        title: 'Updated Task',
        status: TaskStatus.IN_PROGRESS,
      };

      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.save.mockResolvedValue({
        ...mockTask,
        ...updateTaskDto,
      } as any);
      mockCacheManager.del.mockResolvedValue(undefined);

      const result = await service.update(taskId, updateTaskDto, userId);

      expect(result).toBeDefined();
      expect(mockTask.markAsInProgress).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if task not found', async () => {
      const taskId = '1';
      const userId = 'user1';
      const updateTaskDto = { title: 'Updated Task' };

      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update(taskId, updateTaskDto, userId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should successfully remove a task', async () => {
      const taskId = '1';
      const userId = 'user1';

      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.remove.mockResolvedValue(mockTask);
      mockCacheManager.del.mockResolvedValue(undefined);

      await service.remove(taskId, userId);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockTask);
    });

    it('should throw NotFoundException if task not found', async () => {
      const taskId = '1';
      const userId = 'user1';

      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(taskId, userId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
