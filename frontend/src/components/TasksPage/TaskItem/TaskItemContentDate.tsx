import * as React from 'react';
// icons
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
// dayjs
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// redux
import { useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
// types
import Task from '../../../interfaces/Task.interface';

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

// memoized selector to find a task by its ID
const selectTaskById = (id: number) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.find((task: Task) => task.id === id)
  }
);

interface TaskItemContentDateProps {
  taskId: number;
  spaceLeft?: boolean;
  taskDataForEventCard?: Task;
}

export default function TaskItemContentDate(props: TaskItemContentDateProps) {
  const { taskId, taskDataForEventCard } = props;
  const spaceLeft = props.spaceLeft || false;

  const localTask: Task = taskDataForEventCard ? taskDataForEventCard : useSelector(selectTaskById(taskId));

  const [ dateString, setDateString ] = React.useState<string>('');
  const [ color, setColor ] = React.useState<string>('');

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

    if (today.year() !== targetLocalDate.year()) {
      dateString += ', '+targetLocalDate.year();
    }
  
    if (localTask.completed) {
      color = '';
    }

    return { color, dateString };
  }

  React.useEffect(() => {
    const dueDateUTC: Dayjs = dayjs.utc(localTask.dueDate);
    const dueDateLocal: Dayjs = dueDateUTC.local();
    const dueDateStringAndColor = determineDateStringAndColor(dueDateLocal);
    setColor(dueDateStringAndColor.color);
    setDateString(dueDateStringAndColor.dateString);
  }, [localTask])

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
