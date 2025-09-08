import * as React from 'react';
// mui
import {
  Box,
} from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { clearExcuse as clearTaskExcuse, setTasks } from '../../store/slices/tasksSlice';
import { clearExcuse as clearEventExcuse, setEvents } from '../../store/slices/eventsSlice';
import { clearExcuse as clearRecurringTaskExcuse, setRecurringTasks } from '../../store/slices/recurringTaskSlice';
import { selectSelectedProjectId } from '../../store/selectors/projectSelectors';
// types
import Task from '../../interfaces/Task.interface';
import Event from '../../interfaces/Event.interface';
import RecurringTask from '../../interfaces/RecurringTask.interface';
// axios
import api from '../../axios';
// components
import TaskList from '../../components/TasksPage/TaskList';
import TaskListSkeleton from '../../components/TasksPage/TasksListSkeleton';

export default function TasksPage() {
  const dispatch = useDispatch<AppDispatch>();

  const [ tasksReady, setTasksReady ] = React.useState<boolean>(false);
  const [ eventsReady, setEventsReady ] = React.useState<boolean>(false);
  const [ recurringTasksReady, setRecurringTasksReady ] = React.useState<boolean>(false);

  const localSelectedProjectId: number | null = useSelector(selectSelectedProjectId());
  const socketConnected = useSelector((state: RootState) => state.auth.socketConnected);
  const socketHasConnectedRef = React.useRef(false);

  const taskTimersRef = React.useRef<Record<number, NodeJS.Timeout>>({});
  const eventTimersRef = React.useRef<Record<number, NodeJS.Timeout>>({});
  const recurringTimersRef = React.useRef<Record<number, NodeJS.Timeout>>({});

  const fetchTasks = async (projectId: number) => {
    setTasksReady(false);

    api.get(`/tasks/normalized/get/project/${projectId}`)
      .then((res) => {
        console.log(res);
        const fetchedTasks: Task[] = res.data;

        fetchedTasks.forEach((task: any) => {
          if (task.excused && task.excuseExpiresAt) {
            const expiresAt = new Date(task.excuseExpiresAt).getTime();
            const now = Date.now();
            const delay = expiresAt - now;

            if (delay > 0) {
              taskTimersRef.current[task.id] = setTimeout(() => {
                dispatch(clearTaskExcuse(task.id));
                delete taskTimersRef.current[task.id];
              }, delay);
            }
          }
        });

        dispatch(setTasks(fetchedTasks));
        setTasksReady(true);
      })
      .catch(console.log);
  };

  const fetchEvents = async (projectId: number) => {
    setEventsReady(false);

    api.get(`/events/get/project/${projectId}`)
      .then((res) => {
        console.log(res);
        const fetchedEvents: Event[] = res.data;

        fetchedEvents.forEach((event: any) => {
          if (event.excused && event.excuseExpiresAt) {
            const expiresAt = new Date(event.excuseExpiresAt).getTime();
            const now = Date.now();
            const delay = expiresAt - now;

            if (delay > 0) {
              eventTimersRef.current[event.id] = setTimeout(() => {
                dispatch(clearEventExcuse(event.id));
                delete eventTimersRef.current[event.id];
              }, delay);
            }
          }
        });

        dispatch(setEvents(fetchedEvents));
        setEventsReady(true);
      })
      .catch(console.log);
  };

  const fetchRecurringTasks = async (projectId: number) => {
    setRecurringTasksReady(false);

    api.get(`/recurring/get/project/${projectId}`)
      .then((res) => {
        console.log(res);
        const fetchedRecurringTasks: RecurringTask[] = res.data;

        fetchedRecurringTasks.forEach((recurringTask: any) => {
          if (recurringTask.excused && recurringTask.excuseExpiresAt) {
            const expiresAt = new Date(recurringTask.excuseExpiresAt).getTime();
            const now = Date.now();
            const delay = expiresAt - now;

            if (delay > 0) {
              recurringTimersRef.current[recurringTask.id] = setTimeout(() => {
                dispatch(clearRecurringTaskExcuse(recurringTask.id));
                delete recurringTimersRef.current[recurringTask.id];
              }, delay);
            }
          }
        });

        dispatch(setRecurringTasks(fetchedRecurringTasks));
        setRecurringTasksReady(true);
      })
      .catch(console.log);
  };

  React.useEffect(() => {
    // when selected project ID changes OR socket reconnect
    if (localSelectedProjectId) {
      fetchTasks(localSelectedProjectId);
      fetchEvents(localSelectedProjectId);
      fetchRecurringTasks(localSelectedProjectId);
    }
  }, [localSelectedProjectId]);

  React.useEffect(() => {
    if (socketConnected) {
      if (socketHasConnectedRef.current) {
        // if a reconnection has occured fetch data
        if (localSelectedProjectId) {
          fetchTasks(localSelectedProjectId);
          fetchEvents(localSelectedProjectId);
          fetchRecurringTasks(localSelectedProjectId);
        }
      } else {
        // for first connection dont refresh
        socketHasConnectedRef.current = true;
      }
    }
  }, [socketConnected]);
  
  React.useEffect(() => {
    // when page unloaded
    return () => {
      Object.values(taskTimersRef.current).forEach((id) => clearTimeout(id));
      taskTimersRef.current = [];

      Object.values(eventTimersRef.current).forEach((id) => clearTimeout(id));
      eventTimersRef.current = [];

      Object.values(recurringTimersRef.current).forEach((id) => clearTimeout(id));
      recurringTimersRef.current = [];
    }
  }, []);

  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="100%"
    >
      <Box sx={{ width: '100%', m: 0, background: '#121212' }}>
        { tasksReady && eventsReady && recurringTasksReady && socketConnected ?
          <TaskList
            parentTaskId={null}
            padding={-4}
          />
        : <TaskListSkeleton />}
      </Box>
    </Box>
  );
}
