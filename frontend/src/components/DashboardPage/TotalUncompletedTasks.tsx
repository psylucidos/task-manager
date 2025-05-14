import * as React from 'react';
// mui
import { Card, Typography } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
// types
import Task from '../../interfaces/Task.interface';

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

const selectAllTasks = () => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.filter((task: Task) => !task.completed)
  }
);

export default function TotalUncompletedTasks() {
  const localTasks: Task[] = useSelector(selectAllTasks());

  return (
    <Card sx={{ p: 2 }} variant="outlined">
      <Typography variant='h6'>Uncompleted Tasks: <span style={{ color: '#556cd6' }}>{localTasks.length}</span></Typography>
    </Card>
  );
}