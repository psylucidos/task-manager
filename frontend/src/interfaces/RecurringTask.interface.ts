import Task from './Task.interface';
import Project from './Project.interface';

export type Interval = 'daily' | 'weekly' | 'monthly' | 'yearly';

export default interface RecurringTask {
  id: number;
  title: string;
  description: string;
  energy: number;
  time: number;
  priority: number;
  touchDate: string | null;
  startDate: string;
  interval: Interval;
  completions?: TaskCompletion[];
  permanentlyCompleted: boolean;

  createdDate: string | null;
  updatedDate: string | null;

  parentTaskId: number | null;
  parentTask?: Task;
  projectId: number | null;
  project?: Project;

  // frontend only computed property
  completed?: boolean;
  dueDate?: string;
}

export interface TaskCompletion {
  id: number;
  completedDate: string;
}