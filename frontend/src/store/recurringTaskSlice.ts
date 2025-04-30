import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import dayjs, { Dayjs } from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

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

function isTaskCompletedInCurrentInterval(task: RecurringTask): boolean {
  const now: Dayjs = dayjs();
  const startDate: Dayjs = dayjs.utc(task.startDate).local();

  if (now.isBefore(startDate)) {
    return false; // task hasn't started yet
  }

  let intervalStart: dayjs.Dayjs;

  switch (task.interval) {
    case 'daily':
      intervalStart = now.startOf('day');
      break;
    case 'weekly':
      intervalStart = now.startOf('week'); // sunday is start
      break;
    case 'monthly':
      intervalStart = now.startOf('month');
      break;
    case 'yearly':
      intervalStart = now.startOf('year');
      break;
    default:
      throw new Error(`Unsupported interval: ${task.interval}`);
  }

  // filter completions that fall within current interval
  if (task.completions) {
    return task.completions.some(c => {
      const completedDate = dayjs(c.completedDate);
      return completedDate.isSameOrAfter(intervalStart) && completedDate.isSameOrBefore(now);
    });
  } else {
    return false; // if completions isn't populated return false
  }
}

const recurringTasksSlice = createSlice({
  name: 'recurringTasks',
  initialState,
  reducers: {
    setRecurringTasks: (state, action: PayloadAction<RecurringTask[]>) => {
      const tasksToBeAdded = action.payload;
      state.recurringTasks = tasksToBeAdded.map((task: RecurringTask) => {
        return {
          ...task,
          completed: isTaskCompletedInCurrentInterval(task),
        };
      });
    },
    createRecurringTask: (state, action: PayloadAction<RecurringTask>) => {
      state.recurringTasks.push({
        ...action.payload,
        completed: isTaskCompletedInCurrentInterval(action.payload),
      });
    },
    updateRecurringTask: (state, action: PayloadAction<RecurringTask>) => {
      const index = state.recurringTasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.recurringTasks[index] = {
          ...action.payload,
          completed: isTaskCompletedInCurrentInterval(action.payload),
        };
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
