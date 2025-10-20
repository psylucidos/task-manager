import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { clearExcuse as clearTaskExcuse } from '@/redux/slices/tasksSlice';
import { clearExcuse as clearEventExcuse } from '@/redux/slices/eventsSlice';
import { clearExcuse as clearRecurringTaskExcuse } from '@/redux/slices/recurringTaskSlice';

export const useExcuseTimeouts = () => {
  const dispatch = useDispatch();
  const taskTimersRef = useRef<Record<number, NodeJS.Timeout>>({});
  const eventTimersRef = useRef<Record<number, NodeJS.Timeout>>({});
  const recurringTimersRef = useRef<Record<number, NodeJS.Timeout>>({});

  const setExcuseTimeout = (item: any, type: 'task' | 'event' | 'recurring') => {
    if (item.excused && item.excuseExpiresAt && !item.completed) {
      const expiresAt = new Date(item.excuseExpiresAt).getTime();
      const now = Date.now();
      const delay = expiresAt - now;

      if (delay >= 2147483647) {
        return;
      }

      if (delay > 0) {
        switch (type) {
          case 'task':
            taskTimersRef.current[item.id] = setTimeout(() => {
              dispatch(clearTaskExcuse(item.id));
              delete taskTimersRef.current[item.id];
            }, delay);
            break;
          case 'event':
            eventTimersRef.current[item.id] = setTimeout(() => {
              dispatch(clearEventExcuse(item.id));
              delete eventTimersRef.current[item.id];
            }, delay);
            break;
          case 'recurring':
            recurringTimersRef.current[item.id] = setTimeout(() => {
              dispatch(clearRecurringTaskExcuse(item.id));
              delete recurringTimersRef.current[item.id];
            }, delay);
            break;
        }
      }
    }
  };

  const clearAllTimeouts = () => {
    Object.values(taskTimersRef.current).forEach(clearTimeout);
    Object.values(eventTimersRef.current).forEach(clearTimeout);
    Object.values(recurringTimersRef.current).forEach(clearTimeout);
    taskTimersRef.current = {};
    eventTimersRef.current = {};
    recurringTimersRef.current = {};
  };

  useEffect(() => {
    return clearAllTimeouts;
  }, []);

  return { setExcuseTimeout, clearAllTimeouts };
};