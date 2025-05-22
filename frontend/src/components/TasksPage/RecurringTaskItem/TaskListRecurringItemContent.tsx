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
import { selectCategoryById } from '../../../store/selectors/categorySelectors';
// types
import RecurringTask from '../../../interfaces/RecurringTask.interface';
import Category from '../../../interfaces/Category.interface';
// components
import { convertEnergyToString, convertPriorityToString, convertTimeToMinutesString } from '../../common/propertyValueToString';
import ItemContentDate from '../../common/ItemContentDate';

interface TaskListItemContentProps {
  recurringTaskId: number;
}

export default function TaskListRecurringItemContent(props: TaskListItemContentProps) {
  // props
  const { recurringTaskId } = props;

  // local constants
  const localRecurringTask: RecurringTask = useSelector(selectRecurringTaskById(recurringTaskId)) as RecurringTask;
  const localCategory: Category | undefined = useSelector(selectCategoryById(localRecurringTask.categoryId));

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

          <ItemContentDate
            itemData={localRecurringTask}
            itemType="recurring"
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

          {localCategory &&
            <React.Fragment>
            <LocalOfferIcon sx={{
                height: '18px',
                width: '20px',
                marginBottom: '-4px',
                marginLeft: '8px'
              }} />{localCategory.name}
            </React.Fragment>
          }
        </Typography>
      }
    />
  )
}