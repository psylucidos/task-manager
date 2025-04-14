export default interface Task {
  id: number;
  title: string;
  energy: number;
  time: number;
  priority: number;
  parentTaskId: number | null;
  touchDate: string | null;
  dueDate: string | null;
  completed: boolean;
  category: string;
  subtaskIds: number[];
}