import Category from "./Category.interface";
import Task from "./Task.interface";

export default interface Event {
  id: number;
  title: string;
  description: string;
  priority: number;
  startTime: string;
  endTime: string;
  completed: boolean;
  parentTaskId: number;
  categoryId: number | null;
  parentTask?: Task;
  category?: Category;
}