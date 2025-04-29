import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, LessThanOrEqual, Not, Or, Repository } from 'typeorm';
import { RecurringTask } from './recurringTask.entity';
import { TaskManagerUser } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { getLocalizedDate } from '../utils';
import { Task } from 'src/tasks/task.entity';

const POINTINHERITANCE = 0.4; // 40%

@Injectable()
export class RecurringTasksService {
  constructor(
    @InjectRepository(RecurringTask)
    private recurringTasksRepository: Repository<RecurringTask>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async getRecurringTasks(owner: TaskManagerUser): Promise<RecurringTask[]> {
    return this.recurringTasksRepository.find({
      where: {
        owner: { id: owner.id }
      },
      // implement sql query system to order the recurring tasks by how soon they are
    });
  }

  async getRecurringTaskById(owner: TaskManagerUser, taskId: number): Promise<RecurringTask> {
    const task: RecurringTask = await this.recurringTasksRepository.findOne({
      where: { owner: { id: owner.id }, id: taskId },
    });

    if (task) {
      return task;
    } else {
      throw new NotFoundException('Cannot find task!');
    }
  }

  async getRecurringTasksByCategory(owner: TaskManagerUser, categoryId: number): Promise<RecurringTask[]> {
    const category: Category = await this.categoryRepository.findOneBy({ id: categoryId });

    if (category) {
      const tasks: RecurringTask[] = await this.recurringTasksRepository.find({
        where: { owner: { id: owner.id }, categoryId: categoryId }
      });
    
      return tasks;
    } else {
      throw new NotFoundException('Cannot find tasks! Category does not exist!');
    }
  }

  async createRecurringTask(owner: TaskManagerUser, taskData: Partial<RecurringTask>): Promise<RecurringTask> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      let parentTaskCategoryId = null;

      if (taskData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: taskData.parentTaskId });

        if (parentTask) {
          taskData.parentTask = parentTask;
          delete taskData.parentTaskId;

          parentTaskCategoryId = parentTask.categoryId;
        } else {
          throw new NotFoundException('Cannot create task! Parent task does not exist!');
        }
      }

      if (taskData.categoryId) {
        if (parentTaskCategoryId && parentTaskCategoryId !== taskData.categoryId) {
          throw new ForbiddenException('Cannot create task! Task category does not match parent!');
        }

        const category: Category = await this.categoryRepository.findOneBy({ id: taskData.categoryId });

        if (category) {
          taskData.category = category;
          delete taskData.categoryId;
        } else {
          throw new NotFoundException('Cannot create task! Category does not exist!');
        }
      }

      const taskToBeSaved: RecurringTask = this.recurringTasksRepository.create({ ...taskData, owner: user });

      const savedTask = await this.recurringTasksRepository.save(taskToBeSaved);
      delete savedTask.owner;
      return savedTask;
    } else {
      throw new NotFoundException('Cannot create task! User does not exist!');
    }
  }

  async updateRecurringTask(owner: TaskManagerUser, id: number, updateData: Partial<Task>): Promise<RecurringTask> {
    const taskToBeUpdated: RecurringTask = await this.recurringTasksRepository.findOne({ where: { id, owner: { id: owner.id } } });

    let parentTaskCategoryId = null;
    if (taskToBeUpdated) {
      // update parent
      if (updateData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: updateData.parentTaskId });

        if (parentTask) {
          updateData.parentTask = parentTask;
          delete updateData.parentTaskId;

          parentTaskCategoryId = parentTask.categoryId;
        } else {
          throw new NotFoundException('Cannot update task! Parent task does not exist!');
        }
      }
      
      // update category
      if (updateData.categoryId) {
        if (parentTaskCategoryId && parentTaskCategoryId !== updateData.categoryId) {
          throw new ForbiddenException('Cannot update task! Task category does not match parent!');
        }

        const category: Category = await this.categoryRepository.findOneBy({ id: updateData.categoryId });

        if (category) {
          updateData.category = category;
          delete updateData.categoryId;
        } else {
          throw new NotFoundException('Cannot update task! Category does not exist!');
        }
      }

      Object.assign(taskToBeUpdated, updateData); // update the existing task object locally
 
      return this.recurringTasksRepository.save(taskToBeUpdated);
    } else {
      throw new NotFoundException('Task not found!');
    }
  }

  async deleteRecurringTask(owner: TaskManagerUser, id: number): Promise<Object> {
    const task: RecurringTask = await this.recurringTasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (task) {
      return this.recurringTasksRepository.delete({ id, owner: { id: owner.id } });
    } else {
      throw new NotFoundException('Task not found!');
    }
  }
}