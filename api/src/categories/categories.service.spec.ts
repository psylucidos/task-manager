import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Category } from './category.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let categoryRepo: Repository<Category>;
  let userRepo: Repository<TaskManagerUser>;

  const mockCategoryRepo = {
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

  const mockCategory: Category = {
    id: 1,
    name: 'Personal',
    owner: mockUser,
  } as Category;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: getRepositoryToken(Category), useValue: mockCategoryRepo },
        { provide: getRepositoryToken(TaskManagerUser), useValue: mockUserRepo },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
    categoryRepo = module.get<Repository<Category>>(getRepositoryToken(Category));
    userRepo = module.get<Repository<TaskManagerUser>>(getRepositoryToken(TaskManagerUser));

    jest.clearAllMocks();
  });

  describe('findCategories', () => {
    it('should return categories for a user', async () => {
      mockCategoryRepo.find.mockResolvedValue([mockCategory]);

      const result = await service.findCategories(mockUser);

      expect(result).toEqual([mockCategory]);
      expect(categoryRepo.find).toHaveBeenCalledWith({ where: { owner: { id: mockUser.id } } });
    });
  });

  describe('findCategoryById', () => {
    it('should return a category by ID and owner', async () => {
      mockCategoryRepo.findOne.mockResolvedValue(mockCategory);

      const result = await service.findCategoryById(mockUser, 1);

      expect(result).toEqual(mockCategory);
      expect(categoryRepo.findOne).toHaveBeenCalledWith({ where: { id: 1, owner: { id: mockUser.id } } });
    });
  });

  describe('createCategory', () => {
    it('should create and return a new category', async () => {
      mockUserRepo.findOneBy.mockResolvedValue(mockUser);
      mockCategoryRepo.create.mockReturnValue(mockCategory);
      mockCategoryRepo.save.mockResolvedValue({ ...mockCategory });

      const result = await service.createCategory(mockUser, 'New Category');

      expect(userRepo.findOneBy).toHaveBeenCalledWith({ id: mockUser.id });
      expect(categoryRepo.create).toHaveBeenCalledWith({ name: 'New Category', owner: mockUser });
      expect(categoryRepo.save).toHaveBeenCalledWith(mockCategory);
      expect(result).toEqual({
        id: mockCategory.id,
        name: mockCategory.name
      });
    });

    it('should throw if user does not exist', async () => {
      mockUserRepo.findOneBy.mockResolvedValue(null);

      await expect(service.createCategory(mockUser, 'Fail Cat')).rejects.toThrow(
        new NotFoundException('Cannot create category! User does not exist!'),
      );
    });
  });

  describe('updateCategory', () => {
    it('should update and return the category', async () => {
      const updatedCategory = { ...mockCategory, name: 'Updated' };
      mockCategoryRepo.findOne.mockResolvedValue(mockCategory);
      mockCategoryRepo.save.mockResolvedValue(updatedCategory);

      const result = await service.updateCategory(mockUser, 1, { name: 'Updated' });

      expect(result).toEqual(updatedCategory);
      expect(categoryRepo.findOne).toHaveBeenCalledWith({ where: { id: 1, owner: { id: mockUser.id } } });
      expect(categoryRepo.save).toHaveBeenCalledWith({ ...mockCategory, name: 'Updated' });
    });

    it('should throw if category not found', async () => {
      mockCategoryRepo.findOne.mockResolvedValue(null);

      await expect(service.updateCategory(mockUser, 999, { name: 'Ghost' })).rejects.toThrow(
        new NotFoundException('Category not found!'),
      );
    });
  });

  describe('deleteCategory', () => {
    it('should delete and return result', async () => {
      mockCategoryRepo.findOne.mockResolvedValue(mockCategory);
      mockCategoryRepo.delete.mockResolvedValue({ affected: 1 });

      const result = await service.deleteCategory(mockUser, 1);

      expect(result).toEqual({ affected: 1 });
      expect(categoryRepo.findOne).toHaveBeenCalledWith({ where: { id: 1, owner: { id: mockUser.id } } });
      expect(categoryRepo.delete).toHaveBeenCalledWith({ id: 1, owner: { id: mockUser.id } });
    });

    it('should throw if category not found', async () => {
      mockCategoryRepo.findOne.mockResolvedValue(null);

      await expect(service.deleteCategory(mockUser, 999)).rejects.toThrow(
        new NotFoundException('Category not found!'),
      );
    });
  });
});
