import * as React from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store/store';
import { setTasks } from '../store/tasksSlice';

import {
  Card,
  Box,
} from '@mui/material';
import Task from '../Task.interface';
import api from '../axios';

import TaskList from '../components/TasksPage/TaskList';
import TaskListSkeleton from '../components/TasksPage/TasksListSkeleton';

export default function TasksPage() {
  const dispatch = useDispatch<AppDispatch>();

  const [ ready, setReady ] = React.useState<boolean>(false);

  React.useEffect(() => {
    const fetchTasks = async () => {
      api.get('/tasks/normalized/get')
        .then((res) => {
          console.log(res);
          const fetchedTasks: Task[] = res.data;

          dispatch(setTasks(fetchedTasks));

          setReady(true);
        })
        .catch(console.log);
    };

    fetchTasks();
  }, []);

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="center"
        minHeight="calc(100vh - 64px)"
      >
        <Card sx={{ width: '100%', m: 4 }} variant="outlined">
          { ready ?
            <TaskList
              parentTaskId={null}
              padding={0}
            />
          : <TaskListSkeleton />}
        </Card>
      </Box>
    </Box>
  );
}
