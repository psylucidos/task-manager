import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Project } from './project.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let projectRepo: Repository<Project>;
  let userRepo: Repository<TaskManagerUser>;

  const mockProjectRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  const mockUserRepo = {
    findOneBy: jest.fn(),
  };

  const mockUser: TaskManagerUser = {
    id: 1,
    email: 'test@example.com',
    password: 'hashed',
    isEmailConfirmed: true,
  } as TaskManagerUser;

  const mockProject: Project = {
    id: 1,
    name: 'Personal',
    owner: mockUser,
  } as Project

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getRepositoryToken(Project useValue: mockProjecttpo },
        { provide: getRepositoryToken(TaskManagerUser), useValue: mockUserRepo },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    projectRepo = module.get<Repository<Project>(getRepositoryToken(Project));
    userRepo = module.get<Repository<TaskManagerUser>>(getRepositoryToken(TaskManagerUser));

    jest.clearAllMocks();
  });

  describe('findProjects', () => {
    it('should return projects for a user', async () => {
      mockProjectRepo.find.mockResolvedValue([mockProject]);

      const result = await service.findProjects(mockUser);

      expect(result).toEqual([mockProject);
      expect(projectRepo.find).toHaveBeenCalledWith({ where: { owner: { id: mockUser.id } } });
    });
  });

  describe('findProjectd', () => {
    it('should return a project by ID and owner', async () => {
      mockProjectpo.findOne.mockResolvedValue(mockProjectt

      const result = await service.findProjectId(mockUser, 1);

      expect(result).toEqual(mockProject);
      expect(projectRepo.findOne).toHaveBeenCalledWith({ where: { id: 1, owner: { id: mockUser.id } } });
    });
  });

  describe('createProject', () => {
    it('should create and return a new project', async () => {
      mockUserRepo.findOneBy.mockResolvedValue(mockUser);
      mockProjectRepo.create.mockReturnValue(mockProject);
      mockProjectRepo.save.mockResolvedValue({ ...mockProject });

      const result = await service.createProject(mockUser, 'New Project');

      expect(userRepo.findOneBy).toHaveBeenCalledWith({ id: mockUser.id });
      expect(projectRepo.create).toHaveBeenCalledWith({ name: 'New Project', owner: mockUser });
      expect(projectRepo.save).toHaveBeenCalledWith(mockProject);
      expect(result).toEqual({
        id: mockProject.id,
        name: mockProject.name
      });
    });

    it('should throw if user does not exist', async () => {
      mockUserRepo.findOneBy.mockResolvedValue(null);

      await expect(service.createProject(mockUser, 'Fail Cat')).rejects.toThrow(
        new NotFoundException('Cannot create project! User does not exist!'),
      );
    });
  });

  describe('updateProject', () => {
    it('should update and return the project', async () => {
      const updatedProject = { ...mockProject, name: 'Updated' };
      mockProjectRepo.findOne.mockResolvedValue(mockProject);
      mockProjectRepo.save.mockResolvedValue(updatedProject);

      const result = await service.updateProject(mockUser, 1, { name: 'Updated' });

      expect(result).toEqual(updatedProject);
      expect(projectRepo.findOne).toHaveBeenCalledWith({ where: { id: 1, owner: { id: mockUser.id } } });
      expect(projectRepo.save).toHaveBeenCalledWith({ ...mockProject, name: 'Updated' });
    });

    it('should throw if project not found', async () => {
      mockProjectRepo.findOne.mockResolvedValue(null);

      await expect(service.updateProject(mockUser, 999, { name: 'Ghost' })).rejects.toThrow(
        new NotFoundException('Project not found!'),
      );
    });
  });

  describe('deleteProject', () => {
    it('should delete and return result', async () => {
      mockProjectRepo.findOne.mockResolvedValue(mockProject);
      mockProjectRepo.delete.mockResolvedValue({ affected: 1 });

      const result = await service.deleteProject(mockUser, 1);

      expect(result).toEqual({ affected: 1 });
      expect(projectRepo.findOne).toHaveBeenCalledWith({ where: { id: 1, owner: { id: mockUser.id } } });
      expect(projectRepo.delete).toHaveBeenCalledWith({ id: 1, owner: { id: mockUser.id } });
    });

    it('should throw if project not found', async () => {
      mockProjectRepo.findOne.mockResolvedValue(null);

      await expect(service.deleteProject(mockUser, 999)).rejects.toThrow(
        new NotFoundException('Project not found!'),
      );
    });
  });
});
