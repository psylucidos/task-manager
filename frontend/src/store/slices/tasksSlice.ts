import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// types
import Task from '../../interfaces/Task.interface';
import MiniTask from '../../interfaces/MiniTask.interface';

interface TasksState {
  normalizedTasks: Task[];
  // Ids of the selected project's completed top level tasks. Completed tasks are lazy loaded
  // on the tasks page, so this says which exist without loading them. Nested levels use each
  // task's completedSubtaskIds instead. null when unknown (pages other than the tasks page).
  completedRootTaskIds: number[] | null;
}

const initialState: TasksState = {
  normalizedTasks: [],
  completedRootTaskIds: null,
};

function sortTasks(taskA: Task, taskB: Task) {
  let a = taskA.dueDate ? new Date(taskA.dueDate).getTime() : 3000000000000;
  let b = taskB.dueDate ? new Date(taskB.dueDate).getTime() : 3000000000000;
  return a - b;
}

const withId = (ids: number[], id: number) => ids.includes(id) ? ids : [...ids, id];
const withoutId = (ids: number[], id: number) => ids.includes(id) ? ids.filter((existingId) => existingId !== id) : ids;

/*
 * Keep parents' subtaskIds/completedSubtaskIds (and completedRootTaskIds) in sync with a task
 * that was created, updated, moved or deleted (task = null), since completed children may
 * not be loaded and these ids are the only record of them.
 */
function syncParentReferences(state: TasksState, taskId: number, task: Task | null) {
  const newParentId = task ? task.parentTaskId : null;

  state.normalizedTasks.forEach((candidate) => {
    if (task && candidate.id === newParentId) {
      candidate.subtaskIds = withId(candidate.subtaskIds, taskId);
      candidate.completedSubtaskIds = task.completed
        ? withId(candidate.completedSubtaskIds, taskId)
        : withoutId(candidate.completedSubtaskIds, taskId);
    } else {
      candidate.subtaskIds = withoutId(candidate.subtaskIds, taskId);
      candidate.completedSubtaskIds = withoutId(candidate.completedSubtaskIds, taskId);
    }
  });

  if (state.completedRootTaskIds) {
    state.completedRootTaskIds = task && task.parentTaskId === null && task.completed
      ? withId(state.completedRootTaskIds, taskId)
      : withoutId(state.completedRootTaskIds, taskId);
  }
}

function upsert(state: TasksState, task: Task) {
  const index = state.normalizedTasks.findIndex((existing) => existing.id === task.id);
  if (index === -1) {
    state.normalizedTasks.push(task);
  } else {
    state.normalizedTasks[index] = task;
  }
  syncParentReferences(state, task.id, task);
}

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.normalizedTasks = action.payload;
    },
    setCompletedRootTaskIds: (state, action: PayloadAction<number[] | null>) => {
      state.completedRootTaskIds = action.payload;
    },
    // merge lazy loaded tasks into the store
    upsertTasks: (state, action: PayloadAction<Task[]>) => {
      action.payload.forEach((task) => upsert(state, task));
      state.normalizedTasks.sort(sortTasks);
    },
    createTask: (state, action: PayloadAction<Task>) => {
      upsert(state, action.payload);
      state.normalizedTasks.sort(sortTasks);
    },
    // upserts, since with lazy loading the task may not have been loaded yet
    // (e.g. a completed task being marked uncomplete from another device)
    updateTask: (state, action: PayloadAction<Task>) => {
      upsert(state, action.payload);
      state.normalizedTasks.sort(sortTasks);
    },
    updateTaskMiniTask: (state, action: PayloadAction<MiniTask>) => {
      state.normalizedTasks = state.normalizedTasks
        .map((task: Task): Task => {
          if (task.id === action.payload.parentTaskId) {
            const currentTaskMiniTasks = task.miniTasks;
            const updatedMiniTasks = currentTaskMiniTasks.map((miniTask: MiniTask) =>
              miniTask.id === action.payload.id ? action.payload : miniTask
            );

            return {
              ...task,
              miniTasks: updatedMiniTasks
            };
          } else {
            return task;
          }
        })
        .sort(sortTasks);
    },
    deleteTaskMiniTask: (state, action: PayloadAction<number>) => {
      state.normalizedTasks = state.normalizedTasks
        .map((task: Task): Task => {
          const targetMiniTaskIndex = task.miniTasks.findIndex((miniTask: MiniTask) => {
            if (miniTask.id === action.payload) { return true; }
            else { return false }
          });

          if (targetMiniTaskIndex > -1) {
            const currentTaskMiniTasks = [...task.miniTasks];
            currentTaskMiniTasks.splice(targetMiniTaskIndex, 1);

            return {
              ...task,
              miniTasks: currentTaskMiniTasks
            };
          } else {
            return task;
          }
        })
        .sort(sortTasks);
    },
    createTaskMiniTask: (state, action: PayloadAction<MiniTask>) => {
      state.normalizedTasks = state.normalizedTasks
        .map((task: Task): Task => {
          if (task.id === action.payload.parentTaskId) {
            const currentTaskMiniTasks = task.miniTasks;

            return {
              ...task,
              miniTasks: [...currentTaskMiniTasks, action.payload]
            };
          } else {
            return task;
          }
        })
        .sort(sortTasks);
    },
    deleteTask: (state, action: PayloadAction<number>) => {
      state.normalizedTasks = state.normalizedTasks.filter((task) => task.id !== action.payload);
      syncParentReferences(state, action.payload, null);
    },
    clearExcuse(state, action: PayloadAction<number>) {
      state.normalizedTasks = state.normalizedTasks
        .map((task) =>
          task.id === action.payload ? {
            ...task,
            excused: false,
            excuseExpiresAt: null,
          } : task
        );
    },
  },
});

export const {
  setTasks,
  setCompletedRootTaskIds,
  upsertTasks,
  createTask,
  updateTask,
  deleteTask,
  clearExcuse,
  updateTaskMiniTask,
  deleteTaskMiniTask,
  createTaskMiniTask
} = tasksSlice.actions;

export default tasksSlice.reducer;
