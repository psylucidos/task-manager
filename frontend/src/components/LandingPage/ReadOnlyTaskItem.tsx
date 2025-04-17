import * as React from 'react';
import Typography from '@mui/material/Typography';
import {
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FlagIcon from '@mui/icons-material/Flag';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';

// Types for the props
interface ReadOnlyTaskItemProps {
  title: string;
  completed: boolean;
  dueDate?: string;
  priority: 'Low' | 'Medium' | 'High';
  energy: 'Low' | 'Medium' | 'High';
  time: string;
  category?: string;
  subtasksCompleted: number;
  totalSubtasks: number;
}

export default function ReadOnlyTaskItem ({
  title,
  completed,
  dueDate,
  priority,
  energy,
  time,
  category,
  subtasksCompleted,
  totalSubtasks
}: ReadOnlyTaskItemProps) {
  return (
    <ListItem sx={{ pl: 2 }}>
      <ListItemIcon sx={{ minWidth: 36 }}>
        <KeyboardArrowRightIcon />
      </ListItemIcon>
      <ListItemText
        primary={
          <Typography sx={{ color: completed ? 'grey' : 'lightgrey' }}>{title}</Typography>
        }
        secondary={
          <Typography fontSize="small" sx={{ color: completed ? 'grey' : 'lightgrey' }}>
            {totalSubtasks > 0 && (
              <>
                <SubdirectoryArrowRightIcon
                  sx={{ height: 18, width: 18, mb: '-4px' }}
                />{' '}
                {`${subtasksCompleted}/${totalSubtasks}`}
              </>
            )}
            {dueDate && (
              <>
                <CalendarTodayIcon
                  sx={{ height: 16, width: 16, mb: '-3px', ml: 1 }}
                />{' '}
                {dueDate}
              </>
            )}
            <FlagIcon sx={{ height: 18, width: 18, mb: '-4px', ml: 1 }} /> {priority}
            <ElectricBoltIcon sx={{ height: 18, width: 18, mb: '-4px', ml: 1 }} /> {energy}
            <AccessAlarmIcon sx={{ height: 18, width: 18, mb: '-4px', ml: 1 }} /> {time}
            {category && (
              <>
                <LocalOfferIcon
                  sx={{ height: 18, width: 18, mb: '-4px', ml: 1 }}
                />{' '}
                {category}
              </>
            )}
          </Typography>
        }
      />
    </ListItem>
  );
}