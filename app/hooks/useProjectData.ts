import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import { setTasks } from '@/redux/slices/tasksSlice';
import { setEvents } from '@/redux/slices/eventsSlice';
import { setRecurringTasks } from '@/redux/slices/recurringTaskSlice';
import api from '@/axios';
import Task from '@/types/Task.interface';
import Event from '@/types/Event.interface';
import RecurringTask from '@/types/RecurringTask.interface';

export const useProjectData = (projectId: number | null) => {
  const dispatch = useDispatch();
  const [tasksReady, setTasksReady] = useState(false);
  const [eventsReady, setEventsReady] = useState(false);
  const [recurringTasksReady, setRecurringTasksReady] = useState(false);
  
  const socketConnected = useSelector((state: RootState) => state.auth.socketConnected);
  const socketHasConnectedRef = useRef(false);

  const fetchTasks = async (projectId: number) => {
    setTasksReady(false);
    try {
      const res = await api.get(`/tasks/normalized/get/project/${projectId}`);
      const fetchedTasks: Task[] = res.data;
      dispatch(setTasks(fetchedTasks));
      setTasksReady(true);
      return fetchedTasks;
    } catch (error) {
      console.error(error);
      setTasksReady(true);
      return [];
    }
  };

  const fetchEvents = async (projectId: number) => {
    setEventsReady(false);
    try {
      const res = await api.get(`/events/get/project/${projectId}`);
      const fetchedEvents: Event[] = res.data;
      dispatch(setEvents(fetchedEvents));
      setEventsReady(true);
      return fetchedEvents;
    } catch (error) {
      console.error(error);
      setEventsReady(true);
      return [];
    }
  };

  const fetchRecurringTasks = async (projectId: number) => {
    setRecurringTasksReady(false);
    try {
      const res = await api.get(`/recurring/get/project/${projectId}`);
      const fetchedRecurringTasks: RecurringTask[] = res.data;
      dispatch(setRecurringTasks(fetchedRecurringTasks));
      setRecurringTasksReady(true);
      return fetchedRecurringTasks;
    } catch (error) {
      console.error(error);
      setRecurringTasksReady(true);
      return [];
    }
  };

  const fetchAllData = async (projectId: number) => {
    const [tasks, events, recurring] = await Promise.all([
      fetchTasks(projectId),
      fetchEvents(projectId),
      fetchRecurringTasks(projectId),
    ]);
    return { tasks, events, recurring };
  };

  useEffect(() => {
    if (projectId) {
      fetchAllData(projectId);
    }
  }, [projectId]);

  useEffect(() => {
    if (socketConnected && projectId) {
      if (socketHasConnectedRef.current) {
        fetchAllData(projectId);
      } else {
        socketHasConnectedRef.current = true;
      }
    }
  }, [socketConnected, projectId]);

  return {
    isReady: tasksReady && eventsReady && recurringTasksReady && socketConnected,
    fetchAllData,
  };
};