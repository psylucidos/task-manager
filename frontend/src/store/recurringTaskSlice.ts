import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import RecurringTask from '../interfaces/RecurringTask.interface';
import Category from '../interfaces/Category.interface';

interface RecurringTasksState {
  recurringTasks: RecurringTask[];
}

const initialState: RecurringTasksState = {
  recurringTasks: [],
};

function sortTasks(taskA: RecurringTask, taskB: RecurringTask): void {
  // TODO: order tasks by proximity to interval
}

const recurringTasksSlice = createSlice({
  name: 'recurringTasks',
  initialState,
  reducers: {
    setRecurringTasks: (state, action: PayloadAction<RecurringTask[]>) => {
      state.recurringTasks = action.payload;
    },
    createRecurringTask: (state, action: PayloadAction<RecurringTask>) => {
      state.recurringTasks.push(action.payload);
    },
    updateRecurringTask: (state, action: PayloadAction<RecurringTask>) => {
      const index = state.recurringTasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.recurringTasks[index] = action.payload;
      }
    },
    updateCategoryNameOfRecurringTasksByCategory: (state, action: PayloadAction<Category>) => {
      const updatedCategory = action.payload;
      state.recurringTasks = state.recurringTasks.map((recurringTask: RecurringTask) => {
        if (recurringTask.categoryId === updatedCategory.id) {
          recurringTask.category = updatedCategory;
          return recurringTask;
        } else {
          return recurringTask;
        }
      });
    },
    deleteRecurringTask: (state, action: PayloadAction<number>) => {
      state.recurringTasks = state.recurringTasks.filter((recurringTask: RecurringTask) => recurringTask.id !== action.payload);
    },
    deleteRecurringTasksByCategory: (state, action: PayloadAction<number>) => {
      const deletedCategoryId: number = action.payload;
      state.recurringTasks = state.recurringTasks.filter((recurringTask: RecurringTask) => recurringTask.categoryId !== deletedCategoryId);
    },
  },
});

export const {
  setRecurringTasks,
  createRecurringTask,
  updateRecurringTask,
  updateCategoryNameOfRecurringTasksByCategory,
  deleteRecurringTask,
  deleteRecurringTasksByCategory
} = recurringTasksSlice.actions;

export default recurringTasksSlice.reducer;
