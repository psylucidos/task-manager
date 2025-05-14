import * as React from 'react';
// mui
import {
  Box,
} from '@mui/material';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
import { AppDispatch } from '../../store/store';
import { setTasks } from '../../store/tasksSlice';
import { setEvents } from '../../store/eventsSlice';
import { setRecurringTasks } from '../../store/recurringTaskSlice';
// types
import Task from '../../interfaces/Task.interface';
import Event from '../../interfaces/Event.interface';
import RecurringTask from '../../interfaces/RecurringTask.interface';
// axios
import api from '../../axios';
// components
import TaskList from '../../components/TasksPage/TaskList';
import TaskListSkeleton from '../../components/TasksPage/TasksListSkeleton';

// selector to get the currently selected category from the state
const selectCategories = (state: any) => state.categories;

const selectSelectedCategoryId = () => createSelector(
  [selectCategories],
  (categories) => categories.selectedCategoryId
);

export default function TasksPage() {
  const dispatch = useDispatch<AppDispatch>();

  const [ tasksReady, setTasksReady ] = React.useState<boolean>(false);
  const [ eventsReady, setEventsReady ] = React.useState<boolean>(false);
  const [ recurringTasksReady, setRecurringTasksReady ] = React.useState<boolean>(false);

  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());

  const fetchTasks = async (categoryId?: number | null) => {
    setTasksReady(false);

    if (categoryId) {
      api.get(`/tasks/normalized/get/category/${categoryId}`)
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

  const fetchEvents = async (categoryId?: number | null) => {
    setEventsReady(false);

    if (categoryId) {
      api.get(`/events/get/category/${categoryId}`)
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

  const fetchRecurringTasks = async (categoryId?: number | null) => {
    setEventsReady(false);

    if (categoryId) {
      api.get(`/recurring/get/category/${categoryId}`)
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
    // when selected category ID changes
    fetchTasks(localSelectedCategoryId);
    fetchEvents(localSelectedCategoryId);
    fetchRecurringTasks(localSelectedCategoryId);
  }, [localSelectedCategoryId]);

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
