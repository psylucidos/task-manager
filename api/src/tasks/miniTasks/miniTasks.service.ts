import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, Repository } from 'typeorm';
import { TaskManagerUser } from '../../users/user.entity';
import dayjs from 'dayjs';
import { MiniTask } from './miniTask.entity';
import { Task } from '../task.entity';

@Injectable()
export class MiniTasksService {
  constructor(
    @InjectRepository(MiniTask)
    private miniTasksRepository: Repository<MiniTask>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    @InjectRepository(TaskManagerUser)
    private usersRepository: Repository<TaskManagerUser>
  ) {}

  async getMiniTasks(owner: TaskManagerUser): Promise<MiniTask[]> {
    return this.miniTasksRepository.find({
      where: {
        owner: { id: owner.id }
      }
    });
  }

  async getMiniTaskById(owner: TaskManagerUser, id: number): Promise<MiniTask> {
    const task = await this.miniTasksRepository.findOne({
      where: {
        owner: { id: owner.id },
        id,
      },
    });

    if (task) {
      return task;
    } else {
      throw new NotFoundException('Cannot find task!');
    }
  }

  async createMiniTask(owner: TaskManagerUser, miniTaskData: Partial<MiniTask>): Promise<MiniTask> {
    const user = await this.usersRepository.findOneBy({ id: owner.id });

    if (user) {
      let parentTaskProjectId = null;

      if (miniTaskData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: miniTaskData.parentTaskId });

        if (parentTask) {
          miniTaskData.parentTask = parentTask;
          delete miniTaskData.parentTaskId;

          parentTaskProjectId = parentTask.projectId;
        } else {
          throw new NotFoundException('Cannot create task! Parent task does not exist!');
        }
      }

      miniTaskData.createdDate = dayjs().tz(owner.timezone).startOf('day').toISOString();

      const miniTaskToBeSaved: MiniTask = this.miniTasksRepository.create({ ...miniTaskData, owner: user });
  
      const savedMiniTask: MiniTask = await this.miniTasksRepository.save(miniTaskToBeSaved);
      delete savedMiniTask.parentTask;
      delete savedMiniTask.owner;
      return savedMiniTask;
    } else {
      throw new NotFoundException('Cannot create task! User does not exist!');
    }
  }

  async updateMiniTask(owner: TaskManagerUser, id: number, updateData: Partial<MiniTask>): Promise<MiniTask> {
    const miniTaskToBeUpdated: MiniTask = await this.miniTasksRepository.findOne({
      where: {
        id,
        owner: { id: owner.id },
      },
    });

    let parentTaskProjectId = null;
    if (miniTaskToBeUpdated) {
      // update parent
      if (updateData.parentTaskId) {
        const parentTask: Task = await this.tasksRepository.findOneBy({ id: updateData.parentTaskId });

        if (parentTask) {
          updateData.parentTask = parentTask;
          delete updateData.parentTaskId;

          parentTaskProjectId = parentTask.projectId;
        } else {
          throw new NotFoundException('Cannot update task! Parent task does not exist!');
        }
      }

      // update completed column
      if (miniTaskToBeUpdated.completed !== updateData?.completed) {
        if (updateData.completed) { // if task is being set to completed
          updateData.completedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();
        } else {
          updateData.completedDate = null;
        }
      }

      updateData.updatedDate = dayjs().tz(owner.timezone).startOf('day').toISOString();

      Object.assign(miniTaskToBeUpdated, updateData); // update the existing task object locally

      return this.miniTasksRepository.save(miniTaskToBeUpdated);
    } else {
      throw new NotFoundException('Task not found!');
    }
  }

  async deleteMiniTask(owner: TaskManagerUser, id: number): Promise<DeleteResult> {
    const miniTask: MiniTask = await this.miniTasksRepository.findOne({ where: { id, owner: { id: owner.id } } });
    if (miniTask) {
      const result: DeleteResult = await this.miniTasksRepository.delete({ id, owner: { id: owner.id } });
      
      return result;
    } else {
      throw new NotFoundException('Task not found!');
    }
  }
}