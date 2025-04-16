export default interface Task {
  id: number;
  title: string;
  description: string;
  energy: number;
  time: number;
  priority: number;
  parentTaskId: number | null;
  categoryId: number | null;
  category?: {
    id: number,
    name: String,
  };
  touchDate: string | null;
  dueDate: string | null;
  completed: boolean;
  subtaskIds: number[];
}