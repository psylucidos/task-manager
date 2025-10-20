import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { selectCompleteTasksByParentId, selectUncompleteTasksByParentId } from '@/redux/selectors/taskSelectors';
import { selectCompleteEventsByParentId, selectUncompleteEventsByParentId } from '@/redux/selectors/eventSelectors';
import { selectCompleteRecurringTasksByParentId, selectUncompleteRecurringTasksByParentId } from '@/redux/selectors/recuringTaskSelectors';
import Task from '@/types/Task.interface';
import Event from '@/types/Event.interface';
import RecurringTask from '@/types/RecurringTask.interface';

export interface ItemsListItem {
  type: 'task' | 'recurring' | 'event';
  data: Task | RecurringTask | Event;
}

export const useProjectItems = (parentTaskId: number | null) => {
  const uncompleteTasksSelector = useMemo(
    () => selectUncompleteTasksByParentId(parentTaskId),
    [parentTaskId]
  );
  const completeTasksSelector = useMemo(
    () => selectCompleteTasksByParentId(parentTaskId),
    [parentTaskId]
  );
  const uncompletedEventsSelector = useMemo(
    () => selectUncompleteEventsByParentId(parentTaskId),
    [parentTaskId]
  );
  const completedEventsSelector = useMemo(
    () => selectCompleteEventsByParentId(parentTaskId),
    [parentTaskId]
  );
  const uncompletedRecurringTasksSelector = useMemo(
    () => selectUncompleteRecurringTasksByParentId(parentTaskId),
    [parentTaskId]
  );
  const completedRecurringTasksSelector = useMemo(
    () => selectCompleteRecurringTasksByParentId(parentTaskId),
    [parentTaskId]
  );

  const uncompleteTasks = useSelector(uncompleteTasksSelector);
  const completeTasks = useSelector(completeTasksSelector);
  const uncompleteEvents = useSelector(uncompletedEventsSelector);
  const completeEvents = useSelector(completedEventsSelector);
  const uncompleteRecurringTasks = useSelector(uncompletedRecurringTasksSelector);
  const completeRecurringTasks = useSelector(completedRecurringTasksSelector);

  const buildItemLists = () => {
    const uncompleteFlatList: ItemsListItem[] = [];
    const completeFlatList: ItemsListItem[] = [];

    uncompleteTasks.forEach(task => uncompleteFlatList.push({ type: 'task', data: task }));
    completeTasks.forEach(task => completeFlatList.push({ type: 'task', data: task }));
    uncompleteEvents.forEach(event => uncompleteFlatList.push({ type: 'event', data: event }));
    completeEvents.forEach(event => completeFlatList.push({ type: 'event', data: event }));
    uncompleteRecurringTasks.forEach(item => uncompleteFlatList.push({ type: 'recurring', data: item }));
    completeRecurringTasks.forEach(item => completeFlatList.push({ type: 'recurring', data: item }));

    const extractDateFromItem = (item: ItemsListItem): string | null => {
      if (item.type === 'task') return (item.data as Task).dueDate;
      if (item.type === 'recurring') return (item.data as RecurringTask).dueDate || null;
      if (item.type === 'event') return (item.data as Event).startTime;
      return null;
    };

    const sortItems = (a: ItemsListItem, b: ItemsListItem) => {
      const aDueDateString = extractDateFromItem(a);
      const bDueDateString = extractDateFromItem(b);
      const aTime = aDueDateString ? new Date(aDueDateString).getTime() : 3000000000000;
      const bTime = bDueDateString ? new Date(bDueDateString).getTime() : 3000000000000;

      if (aTime === bTime) {
        const priorityDiff = b.data.priority - a.data.priority;
        if (priorityDiff === 0) {
          return a.data.title.localeCompare(b.data.title);
        }
        return priorityDiff;
      }
      return aTime - bTime;
    };

    return {
      uncompleteItems: uncompleteFlatList.sort(sortItems),
      completeItems: completeFlatList.sort(sortItems),
    };
  };

  return buildItemLists();
};