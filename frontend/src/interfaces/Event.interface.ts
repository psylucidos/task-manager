import Project from "./Project.interface";
import Task from "./Task.interface";

export default interface Event {
  id: number;
  title: string;
  description: string;
  priority: number;
  startTime: string;
  endTime: string;
  completed: boolean;
  excused: boolean;
  excuseExpiresAt: string | null;

  createdDate: string | null;
  completedDate: string | null;
  updatedDate: string | null;
  
  projectId: number | null;
  project?: Project;
  parentTaskId: number | null;
  parentTask?: Task;
}