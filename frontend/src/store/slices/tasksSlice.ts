import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// types
import Task from '../../interfaces/Task.interface';
import Category from '../../interfaces/Category.interface';

interface TasksState {
  normalizedTasks: Task[];
}

const initialState: TasksState = {
  normalizedTasks: [],
};

function sortTasks(taskA: Task, taskB: Task) {
  let a = taskA.dueDate ? new Date(taskA.dueDate).getTime() : 3000000000000;
  let b = taskB.dueDate ? new Date(taskB.dueDate).getTime() : 3000000000000;
  return a - b;
}

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.normalizedTasks = action.payload;
    },
    createTask: (state, action: PayloadAction<Task>) => {
      state.normalizedTasks.push(action.payload);
      if (action.payload.parentTaskId) {
        const parentIndex = state.normalizedTasks.findIndex((task) => task.id === action.payload.parentTaskId);
        state.normalizedTasks[parentIndex].subtaskIds.push(action.payload.id);
      }
      state.normalizedTasks.sort(sortTasks);
    },
    updateTask: (state, action: PayloadAction<Task>) => {
      const index = state.normalizedTasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.normalizedTasks[index] = action.payload;
      }
      state.normalizedTasks.sort(sortTasks);
    },
    updateSubtasksCategory: (state, action: PayloadAction<Task>) => {
      const currentTask = action.payload;

      const index = state.normalizedTasks.findIndex((task) => task.id === currentTask.id);
      if (index !== -1) {
        // one can assume this task has already been updated from a dispatch(updateTask()) call

        const recursivelyUpdateSubtasksCategory = (currentTask: Task): void => {
          const subtasks: Task[] = state.normalizedTasks.filter((task) => task.parentTaskId === currentTask.id);
          for (const subtask of subtasks) {
            // todo: update events and recurring tasks aswell
            if (subtask.categoryId !== currentTask.categoryId) {
              const index = state.normalizedTasks.findIndex((task) => task.id === subtask.id);
              state.normalizedTasks[index].categoryId = currentTask.categoryId;
              state.normalizedTasks[index].category = currentTask.category;
            }
            recursivelyUpdateSubtasksCategory(subtask);
          }
        }

        recursivelyUpdateSubtasksCategory(currentTask);
      }
      state.normalizedTasks = state.normalizedTasks;
    },
    updateCategoryNameOfTasksByCategory: (state, action: PayloadAction<Category>) => {
      const updatedCategory = action.payload;
      state.normalizedTasks = state.normalizedTasks.map((task: Task) => {
        if (task.categoryId === updatedCategory.id) {
          task.category = updatedCategory;
          return task;
        } else {
          return task;
        }
      });
    },
    deleteTask: (state, action: PayloadAction<number>) => {
      state.normalizedTasks = state.normalizedTasks.filter((task) => task.id !== action.payload);
    },
    deleteTasksByCategory: (state, action: PayloadAction<number>) => {
      const deletedCategoryId: number = action.payload;
      state.normalizedTasks = state.normalizedTasks.filter((task) => task.categoryId !== deletedCategoryId);
    },
  },
});

export const { setTasks, createTask, updateTask, deleteTask, deleteTasksByCategory, updateSubtasksCategory, updateCategoryNameOfTasksByCategory } = tasksSlice.actions;

export default tasksSlice.reducer;
