import * as React from 'react';
// mui
import {
  ListItemText,
  Typography,
} from '@mui/material';
// icons
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import FlagIcon from '@mui/icons-material/Flag';
import NotesIcon from '@mui/icons-material/Notes';
// redux
import { createSelector } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';
// types
import Event from '../../../interfaces/Event.interface';
import Task from '../../../interfaces/Task.interface';
import RecurringTask from '../../../interfaces/RecurringTask.interface';
// components
import TaskItemContentDate from './TaskItemContentDate';

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

// memoized selector to find a task by its ID
const selectTaskById = (id: number) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.find((task: Task) => task.id === id)
  }
);

const selectRecurringTasks = (state: any) => state.recurringTasks;

const selectRecurringTasksByParentId = (parentTaskId: number | null) => createSelector(
  [selectRecurringTasks],
  (recurringTasks) => {
    return recurringTasks.recurringTasks.filter((task: RecurringTask) => {
      return task.parentTaskId === parentTaskId;
    })
  }
);

const selectTasksByParentId = (parentTaskId: number | null) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.filter((task: Task) => {
      return task.parentTaskId === parentTaskId;
    })
  }
);

const selectEvents = (state: any) => state.events;

const selectEventsByParentId = (parentTaskId: number | null) => createSelector(
  [selectEvents],
  (events) => {
    return events.events.filter((event: Task) => {
      return event.parentTaskId === parentTaskId;
    })
  }
);

interface TaskListItemContentProps {
  taskId: number;
}

export default function TaskItemContent(props: TaskListItemContentProps) {
  const { taskId } = props;
  const localTask: Task = useSelector(selectTaskById(taskId));
  const localSubtasks: Task[] = useSelector(selectTasksByParentId(localTask.id));
  const localEvents: Event[] = useSelector(selectEventsByParentId(localTask.id));
  const localRecurringTasks: RecurringTask[] = useSelector(selectRecurringTasksByParentId(localTask.id));

  const completedFilter = (item: Task | Event | RecurringTask) => {
    return item.completed;
  }

  const completedItemsCount =
    localSubtasks.filter(completedFilter).length +
    localEvents.filter(completedFilter).length +
    localRecurringTasks.filter((task: RecurringTask) => task.permanentlyCompleted).length;
  const totalItemsCount = localSubtasks.length + localEvents.length + localRecurringTasks.length;

  const computeTimeToMinutes = (time: number): string => {
    return {
      1: '5m',
      2: '15m',
      3: '30m',
      4: '1h',
      5: '2h+'
    }[time] || '?m';
  }

  const computeEnergyToString = (energy: number): string => {
    return {
      1: 'Effortless',
      2: 'Low',
      3: 'Some',
      4: 'Normal',
      5: 'High'
    }[energy] || '?m';
  }

  const computePriorityToString = (priority: number): string => {
    return {
      1: 'Optional',
      2: 'Low',
      3: 'Medium',
      4: 'High',
      5: 'Critical'
    }[priority] || '?m';
  }

  return (
    <ListItemText
      sx={{color: localTask.completed ? 'grey' : 'inherit'}}
      primary={localTask.title}
      secondary={
        <Typography
          variant={'caption'}
          sx={{color: localTask.completed ? 'grey' : '#9e9e9e'}}
        >
          { totalItemsCount > 0 && // if there are subtasks display subtasks fraction
            <React.Fragment>
              <SubdirectoryArrowRightIcon
                sx={{ height: '18px', width: '18px', marginBottom: '-4px' }}
              />{`${completedItemsCount}/${totalItemsCount}`}
            </React.Fragment>
          }

          { localTask.description &&
            <NotesIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: totalItemsCount > 0 ? '4px' : '',
              mr: '4px'
            }}/>
          }

          { localTask.dueDate &&
            <TaskItemContentDate
              spaceLeft={totalItemsCount > 0 || !!localTask.description}
              taskId={localTask.id}
            />
          }

          {/* task info icons */}
          <FlagIcon sx={{
            height: '18px',
            width: '20px',
            color: localTask.priority,
            marginBottom: '-4px',
            marginLeft: localSubtasks.length > 0 || localTask.description || localTask.dueDate ? '4px' : ''
          }} />{computePriorityToString(localTask.priority)} 

          <ElectricBoltIcon sx={{
            height: '18px',
            width: '20px',
            color: localTask.energy,
            marginBottom: '-4px',
            marginLeft: '4px'
          }} />{computeEnergyToString(localTask.energy)} 

          <AccessAlarmIcon sx={{
            height: '18px',
            width: '20px',
            color: localTask.time,
            marginBottom: '-4px',
            marginLeft: '8px'
          }} />{computeTimeToMinutes(localTask.time)}

          {localTask.category &&
            <React.Fragment>
            <LocalOfferIcon sx={{
                height: '18px',
                width: '20px',
                marginBottom: '-4px',
                marginLeft: '8px'
              }} />{localTask.category?.name}
            </React.Fragment>
          }
        </Typography>
      }
    />
  )
}