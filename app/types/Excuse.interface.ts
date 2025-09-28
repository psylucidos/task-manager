import Task from "./Task.interface";

export default interface Excuse {
  id: number;
  content: string;
  date: string;
  duration: string;
  taskId: number;
  task?: Task;
}