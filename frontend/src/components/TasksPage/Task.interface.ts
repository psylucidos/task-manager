export default interface Task {
  id: number,
  title: string,
  energy: number,
  time: number,
  priority: number,
  category: string,
  completed: boolean,
  touchDate: string | null,
  dueDate: string | null,
  parentTaskId: number | null,
  subtasks: Task[],
  points?: number
}
