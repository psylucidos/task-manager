import * as React from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { setTasks } from '../../store/tasksSlice';

import {
  Card,
  Box,
} from '@mui/material';
import Task from '../../interfaces/Task.interface';
import api from '../../axios';

import TaskList from '../../components/TasksPage/TaskList';
import TaskListSkeleton from '../../components/TasksPage/TasksListSkeleton';
import { useLocation } from 'react-router';

function useHashAwareLocation() {
  const location = useLocation();
  const [ hash, setHash ] = React.useState(() => window.location.hash);

  React.useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash);
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return { ...location, hash };
}

export default function TasksPage() {
  const dispatch = useDispatch<AppDispatch>();

  const [ ready, setReady ] = React.useState<boolean>(false);
  const [ categoryId, setCategoryId ] = React.useState<number | null>(null);

  const { pathname, hash } = useHashAwareLocation();

  const fetchTasks = async (categoryId?: number | null) => {
    setReady(false);

    if (categoryId) {
      api.get(`/tasks/normalized/get/category/${categoryId}`)
        .then((res) => {
          console.log(res);
          const fetchedTasks: Task[] = res.data;

          dispatch(setTasks(fetchedTasks));
          setReady(true);
        })
        .catch(console.log);
    } else {
      api.get('/tasks/normalized/get')
        .then((res) => {
          console.log(res);
          const fetchedTasks: Task[] = res.data;

          dispatch(setTasks(fetchedTasks));
          setReady(true);
        })
        .catch(console.log);
    }
  };

  React.useEffect(() => {
    if (hash === '#all') {
      fetchTasks();
      setCategoryId(null);
    } else if (hash === '#refresh') {
      window.location.hash = 'all';
    } else {
      const categoryIdFromHash: number | null = Number(hash.split('#')[1]) || null;
      fetchTasks(categoryIdFromHash);
      setCategoryId(categoryIdFromHash);
    }
  }, [location, hash]);

  React.useEffect(() => {
    if (window.location.hash === '') {
      window.location.hash = 'all';
    }
  }, []);

  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="100%"
    >
      <Card sx={{ width: '100%', m: 0, background: '#121212' }}>
        { ready ?
          <TaskList
            categoryId={categoryId}
            parentTaskId={null}
            padding={-2}
          />
        : <TaskListSkeleton />}
      </Card>
    </Box>
  );
}
