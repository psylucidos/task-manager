import * as React from 'react';
// mui
import {
  ListItemText,
  Typography,
} from '@mui/material';
// icons
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import FlagIcon from '@mui/icons-material/Flag';
import NotesIcon from '@mui/icons-material/Notes';
// redux
import { createSelector } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';
// types
import Event from '../../../interfaces/Event.interface';
// components
import EventItemDateAndTime from './EventItemContentDateAndTime';

// selector to get the tasks list from the state
const selectEvents = (state: any) => state.events;

// memoized selector to find a task by its ID
const selectEventById = (id: number) => createSelector(
  [selectEvents],
  (events) => {
    return events.events.find((event: Event) => event.id === id)
  }
);

interface EventItemContentProps {
  eventId: number;
}

export default function EventItemContent(props: EventItemContentProps) {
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
          variant={'caption'}
          sx={{color: localEvent.completed ? 'grey' : '#9e9e9e'}}
        >
          { localEvent.description &&
            <NotesIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              mr: '4px'
            }}/>
          }

          <EventItemDateAndTime
            eventId={localEvent.id}
          />

          {/* task info icons */}
          <FlagIcon sx={{
            height: '18px',
            width: '20px',
            color: localEvent.priority,
            marginBottom: '-4px',
            ml: '4px'
          }} />{computePriorityToString(localEvent.priority)} 

          {localEvent.category &&
            <React.Fragment>
              <LocalOfferIcon sx={{
                  height: '18px',
                  width: '20px',
                  marginBottom: '-4px',
                  ml: '6px'
                }} />{localEvent.category?.name}
            </React.Fragment>
          }
        </Typography>
      }
    />
  )
}