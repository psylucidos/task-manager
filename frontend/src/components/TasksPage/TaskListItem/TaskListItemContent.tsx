import * as React from 'react';
import {
  ListItemText,
  Typography,
} from '@mui/material';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import FlagIcon from '@mui/icons-material/Flag';
import NotesIcon from '@mui/icons-material/Notes';

import Task from '../../../interfaces/Task.interface';
import TaskListItemDate from './TaskListItemDate';

interface TaskListItemContentProps {
  task: Task;
  subtasks: Task[];
}

export default function TaskListItemContent(props: TaskListItemContentProps) {
  const localTask = props.task;
  const localSubtasks = props.subtasks;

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
          fontSize={'small'}
          sx={{color: localTask.completed ? 'grey' : '#9e9e9e'}}
        >
          {
            localSubtasks.length > 0 ? // if there are subtasks display subtasks fraction
              <React.Fragment>
                <SubdirectoryArrowRightIcon
                  sx={{ height: '18px', width: '18px', marginBottom: '-4px' }}
                />{`${localSubtasks.filter((task: Task) => task.completed).length}/${localSubtasks.length}`}
              </React.Fragment>
            :
              ''
          }

          { localTask.description &&
            <NotesIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: localSubtasks.length > 0 ? '8px' : '',
              mr: '4px'
            }}/>
          }

          {
            localTask.dueDate ? // if the task has a due date show the due date
              <TaskListItemDate
                spaceLeft={false}
                ISOString={localTask.dueDate}
                completed={localTask.completed}
              />
            :
              ''
          }

          {/* task info icons */}
          <FlagIcon sx={{
            height: '18px',
            width: '20px',
            color: localTask.priority,
            marginBottom: '-4px',
            marginLeft: localSubtasks.length > 0 || localTask.dueDate ? '8px' : ''
          }} />{computePriorityToString(localTask.priority)} 

          <ElectricBoltIcon sx={{
            height: '18px',
            width: '20px',
            color: localTask.energy,
            marginBottom: '-4px',
            marginLeft: '8px'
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