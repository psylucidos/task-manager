import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { TaskManagerUser } from 'src/users/user.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
  ) {}

  async findCategories(owner: TaskManagerUser): Promise<Category[]> {
    return this.categoriesRepository.find({ where: { owner: { id: owner.id } } });
  }

  async findCategoryById(owner: TaskManagerUser, id: number): Promise<Category | undefined> {
    return this.categoriesRepository.findOne({ where: { id, owner: { id: owner.id } } });
  }

  async createCategory(owner: TaskManagerUser, categoryName: string): Promise<Category> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });
    
    if (user) {
      const category: Category = this.categoriesRepository.create({ name: categoryName, owner: user });
      const createdCategory: Category = await this.categoriesRepository.save(category);
      return createdCategory;
    } else {
      throw new ForbiddenException('Cannot create task! User does not exist!');
    }
  }

  async updateCategory(id: number, updateData: Partial<Category>, owner: TaskManagerUser): Promise<Category> {
    const categoryToBeUpdated: Category = await this.categoriesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (categoryToBeUpdated) {
      Object.assign(categoryToBeUpdated, updateData); // update the existing task object locally

      return this.categoriesRepository.save(categoryToBeUpdated);
    } else {
      throw new ForbiddenException('Task not found!');
    }
  }

  async deleteCategory(owner: TaskManagerUser, id: number): Promise<Object> {
    const category: Category = await this.categoriesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (category) {
      return this.categoriesRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new ForbiddenException('Task not found!');
    }
  }
}