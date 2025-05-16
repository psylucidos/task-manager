import * as React from 'react';
// mui
import {
  ListItemText,
  Typography,
} from '@mui/material';
// icons
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import FlagIcon from '@mui/icons-material/Flag';
import NotesIcon from '@mui/icons-material/Notes';
// redux
import { useSelector } from 'react-redux';
import { selectRecurringTaskById } from '../../../store/selectors/recuringTaskSelectors';
// types
import RecurringTask from '../../../interfaces/RecurringTask.interface';
// components
import TaskListRecurringItemDate from './TaskListRecurringItemDate';
import { convertEnergyToString, convertPriorityToString, convertTimeToMinutesString } from '../../common/propertyValueToString';

interface TaskListItemContentProps {
  recurringTaskId: number;
}

export default function TaskListRecurringItemContent(props: TaskListItemContentProps) {
  // props
  const { recurringTaskId } = props;

  // local constants
  const localRecurringTask: RecurringTask = useSelector(selectRecurringTaskById(recurringTaskId)) as RecurringTask;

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
          }} />{convertPriorityToString(localRecurringTask.priority)} 

          <ElectricBoltIcon sx={{
            height: '18px',
            width: '20px',
            marginBottom: '-4px',
            marginLeft: '4px'
          }} />{convertEnergyToString(localRecurringTask.energy)} 

          <AccessAlarmIcon sx={{
            height: '18px',
            width: '20px',
            marginBottom: '-4px',
            marginLeft: '8px'
          }} />{convertTimeToMinutesString(localRecurringTask.time)}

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