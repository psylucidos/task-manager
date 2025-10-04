import React from 'react';
import { List, Text } from 'react-native-paper';
// redux
import { useSelector } from 'react-redux';
import { selectCompleteTasksByParentId, selectTaskById, selectUncompleteTasksByParentId } from '../../redux/selectors/taskSelectors';
import { selectCompleteEventsByParentId, selectUncompleteEventsByParentId } from '../../redux/selectors/eventSelectors';
import { selectCompleteRecurringTasksByParentId, selectUncompleteRecurringTasksByParentId } from '../../redux/selectors/recuringTaskSelectors';
// types
import RecurringTask from '../../types/RecurringTask.interface';
import Task from '../../types/Task.interface';
import Event from '../../types/Event.interface';
import TaskItem from './items/TaskItem';
import EventItem from './items/EventItem';
import RecurringTaskItem from './items/RecurringTaskItem';

interface ItemsListProps {
  padding: number;
  parentTaskId: number | null;
}

interface ItemsListItem {
  type: 'task' | 'recurring' | 'event';
  data: Task | RecurringTask | Event;
}

export default function ItemsList(props: ItemsListProps) {
  const inheritedPadding: number = props.padding;
  const localParentTaskId: number | null = props.parentTaskId;

  // get tasks from Redux store
  const selectParentTask = localParentTaskId
    ? selectTaskById(localParentTaskId)
    : () => null;
  const parentTaskRaw = useSelector(selectParentTask);
  const localParentTask: Task | null = parentTaskRaw ?? null;

  const uncompleteTasksSelector = React.useMemo(
    () => selectUncompleteTasksByParentId(localParentTaskId),
    [localParentTaskId]
  );
  const localUncompletedTasks = useSelector(uncompleteTasksSelector);
  const completeTasksSelector = React.useMemo(
    () => selectCompleteTasksByParentId(localParentTaskId),
    [localParentTaskId]
  );
  const localCompletedTasks: Task[] = useSelector(completeTasksSelector);

  const uncompletedEventsSelector = React.useMemo(
    () => selectUncompleteEventsByParentId(localParentTaskId),
    [localParentTaskId]
  );
  const localUncompletedEvents: Event[] = useSelector(uncompletedEventsSelector);
  const completedEventsSelector = React.useMemo(
    () => selectCompleteEventsByParentId(localParentTaskId),
    [localParentTaskId]
  );
  const localCompletedEvents: Event[] = useSelector(completedEventsSelector);

  const uncompletedRecurringTasksSelector = React.useMemo(
    () => selectUncompleteRecurringTasksByParentId(localParentTaskId),
    [localParentTaskId]
  );
  const localUncompleteRecurringTasks: RecurringTask[] = useSelector(uncompletedRecurringTasksSelector);
  const completedRecurringTasksSelector = React.useMemo(
    () => selectCompleteRecurringTasksByParentId(localParentTaskId),
    [localParentTaskId]
  );
  const localCompleteRecurringTasks: RecurringTask[] = useSelector(completedRecurringTasksSelector);

  // local state for managing whether completed subtasks are shown, set to true if the parent task is completed
  const [ showCompletedSubtasks, setShowCompletedSubtasks ] = React.useState<boolean>(localParentTask ? localParentTask.completed : false);

  // add task dialog
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);

  const openAddDialog = () => setAddTaskDialogStatus(true);
  const closeAddDialog = () => setAddTaskDialogStatus(false);

  // add recurring task dialog
  const [ addRecurringTaskDialogStatus, setAddRecurringTaskDialogStatus ] = React.useState(false);

  const openAddRecurringDialog = () => setAddRecurringTaskDialogStatus(true);
  const closeAddRecurringDialog = () => setAddRecurringTaskDialogStatus(false);

  // add event dialog
  const [ addEventDialogStatus, setAddEventDialogStatus ] = React.useState(false);

  const openEventDialog = () => setAddEventDialogStatus(true);
  const closeEventDialog = () => setAddEventDialogStatus(false);

  const buildTaskLists = () => {
    const uncompleteFlatList: ItemsListItem[] = [];
    const completeFlatList: ItemsListItem[] = [];

    for (let i = 0; i < localUncompletedTasks.length; i += 1) {
      uncompleteFlatList.push({ type: 'task', data: localUncompletedTasks[i], });
    }

    for (let i = 0; i < localCompletedTasks.length; i += 1) {
      completeFlatList.push({ type: 'task', data: localCompletedTasks[i], });
    }

    for (let i = 0; i < localUncompletedEvents.length; i += 1) {
      uncompleteFlatList.push({ type: 'event', data: localUncompletedEvents[i], });
    }

    for (let i = 0; i < localCompletedEvents.length; i += 1) {
      completeFlatList.push({ type: 'event', data: localCompletedEvents[i], });
    }

    for (let i = 0; i < localUncompleteRecurringTasks.length; i += 1) {
      uncompleteFlatList.push({ type: 'recurring', data: localUncompleteRecurringTasks[i], });
    }

    for (let i = 0; i < localCompleteRecurringTasks.length; i += 1) {
      completeFlatList.push({ type: 'recurring', data: localCompleteRecurringTasks[i], });
    }

    const extractDateFromItem = (item: ItemsListItem): string | null => {
      if (item.type === 'task') return (item.data as Task).dueDate;
      if (item.type === 'recurring') return (item.data as RecurringTask).dueDate || null;
      if (item.type === 'event') return (item.data as Event).startTime;
      return null;
    }

    const sortItems = (a: ItemsListItem, b: ItemsListItem) => {
      let aDueDateString: string | null = extractDateFromItem(a);
      let bDueDateString: string | null = extractDateFromItem(b);
      let aTime = aDueDateString ? new Date(aDueDateString).getTime() : 3000000000000;
      let bTime = bDueDateString ? new Date(bDueDateString).getTime() : 3000000000000;

      if (aTime === bTime) { // if both have the same due date
        const priorityDiff: number = b.data.priority - a.data.priority;
        
        if (priorityDiff === 0) {
          return a.data.title.localeCompare(b.data.title); // sort alphabetically
        } else {
          return priorityDiff; // sort by priority
        }
      } else {
        return aTime - bTime; // sort by due date
      }
    };

    const sortedUncompleteList = [...uncompleteFlatList].sort(sortItems);
    const sortedCompleteList = [...completeFlatList].sort(sortItems);

    return {
      sortedUncompleteList,
      sortedCompleteList,
    }
  }

  // sorted complete and uncomplete item list
  const { sortedUncompleteList, sortedCompleteList } = buildTaskLists();
  const uncompleteTaskListItems = sortedUncompleteList;
  const completeTaskListItems = sortedCompleteList;

  return (
    <List.Section>
      { uncompleteTaskListItems.map((item: ItemsListItem, index: number) => {
        if (item.type === 'task') {
          return (
            <TaskItem
              key={index}
              taskId={item.data.id}
              padding={inheritedPadding}
              parentTaskId={localParentTaskId}
            />
          );
        } else if (item.type === 'event') {
          return (
            <EventItem
              key={index}
              eventId={item.data.id}
              padding={inheritedPadding}
              parentTaskId={localParentTaskId}
            />
          );
        } else if (item.type === 'recurring') {
          return (
            <RecurringTaskItem
              key={index}
              recurringTaskId={item.data.id}
              padding={inheritedPadding}
              parentTaskId={localParentTaskId}
            />
          );
        }
      })}
    </List.Section>
  )
}