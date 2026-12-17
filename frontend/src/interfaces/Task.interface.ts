import MiniTask from "./MiniTask.interface";
import Project from "./Project.interface";

export default interface NormalizedTask {
  id: number;
  title: string;
  description: string;
  energy: number;
  time: number;
  priority: number;
  dueDate: string | null;
  completed: boolean;
  subtaskIds: number[];
  completedSubtaskIds: number[];
  excused: boolean;
  excuseExpiresAt: string | null;
  miniTasks: MiniTask[];

  createdDate: string | null;
  completedDate: string | null;
  updatedDate: string | null;

  parentTaskId: number | null;
  parentTask?: NormalizedTask;
  projectId: number | null;
  project?: Project;
}