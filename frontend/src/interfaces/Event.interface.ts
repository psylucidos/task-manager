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
  
  categoryId: number | null;
  category?: Category;
  parentTaskId: number | null;
  parentTask?: Task;
}