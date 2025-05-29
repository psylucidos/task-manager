import Project from "./Project.interface";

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

  createdDate: string | null;
  completedDate: string | null;
  updatedDate: string | null;

  parentTaskId: number | null;
  parentTask?: NormalizedTask;
  projectId: number | null;
  project?: Project;
}