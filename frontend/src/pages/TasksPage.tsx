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

export default function TasksPage() {
  const dispatch = useDispatch<AppDispatch>();

  React.useEffect(() => {
    const fetchTasks = async () => {
      api.get('/tasks/normalized/get')
        .then((res) => {
          console.log(res);
          const fetchedTasks: Task[] = res.data;

          dispatch(setTasks(fetchedTasks));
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
          <TaskList
            parentTaskId={null}
            padding={0}
          />
        </Card>
      </Box>
    </Box>
  );
}
