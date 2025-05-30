import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../store';
import RecurringTask from '../../interfaces/RecurringTask.interface';

const selectRecurringTasks = (state: RootState) => state.recurringTasks;

export const selectAllRecurringTasks = () => createSelector(
  [selectRecurringTasks],
  (tasks) => {
    return tasks.recurringTasks;
  }
);

export const selectRecurringTaskById = (id: number) => createSelector(
  [selectRecurringTasks],
  (tasks) => {
    return tasks.recurringTasks.find((task: RecurringTask) => task.id === id);
  }
);

export const selectRecurringTasksByParentId = (parentTaskId: number | null) => createSelector(
  [selectRecurringTasks],
  (recurringTasks) => {
    return recurringTasks.recurringTasks.filter((task: RecurringTask) => task.parentTaskId === parentTaskId)
  }
);

export const selectUncompleteRecurringTasksByParentId = (parentTaskId: number | null) => createSelector(
  [selectRecurringTasks],
  (recurringTasks) => {
    return recurringTasks.recurringTasks.filter((task: RecurringTask) => {
      return task.parentTaskId === parentTaskId && task.permanentlyCompleted === false;
    })
  }
);

export const selectUncompleteRecurringTasks = () => createSelector(
  [selectRecurringTasks],
  (recurringTasks) => {
    return recurringTasks.recurringTasks.filter((task: RecurringTask) => {
      return task.permanentlyCompleted === false;
    })
  }
);

export const selectCompleteRecurringTasksByParentId = (parentTaskId: number | null) => createSelector(
  [selectRecurringTasks],
  (recurringTasks) => {
    return recurringTasks.recurringTasks.filter((task: RecurringTask) => {
      return task.parentTaskId === parentTaskId && task.permanentlyCompleted === true;
    })
  }
);

export const selectCompleteRecurringTasks = () => createSelector(
  [selectRecurringTasks],
  (recurringTasks) => {
    return recurringTasks.recurringTasks.filter((task: RecurringTask) => {
      return task.permanentlyCompleted === true;
    })
  }
);
