
export default interface MiniTask {
  id: number;
  title: string;
  parentTaskId: number;
  completed: boolean;

  createdDate: string | null;
  completedDate: string | null;
  updatedDate: string | null;
}
