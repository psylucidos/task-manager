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
import Project from '../../interfaces/Project.interface';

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

  if (task.interval !== 'daily' && now.isSame(task.startDate)) {
    while (dueDate.isSameOrBefore(now)) {
      dueDate = dueDate.add(1, intervalUnit);
    }
  } else {
    while (dueDate.isBefore(now)) {
      dueDate = dueDate.add(1, intervalUnit);
    }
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
      const weeksPassed = now.diff(startDate.add(1, 'day'), 'week');
      const dateOfEndOfLastInterval = startDate.add(weeksPassed, 'week');

      if (dateOfEndOfLastInterval.isSame(startDate)) {
        intervalStart = dateOfEndOfLastInterval;
        intervalEnd = intervalStart.add(1, 'week').endOf('day');
      } else {
        intervalStart = dateOfEndOfLastInterval.add(1, 'day');
        intervalEnd = intervalStart.add(1, 'week').subtract(1, 'day').endOf('day');
      }
      break;
    }
    case 'monthly': {
      const monthsPassed = now.diff(startDate.add(1, 'day'), 'month');
      const dateOfEndOfLastInterval = startDate.add(monthsPassed, 'month');

      if (dateOfEndOfLastInterval.isSame(startDate)) {
        intervalStart = dateOfEndOfLastInterval;
        intervalEnd = intervalStart.add(1, 'month').endOf('day');
      } else {
        intervalStart = dateOfEndOfLastInterval.add(1, 'day');
        intervalEnd = intervalStart.add(1, 'month').subtract(1, 'day').endOf('day');
      }
      break;
    }
    case 'yearly': {
      const yearsPassed = now.diff(startDate.add(1, 'day'), 'year');
      const dateOfEndOfLastInterval = startDate.add(yearsPassed, 'year');

      if (dateOfEndOfLastInterval.isSame(startDate)) {
        intervalStart = dateOfEndOfLastInterval;
        intervalEnd = intervalStart.add(1, 'year').endOf('day');
      } else {
        intervalStart = dateOfEndOfLastInterval.add(1, 'day');
        intervalEnd = intervalStart.add(1, 'year').subtract(1, 'day').endOf('day');
      }
      break;
    }
    default: {
      throw new Error(`Unsupported interval: ${task.interval}`);
    }
  }

  // check for any completion within the current interval
  if (task.completions) {
    return task.completions.some(c => {
      const completedDate = dayjs.utc(c.completedDate).local();
      return completedDate.isBetween(intervalStart, intervalEnd, null, '[]'); // inclusive
    });
  }

  return false;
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
    deleteRecurringTask: (state, action: PayloadAction<number>) => {
      state.recurringTasks = state.recurringTasks.filter((recurringTask: RecurringTask) => recurringTask.id !== action.payload);
    },
    clearExcuse(state, action: PayloadAction<number>) {
      state.recurringTasks = state.recurringTasks
        .map((recurringTask) =>
          recurringTask.id === action.payload ? {
            ...recurringTask,
            excused: false,
            excuseExpiresAt: null,
          } : recurringTask
        );
    },
  },
});

export const {
  setRecurringTasks,
  createRecurringTask,
  updateRecurringTask,
  deleteRecurringTask,
  clearExcuse,
} = recurringTasksSlice.actions;

export default recurringTasksSlice.reducer;
