import * as React from 'react';
import {
  ListItemText,
  Typography,
} from '@mui/material';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import FlagIcon from '@mui/icons-material/Flag';
import NotesIcon from '@mui/icons-material/Notes';

import Event from '../../../interfaces/Event.interface';
import TaskListEventItemDateAndTime from './TaskListEventItemDateAndTime';
import { createSelector } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';

// selector to get the tasks list from the state
const selectEvents = (state: any) => state.events;

// memoized selector to find a task by its ID
const selectEventById = (id: number) => createSelector(
  [selectEvents],
  (events) => {
    return events.events.find((event: Event) => event.id === id)
  }
);

interface TaskListEventItemContentProps {
  eventId: number;
}

export default function TaskListEventItemContent(props: TaskListEventItemContentProps) {
  const { eventId } = props;
  const localEvent: Event = useSelector(selectEventById(eventId));
  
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
      sx={{color: localEvent.completed ? 'grey' : 'inherit'}}
      primary={localEvent.title}
      secondary={
        <Typography
          fontSize={'small'}
          sx={{color: localEvent.completed ? 'grey' : '#9e9e9e'}}
        >
          { localEvent.description &&
            <NotesIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: '8px',
              mr: '4px'
            }}/>
          }

          <TaskListEventItemDateAndTime
            spaceLeft={!!localEvent.description}
            eventId={localEvent.id}
          />

          {/* task info icons */}
          <FlagIcon sx={{
            height: '18px',
            width: '20px',
            color: localEvent.priority,
            marginBottom: '-4px',
            marginLeft: '8px'
          }} />{computePriorityToString(localEvent.priority)} 

          {localEvent.category &&
            <React.Fragment>
            <LocalOfferIcon sx={{
                height: '18px',
                width: '20px',
                marginBottom: '-4px',
                marginLeft: '8px'
              }} />{localEvent.category?.name}
            </React.Fragment>
          }
        </Typography>
      }
    />
  )
}