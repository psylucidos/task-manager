export interface Task {
  id: number;
  title: string;
  energy: number;
  time: number;
  priority: number;
  dependency: number;
  touchDate: string;
  dueDate: string;
  completed: boolean;
  category: string;
}