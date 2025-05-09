import * as React from 'react';
import {
  ListItemText,
  Typography,
} from '@mui/material';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import FlagIcon from '@mui/icons-material/Flag';
import NotesIcon from '@mui/icons-material/Notes';

import Task from '../../../interfaces/Task.interface';
import RecurringTask from '../../../interfaces/RecurringTask.interface';
import TaskListRecurringItemDate from './TaskListRecurringItemDate';

import { createSelector } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';

// selector to get the tasks list from the state
const selectRecurringTasks = (state: any) => state.recurringTasks;

// memoized selector to find a task by its ID
const selectRecurringTaskById = (id: number) => createSelector(
  [selectRecurringTasks],
  (tasks) => {
    return tasks.recurringTasks.find((task: RecurringTask) => task.id === id)
  }
);

interface TaskListItemContentProps {
  recurringTaskId: number;
}

export default function TaskListRecurringItemContent(props: TaskListItemContentProps) {
  const { recurringTaskId } = props;
  const localRecurringTask: RecurringTask = useSelector(selectRecurringTaskById(recurringTaskId));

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
      sx={{color: localRecurringTask.completed || localRecurringTask.permanentlyCompleted ? 'grey' : 'inherit'}}
      primary={localRecurringTask.title}
      secondary={
        <Typography
          variant={'caption'}
          sx={{color: localRecurringTask.completed || localRecurringTask.permanentlyCompleted ? 'grey' : '#9e9e9e'}}
        >
          { localRecurringTask.description &&
            <NotesIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: '4px',
              mr: '4px'
            }}/>
          }

          <TaskListRecurringItemDate
            spaceLeft={!!localRecurringTask.description}
            recurringTaskId={localRecurringTask.id}
          />

          {/* task info icons */}
          <FlagIcon sx={{
            height: '18px',
            width: '20px',
            marginBottom: '-4px',
            marginLeft: '4px'
          }} />{computePriorityToString(localRecurringTask.priority)} 

          <ElectricBoltIcon sx={{
            height: '18px',
            width: '20px',
            marginBottom: '-4px',
            marginLeft: '4px'
          }} />{computeEnergyToString(localRecurringTask.energy)} 

          <AccessAlarmIcon sx={{
            height: '18px',
            width: '20px',
            marginBottom: '-4px',
            marginLeft: '8px'
          }} />{computeTimeToMinutes(localRecurringTask.time)}

          {localRecurringTask.category &&
            <React.Fragment>
            <LocalOfferIcon sx={{
                height: '18px',
                width: '20px',
                marginBottom: '-4px',
                marginLeft: '8px'
              }} />{localRecurringTask.category?.name}
            </React.Fragment>
          }
        </Typography>
      }
    />
  )
}