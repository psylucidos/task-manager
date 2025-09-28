import Task from './Task.interface';
import Project from './Project.interface';

export type Interval = 'daily' | 'weekly' | 'fortnightly' | 'monthly' | 'yearly';

export default interface RecurringTask {
  id: number;
  title: string;
  description: string;
  energy: number;
  time: number;
  priority: number;
  startDate: string;
  interval: Interval;
  completions?: TaskCompletion[];
  permanentlyCompleted: boolean;
  excused: boolean;
  excuseExpiresAt: string | null;
  selectedDays: string[] | null;

  createdDate: string | null;
  updatedDate: string | null;

  // backend computed properties
  completed: boolean;
  dueDate: string;

  parentTaskId: number | null;
  parentTask?: Task;
  projectId: number | null;
  project?: Project;
}

export interface TaskCompletion {
  id: number;
  completedDate: string;
}