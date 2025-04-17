import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto } from './categories.dtos';
import { NotFoundException } from '@nestjs/common';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let service: CategoriesService;

  const mockUser = { id: 1, email: 'test@example.com' };

  const mockCategory = { id: 1, name: 'Work' };

  const mockCategoriesService = {
    findCategories: jest.fn(),
    findCategoryById: jest.fn(),
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: mockCategoriesService,
        },
      ],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
    service = module.get<CategoriesService>(CategoriesService);

    jest.clearAllMocks();
  });

  describe('getCategories', () => {
    it('should return all categories for a user', async () => {
      mockCategoriesService.findCategories.mockResolvedValue([mockCategory]);

      const result = await controller.getCategories({ user: mockUser });

      expect(result).toEqual([mockCategory]);
      expect(service.findCategories).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('getCategoryById', () => {
    it('should return a single category by ID', async () => {
      mockCategoriesService.findCategoryById.mockResolvedValue(mockCategory);

      const result = await controller.getCategoryById({ user: mockUser }, 1);

      expect(result).toEqual(mockCategory);
      expect(service.findCategoryById).toHaveBeenCalledWith(mockUser, 1);
    });
  });

  describe('createCategory', () => {
    it('should create and return a new category', async () => {
      const dto: CreateCategoryDto = { name: 'New Category' };

      mockCategoriesService.createCategory.mockResolvedValue(mockCategory);

      const result = await controller.createCategory({ user: mockUser }, dto);

      expect(result).toEqual(mockCategory);
      expect(service.createCategory).toHaveBeenCalledWith(mockUser, dto.name);
    });
  });

  describe('updateCategory', () => {
    it('should update and return the updated category', async () => {
      const dto: UpdateCategoryDto = { name: 'Updated Name' };

      const updatedCategory = { ...mockCategory, name: 'Updated Name' };
      mockCategoriesService.updateCategory.mockResolvedValue(updatedCategory);

      const result = await controller.updateCategory({ user: mockUser }, 1, dto);

      expect(result).toEqual(updatedCategory);
      expect(service.updateCategory).toHaveBeenCalledWith(mockUser, 1, dto);
    });

    it('should throw NotFoundException if category does not exist', async () => {
      mockCategoriesService.updateCategory.mockRejectedValue(new NotFoundException('Category not found!'));

      await expect(
        controller.updateCategory({ user: mockUser }, 999, { name: 'Ghost' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteCategoryById', () => {
    it('should delete and return a response', async () => {
      const deleteResponse = { affected: 1 };
      mockCategoriesService.deleteCategory.mockResolvedValue(deleteResponse);

      const result = await controller.deleteCategoryById({ user: mockUser }, 1);

      expect(result).toEqual(deleteResponse);
      expect(service.deleteCategory).toHaveBeenCalledWith(mockUser, 1);
    });

    it('should throw NotFoundException if category does not exist', async () => {
      mockCategoriesService.deleteCategory.mockRejectedValue(new NotFoundException('Category not found!'));

      await expect(controller.deleteCategoryById({ user: mockUser }, 999)).rejects.toThrow(NotFoundException);
    });
  });
});
