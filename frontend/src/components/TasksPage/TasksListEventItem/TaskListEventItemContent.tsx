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

interface TaskListEventItemContentProps {
  event: Event;
}

export default function TaskListEventItemContent(props: TaskListEventItemContentProps) {
  const localEvent = props.event;
  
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
            ISOString={localEvent.startTime}
            completed={localEvent.completed}
          />

          {/* task info icons */}
          <FlagIcon sx={{
            height: '18px',
            width: '20px',
            color: localEvent.priority,
            marginBottom: '-4px',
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