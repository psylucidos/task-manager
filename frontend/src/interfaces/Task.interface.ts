import Category from "./Category.interface";

export default interface NormalizedTask {
  id: number;
  title: string;
  description: string;
  energy: number;
  time: number;
  priority: number;
  touchDate: string | null;
  dueDate: string | null;
  completed: boolean;
  subtaskIds: number[];

  parentTaskId: number | null;
  parentTask?: NormalizedTask;
  categoryId: number | null;
  category?: Category;
}