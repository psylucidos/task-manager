import * as React from 'react';
// icons
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
// redux
import { createSelector } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';
// dayjs
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// types
import Event from '../../../interfaces/Event.interface';

// selector to get the tasks list from the state
const selectEvents = (state: any) => state.events;

// memoized selector to find a task by its ID
const selectEventById = (id: number) => createSelector(
  [selectEvents],
  (events) => {
    return events.events.find((event: Event) => event.id === id)
  }
);

interface EventItemDateAndTimeProps {
  eventId: number;
  eventDataForTodoCard?: Event;
}

export default function EventItemDateAndTime(props: EventItemDateAndTimeProps) {
  const { eventId, eventDataForTodoCard } = props;
  const localEvent: Event = eventDataForTodoCard ? eventDataForTodoCard : useSelector(selectEventById(eventId));

  const [ dateTimeString, setDateTimeString ] = React.useState<string>('');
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
  
    if (localEvent.completed) {
      color = '';
    }

    return { color, dateString };
  }

  const isFullDaySpan = (start: dayjs.Dayjs, end: dayjs.Dayjs): boolean => {
    return start.isSame(start.startOf('day')) &&
           end.isSame(start.endOf('day'));
  };

  React.useEffect(() => {
    const startDateUTC: Dayjs = dayjs.utc(localEvent.startTime);
    const endDateUTC: Dayjs = dayjs.utc(localEvent.endTime);
    const startDateLocal: Dayjs = startDateUTC.local();
    const endDateLocal: Dayjs = endDateUTC.local();

    if (startDateLocal.isSame(endDateLocal, 'day')) {
      const dateStringAndColor = determineDateStringAndColor(startDateLocal);
      setColor(dateStringAndColor.color);

      if (isFullDaySpan(startDateLocal, endDateLocal)) {
        setDateTimeString(dateStringAndColor.dateString);
      } else {
        setDateTimeString(`${dateStringAndColor.dateString} ${startDateLocal.format('HH:mm')} - ${endDateLocal.format('HH:mm')}`);
      }
    } else {
      const startStringAndColor = determineDateStringAndColor(startDateLocal);
      const endStringAndColor = determineDateStringAndColor(endDateLocal);
      setColor(startStringAndColor.color);
      setDateTimeString(`${startStringAndColor.dateString} ${startDateLocal.format('HH:mm')} - ${endStringAndColor.dateString} ${endDateLocal.format('HH:mm')}`);
    }
  }, [localEvent]);

  return (
    <React.Fragment><span style={{ color: color }}>
      <CalendarTodayIcon sx={{
        height: '16px',
        width: '20px',
        marginBottom: '-3px',
        marginLeft: '0px',
        mr: '2px'
      }} />{dateTimeString}</span>
    </React.Fragment>
  )
}
