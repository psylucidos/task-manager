import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, UpdateProjectDto } from './projects.dtos';
import { NotFoundException } from '@nestjs/common';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  let service: ProjectsService;

  const mockUser = { id: 1, email: 'test@example.com' };

  const mockProject = { id: 1, name: 'Work' };

  const mockProjectsService = {
    findProjects: jest.fn(),
    findProjectById: jest.fn(),
    createProject: jest.fn(),
    updateProject: jest.fn(),
    deleteProject: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        {
          provide: ProjectsService,
          useValue: mockProjectsService,
        },
      ],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
    service = module.get<ProjectsService>(ProjectsService);

    jest.clearAllMocks();
  });

  describe('getProjects', () => {
    it('should return all projects for a user', async () => {
      mockProjectsService.findProjects.mockResolvedValue([mockProject]);

      const result = await controller.getProjects({ user: mockUser });

      expect(result).toEqual([mockProject]);
      expect(service.findProjects).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('getProject', () => {
    it('should return a single project by ID', async () => {
      mockProjectsService.findProjectById.mockResolvedValue(mockProject);

      const result = await controller.getProjectById({ user: mockUser }, 1);

      expect(result).toEqual(mockProject);
      expect(service.findProjectById).toHaveBeenCalledWith(mockUser, 1);
    });
  });

  describe('createProject', () => {
    it('should create and return a new project', async () => {
      const dto: CreateProjectDto = { name: 'New Project' };

      mockProjectsService.createProject.mockResolvedValue(mockProject);

      const result = await controller.createProject({ user: mockUser }, dto);

      expect(result).toEqual(mockProject);
      expect(service.createProject).toHaveBeenCalledWith(mockUser, dto.name);
    });
  });

  describe('updateProject', () => {
    it('should update and return the updated project', async () => {
      const dto: UpdateProjectDto = { name: 'Updated Name' };

      const updatedProject = { ...mockProject, name: 'Updated Name' };
      mockProjectsService.updateProject.mockResolvedValue(updatedProject);

      const result = await controller.updateProject({ user: mockUser }, 1, dto);

      expect(result).toEqual(updatedProject);
      expect(service.updateProject).toHaveBeenCalledWith(mockUser, 1, dto);
    });

    it('should throw NotFoundException if project does not exist', async () => {
      mockProjectsService.updateProject.mockRejectedValue(new NotFoundException('Project not found!'));

      await expect(
        controller.updateProject({ user: mockUser }, 999, { name: 'Ghost' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteProjectById', () => {
    it('should delete and return a response', async () => {
      const deleteResponse = { affected: 1 };
      mockProjectsService.deleteProject.mockResolvedValue(deleteResponse);

      const result = await controller.deleteProjectById({ user: mockUser }, 1);

      expect(result).toEqual(deleteResponse);
      expect(service.deleteProject).toHaveBeenCalledWith(mockUser, 1);
    });

    it('should throw NotFoundException if project does not exist', async () => {
      mockProjectsService.deleteProject.mockRejectedValue(new NotFoundException('Project not found!'));

      await expect(controller.deleteProjectById({ user: mockUser }, 999)).rejects.toThrow(NotFoundException);
    });
  });
});
