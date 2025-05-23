import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Task } from 'src/tasks/task.entity';
import { Event } from 'src/events/event.entity';
import { RecurringTask } from 'src/recurringTasks/recurringTask.entity';
import { TasksGateway } from 'src/tasks/tasks.gateway';
import { EventsGateway } from 'src/events/events.gateway';
import { RecurringTasksGateway } from 'src/recurringTasks/recurringTasks.gatway';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(RecurringTask)
    private recurringTasksRepository: Repository<RecurringTask>,
    private readonly tasksGateway: TasksGateway,
    private readonly eventsGateway: EventsGateway,
    private readonly recurringTasksGateway: RecurringTasksGateway,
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
      delete createdCategory.owner;
      return createdCategory;
    } else {
      throw new NotFoundException('Cannot create category! User does not exist!');
    }
  }

  async updateCategory(owner: TaskManagerUser, id: number, updateData: Partial<Category>): Promise<Category> {
    const categoryToBeUpdated: Category = await this.categoriesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (categoryToBeUpdated) {
      Object.assign(categoryToBeUpdated, updateData); // update the existing category object locally

      return this.categoriesRepository.save(categoryToBeUpdated);
    } else {
      throw new NotFoundException('Category not found!');
    }
  }

  async deleteCategory(owner: TaskManagerUser, id: number): Promise<Object> {
    const category: Category = await this.categoriesRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (category) {
      const tasksToBeDeleted: Task[] = await this.tasksRepository.find({
        where: {
          categoryId: category.id,
        },
      });
      for (let i = 0; i < tasksToBeDeleted.length; i += 1) {
        this.tasksGateway.broadcastTaskDeleted(owner, tasksToBeDeleted[i].id);
      }

      const eventsToBeDeleted: Event[] = await this.eventsRepository.find({
        where: {
          categoryId: category.id,
        },
      });
      for (let i = 0; i < eventsToBeDeleted.length; i += 1) {
        this.eventsGateway.broadcastEventDeleted(owner, eventsToBeDeleted[i].id);
      }

      const recurringTasksToBeDeleted: RecurringTask[] = await this.recurringTasksRepository.find({
        where: {
          categoryId: category.id,
        },
      });
      for (let i = 0; i < recurringTasksToBeDeleted.length; i += 1) {
        this.recurringTasksGateway.broadcastRecurringTaskDeleted(owner, recurringTasksToBeDeleted[i].id);
      }
      
      return this.categoriesRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new NotFoundException('Category not found!');
    }
  }
}