import * as React from 'react';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { useSelector } from 'react-redux';
import Task from '../../interfaces/Task.interface';
import { createSelector } from '@reduxjs/toolkit';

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
    <Card sx={{ width: '100%', m: 0, p: 2 }} variant="outlined">
      <Typography variant='h6'>Uncompleted Tasks: <span style={{ color: '#556cd6' }}>{localTasks.length}</span></Typography>
    </Card>
  );
}