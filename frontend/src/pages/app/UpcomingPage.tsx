import * as React from 'react';
// mui
import {
  Box,
} from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { setTasks } from '../../store/slices/tasksSlice';
import { setEvents } from '../../store/slices/eventsSlice';
import { setRecurringTasks } from '../../store/slices/recurringTaskSlice';
// types
import Task from '../../interfaces/Task.interface';
import Event from '../../interfaces/Event.interface';
import RecurringTask from '../../interfaces/RecurringTask.interface';
// axios
import api from '../../axios';
// components
import UpcomingListSkeleton from '../../components/UpcomingPage/UpcomingListSkeleton';
import UpcomingList from '../../components/UpcomingPage/UpcomingList';

export default function UpcomingPage() {
  const dispatch = useDispatch<AppDispatch>();

  const [ tasksReady, setTasksReady ] = React.useState<boolean>(false);
  const [ eventsReady, setEventsReady ] = React.useState<boolean>(false);
  const [ recurringTasksReady, setRecurringTasksReady ] = React.useState<boolean>(false);

  const socketConnected = useSelector((state: RootState) => state.auth.socketConnected);
  const socketHasConnectedRef = React.useRef(false);

  const fetchTasks = async () => {
    setTasksReady(false);

    api.get(`/tasks/normalized/get/upcoming`)
      .then((res) => {
        console.log(res);
        const fetchedTasks: Task[] = res.data;

        dispatch(setTasks(fetchedTasks));
        setTasksReady(true);
      })
      .catch(console.log);
  };

  const fetchEvents = async () => {
    setEventsReady(false);

    api.get(`/events/get`)
      .then((res) => {
        console.log(res);
        const fetchedEvents: Event[] = res.data;

        dispatch(setEvents(fetchedEvents));
        setEventsReady(true);
      })
      .catch(console.log);
  };

  const fetchRecurringTasks = async () => {
    setRecurringTasksReady(false);

    api.get(`/recurring/get`)
      .then((res) => {
        console.log(res);
        const fetchedRecurringTasks: RecurringTask[] = res.data;

        dispatch(setRecurringTasks(fetchedRecurringTasks));
        setRecurringTasksReady(true);
      })
      .catch(console.log);
  };

  React.useEffect(() => {
    fetchTasks();
    fetchEvents();
    fetchRecurringTasks();
  }, []);

  React.useEffect(() => {
    if (socketConnected) {
      if (socketHasConnectedRef.current) {
        // fetch again only on re-connects
        fetchTasks();
        fetchEvents();
        fetchRecurringTasks();
      } else {
        // first connect, just mark as connected
        socketHasConnectedRef.current = true;
      }
    }
  }, [socketConnected]);

  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="100%"
    >
      <Box sx={{ width: '100%', m: 0, background: '#121212' }}>
        { tasksReady && eventsReady && recurringTasksReady && socketConnected ?
          <UpcomingList />
        : <UpcomingListSkeleton />}
      </Box>
    </Box>
  );
}
