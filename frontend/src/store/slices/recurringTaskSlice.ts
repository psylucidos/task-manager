import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// dayjs
import dayjs, { Dayjs } from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isBetween from 'dayjs/plugin/isBetween';
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
dayjs.extend(isBetween);
// types
import RecurringTask, { Interval } from '../../interfaces/RecurringTask.interface';
import Category from '../../interfaces/Category.interface';

interface RecurringTasksState {
  recurringTasks: RecurringTask[];
}

const initialState: RecurringTasksState = {
  recurringTasks: [],
};

function getRecurringTaskDueDate(task: RecurringTask): Dayjs {
  const now = dayjs().startOf('day').utc();
  let dueDate = dayjs.utc(task.startDate);

  const unitMap: Record<Interval, dayjs.ManipulateType> = {
    daily: 'day',
    weekly: 'week',
    monthly: 'month',
    yearly: 'year',
  };

  const intervalUnit = unitMap[task.interval];

  while (dueDate.isBefore(now)) {
    dueDate = dueDate.add(1, intervalUnit);
  }

  return dueDate;
}

function sortTasks(taskA: RecurringTask, taskB: RecurringTask): number {
  const dateA = dayjs(taskA.dueDate);
  const dateB = dayjs(taskB.dueDate);

  if (dateA.isBefore(dateB)) return -1;
  if (dateA.isAfter(dateB)) return 1;
  return 0; // keep original order if dates are equal
}

function isTaskCompletedInCurrentInterval(task: RecurringTask): boolean {
  const now: Dayjs = dayjs();
  const startDate: Dayjs = dayjs.utc(task.startDate).local();

  if (!task.completions || task.completions.length === 0) {
    return false;
  }

  // check for any early completion before or on startDate (counts for first interval)
  const hasEarlyCompletion = task.completions.some(c => {
    const completedDate = dayjs(c.completedDate);
    return completedDate.isSameOrBefore(startDate);
  });

  if (hasEarlyCompletion && now.isBefore(startDate)) {
    return true; // user completed before it even began
  }

  if (now.isBefore(startDate)) {
    return false; // task hasn't started yet and wasn't completed early
  }

  let intervalStart: Dayjs;
  let intervalEnd: Dayjs;

  switch (task.interval) {
    case 'daily': {
      const daysPassed = now.diff(startDate, 'day');
      intervalStart = startDate.add(daysPassed, 'day').startOf('day');
      intervalEnd = intervalStart.endOf('day');
      break;
    }
    case 'weekly': {
      const weeksPassed = now.diff(startDate, 'week');
      intervalStart = startDate.add(weeksPassed, 'week').startOf('day');
      intervalEnd = intervalStart.add(1, 'week').subtract(1, 'second');
      break;
    }
    case 'monthly': {
      const monthsPassed = now.diff(startDate, 'month');
      intervalStart = startDate.add(monthsPassed, 'month').startOf('day');
      intervalEnd = intervalStart.add(1, 'month').subtract(1, 'second');
      break;
    }
    case 'yearly': {
      const yearsPassed = now.diff(startDate, 'year');
      intervalStart = startDate.add(yearsPassed, 'year').startOf('day');
      intervalEnd = intervalStart.add(1, 'year').subtract(1, 'second');
      break;
    }
    default:
      throw new Error(`Unsupported interval: ${task.interval}`);
  }

  // check for any completion within the current interval
  if (task.completions) {
    return task.completions.some(c => {
      const completedDate = dayjs(c.completedDate);
      return completedDate.isBetween(intervalStart, intervalEnd, null, '[]'); // inclusive
    });
  }

  return false;
}

interface updateRecurringTasksCategoryByParentListPayload {
  parentIds: number[];
  category: Category | undefined;
}

const recurringTasksSlice = createSlice({
  name: 'recurringTasks',
  initialState,
  reducers: {
    setRecurringTasks: (state, action: PayloadAction<RecurringTask[]>) => {
      let tasksToBeAdded = action.payload;
      tasksToBeAdded = tasksToBeAdded.map((task: RecurringTask) => {
        return {
          ...task,
          completed: isTaskCompletedInCurrentInterval(task),
          dueDate: getRecurringTaskDueDate(task).toISOString()
        };
      });
      state.recurringTasks = tasksToBeAdded.sort(sortTasks);
    },
    createRecurringTask: (state, action: PayloadAction<RecurringTask>) => {
      state.recurringTasks.push({
        ...action.payload,
        completed: isTaskCompletedInCurrentInterval(action.payload),
        dueDate: getRecurringTaskDueDate(action.payload).toISOString()
      });
      state.recurringTasks.sort(sortTasks);
    },
    updateRecurringTask: (state, action: PayloadAction<RecurringTask>) => {
      const index = state.recurringTasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.recurringTasks[index] = {
          ...action.payload,
          completed: isTaskCompletedInCurrentInterval(action.payload),
          dueDate: getRecurringTaskDueDate(action.payload).toISOString()
        };
      }
      state.recurringTasks.sort(sortTasks);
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
    updateRecurringTasksCategoryByParentList: (state, action: PayloadAction<updateRecurringTasksCategoryByParentListPayload>) => {
      const { parentIds, category } = action.payload;
      for (let i = 0; i < state.recurringTasks.length; i += 1) {
        if (state.recurringTasks[i].parentTaskId !== null) {
          if (parentIds.includes(state.recurringTasks[i].parentTaskId as number)) {
            state.recurringTasks[i].categoryId = category ? category.id : null;
            state.recurringTasks[i].category = category;
          }
        }
      }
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
  updateRecurringTasksCategoryByParentList,
  updateCategoryNameOfRecurringTasksByCategory,
  deleteRecurringTask,
  deleteRecurringTasksByCategory
} = recurringTasksSlice.actions;

export default recurringTasksSlice.reducer;
