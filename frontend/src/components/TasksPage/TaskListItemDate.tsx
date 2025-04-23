import * as React from 'react';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

interface TaskListItemDateProps {
  ISOString: string;
  spaceLeft?: boolean;
  completed?: boolean;
}

export default function TaskListItemDate(props: TaskListItemDateProps) {
  const { ISOString } = props;
  const spaceLeft = props.spaceLeft || false;
  const completed = props.completed || false;
  const [ YYYY, MM, DD ] = ISOString.split('-');

  const dueDate: number = new Date(ISOString).getTime();
  let nowDateWithTimezone: Date = new Date();
  nowDateWithTimezone.setHours(nowDateWithTimezone.getHours() + 10); // AEST time zone
  const nowDate: number = new Date(nowDateWithTimezone.toISOString().split('T')[0]).getTime();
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
      const now = new Date();
      const daysFromNow = new Date();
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
      }} />{dateString}</span>
    </React.Fragment>
  )
}
