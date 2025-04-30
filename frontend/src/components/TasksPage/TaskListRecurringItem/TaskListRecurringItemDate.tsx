import * as React from 'react';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import dayjs, { Dayjs } from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);
import { useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
import RecurringTask, { Interval } from '../../../interfaces/RecurringTask.interface';

// selector to get the tasks list from the state
const selectRecurringTasks = (state: any) => state.recurringTasks;

// memoized selector to find a task by its ID
const selectRecurringTaskById = (id: number) => createSelector(
  [selectRecurringTasks],
  (tasks) => {
    return tasks.recurringTasks.find((task: RecurringTask) => task.id === id)
  }
);

interface TaskListRecurringItemDateProps {
  recurringTaskId: number;
  spaceLeft?: boolean;
}

export default function TaskListRecurringItemDate(props: TaskListRecurringItemDateProps) {
  const { recurringTaskId } = props;
  const spaceLeft = props.spaceLeft || false;

  const localRecurringTask: RecurringTask = useSelector(selectRecurringTaskById(recurringTaskId));

  const [ dateString, setDateString ] = React.useState<string>('');
  const [ color, setColor ] = React.useState<string>('');

  function getNextDueDate(task: RecurringTask): Dayjs {
    const now = dayjs().startOf('day');
    let dueDate = dayjs(task.startDate); // do NOT need to convert to local time
  
    const unitMap: Record<Interval, dayjs.ManipulateType> = {
      daily: 'day',
      weekly: 'week',
      monthly: 'month',
      yearly: 'year',
    };
  
    const intervalUnit = unitMap[task.interval];
  
    while (dueDate.isBefore(now)) {
      dueDate = dueDate.add(1, intervalUnit);
    }
  
    return dueDate; // in local time
  }

  const determineDateStringAndColor = (targetLocalDate: Dayjs) => {
    const today: Dayjs = dayjs(); // local time "now"
    const diffInDays: number = targetLocalDate.startOf('day').diff(today.startOf('day'), 'day');
    let dateString = '';
    let color = '';
  
    if (diffInDays < 7) {
      if (diffInDays === -1) {
        dateString = 'Yesterday';
        color = '#ff7961';
      } else if (diffInDays < 0) {
        dateString = dayjs(targetLocalDate).format('MMM D');
        color = '#ff7961';
      } else if (diffInDays === 0) {
        dateString = 'Today';
        color = '#556cd6';
      } else if (diffInDays === 1) {
        dateString = 'Tommorrow';
        color = '#7986cb';
      } else {
        const dayName = dayjs(targetLocalDate).format('dddd');
        dateString = dayName;
      }
    } else {
      dateString = dayjs(targetLocalDate).format('MMM D');
    }

    if (localRecurringTask.completed) {
      color = '';
    }

    return { color, dateString };
  }

  React.useEffect(() => {
    const nextDueDate: Dayjs = getNextDueDate(localRecurringTask);

    const dueDateStringAndColor = determineDateStringAndColor(nextDueDate);
    setColor(dueDateStringAndColor.color);
    setDateString(dueDateStringAndColor.dateString);
  }, [localRecurringTask])

  return (
    <React.Fragment><span style={{ color: color }}>
      <CalendarTodayIcon sx={{
        height: '16px',
        width: '20px',
        marginBottom: '-3px',
        marginLeft: spaceLeft ? '4px' : '0px',
        mr: '2px'
      }} />{dateString}</span>
    </React.Fragment>
  )
}
