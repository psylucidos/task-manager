import * as React from 'react';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { getTimezoneCurrentDate } from '../../../utils';

interface TaskListItemDateProps {
  ISOString: string;
  spaceLeft?: boolean;
  completed?: boolean;
}

export default function TaskListEventItemDateAndTime(props: TaskListItemDateProps) {
  const { ISOString } = props;
  const spaceLeft = props.spaceLeft || false;
  const completed = props.completed || false;
  const [ YYYY, MM, DD ] = ISOString.split('-');

  const dueDate: number = new Date(ISOString).getTime();
  let nowDateWithTimezone: Date = getTimezoneCurrentDate();
  const nowDate: number = nowDateWithTimezone.getTime();
  const difference: number = dueDate - nowDate;
  const daysDifference: number = Math.floor(difference / (1000 * 60 * 60 * 24));

  const getDayName = (date: Date): string => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  };
  
  let dateString = '';
  let color = '';

  if (daysDifference < 7) {
    if (daysDifference === -1) {
      dateString = 'Yesterday';
      color = '#ff7961';
    } else if (daysDifference < 0) {
      dateString = `${DD}/${MM}/${YYYY}`;
      color = '#ff7961';
    } else if (daysDifference === 0) {
      dateString = 'Today';
      color = '#556cd6';
    } else if (daysDifference === 1) {
      dateString = 'Tommorrow';
      color = '#7986cb';
    } else {
      const now: Date = getTimezoneCurrentDate();
      const daysFromNow: Date = getTimezoneCurrentDate();
      daysFromNow.setDate(now.getDate() + daysDifference);

      const dayName = getDayName(daysFromNow);
      dateString = dayName;
    }
  } else {
    dateString = `${DD}/${MM}/${YYYY}`;
  }

  if (completed) {
    color = '';
  }

  return (
    <React.Fragment><span style={{ color: color }}>
      <CalendarTodayIcon sx={{
        height: '16px',
        width: '20px',
        marginBottom: '-3px',
        marginLeft: spaceLeft ? '8px' : '0px',
        mr: '4px'
      }} />{ISOString.split('T')[0]} - {ISOString.split('T')[1].split('.')[0]}</span>
    </React.Fragment>
  )
}
