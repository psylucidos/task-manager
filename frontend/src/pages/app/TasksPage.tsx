import * as React from 'react';

import {
  Card,
  Box,
} from '@mui/material';

import Task from '../../interfaces/Task.interface';
import api from '../../axios';

import TaskList from '../../components/TasksPage/TaskList';
import TaskListSkeleton from '../../components/TasksPage/TasksListSkeleton';

import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { setTasks } from '../../store/tasksSlice';
import { useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';

// selector to get the currently selected category from the state
const selectCategories = (state: any) => state.categories;

const selectSelectedCategoryId = () => createSelector(
  [selectCategories],
  (categories) => categories.selectedCategoryId
);

export default function TasksPage() {
  const dispatch = useDispatch<AppDispatch>();

  const [ ready, setReady ] = React.useState<boolean>(false);

  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());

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
    // when selected category ID changes
    fetchTasks(localSelectedCategoryId);
  }, [localSelectedCategoryId]);

  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="100%"
    >
      <Card sx={{ width: '100%', m: 0, background: '#121212' }}>
        { ready ?
          <TaskList
            parentTaskId={null}
            padding={-2}
          />
        : <TaskListSkeleton />}
      </Card>
    </Box>
  );
}
