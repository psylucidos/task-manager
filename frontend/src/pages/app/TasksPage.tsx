import * as React from 'react';
// mui
import {
  Box,
} from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { setTasks } from '../../store/slices/tasksSlice';
import { setEvents } from '../../store/slices/eventsSlice';
import { setRecurringTasks } from '../../store/slices/recurringTaskSlice';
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

  const fetchTasks = async (projectId?: number | null) => {
    setTasksReady(false);

    if (projectId) {
      api.get(`/tasks/normalized/get/project/${projectId}`)
        .then((res) => {
          console.log(res);
          const fetchedTasks: Task[] = res.data;

          dispatch(setTasks(fetchedTasks));
          setTasksReady(true);
        })
        .catch(console.log);
    } else {
      api.get('/tasks/normalized/get')
        .then((res) => {
          console.log(res);
          const fetchedTasks: Task[] = res.data;

          dispatch(setTasks(fetchedTasks));
          setTasksReady(true);
        })
        .catch(console.log);
    }
  };

  const fetchEvents = async (projectId?: number | null) => {
    setEventsReady(false);

    if (projectId) {
      api.get(`/events/get/project/${projectId}`)
        .then((res) => {
          console.log(res);
          const fetchedEvents: Event[] = res.data;

          dispatch(setEvents(fetchedEvents));
          setEventsReady(true);
        })
        .catch(console.log);
    } else {
      api.get('/events/get')
        .then((res) => {
          console.log(res);
          const fetchedEvents: Event[] = res.data;

          dispatch(setEvents(fetchedEvents));
          setEventsReady(true);
        })
        .catch(console.log);
    }
  };

  const fetchRecurringTasks = async (projectId?: number | null) => {
    setRecurringTasksReady(false);

    if (projectId) {
      api.get(`/recurring/get/project/${projectId}`)
        .then((res) => {
          console.log(res);
          const fetchedEvents: RecurringTask[] = res.data;

          dispatch(setRecurringTasks(fetchedEvents));
          setRecurringTasksReady(true);
        })
        .catch(console.log);
    } else {
      api.get('/recurring/get')
        .then((res) => {
          console.log(res);
          const fetchedEvents: RecurringTask[] = res.data;

          dispatch(setRecurringTasks(fetchedEvents));
          setRecurringTasksReady(true);
        })
        .catch(console.log);
    }
  };

  React.useEffect(() => {
    // when selected project ID changes
    fetchTasks(localSelectedProjectId);
    fetchEvents(localSelectedProjectId);
    fetchRecurringTasks(localSelectedProjectId);
  }, [localSelectedProjectId]);

  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="100%"
    >
      <Box sx={{ width: '100%', m: 0, background: '#121212' }}>
        { tasksReady && eventsReady && recurringTasksReady ?
          <TaskList
            parentTaskId={null}
            padding={-4}
          />
        : <TaskListSkeleton />}
      </Box>
    </Box>
  );
}
