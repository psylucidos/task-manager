import Task from './Task.interface';
import Category from './Category.interface';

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

  parentTaskId: number | null;
  parentTask?: Task;
  categoryId: number | null;
  category?: Category;

  // frontend only computed property
  completed?: boolean;
  dueDate?: string;
}

export interface TaskCompletion {
  id: number;
  completedDate: string;
}