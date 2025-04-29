import Task from './Task.interface';
import Category from './Category.interface';

export default interface RecurringTask {
  id: number;
  title: string;
  description: string;
  energy: number;
  time: number;
  priority: number;
  touchDate: string | null;
  startDate: string;
  interval: string;
  completionDates: string[];

  parentTaskId: number | null;
  parentTask?: Task;
  categoryId: number | null;
  category?: Category;
}