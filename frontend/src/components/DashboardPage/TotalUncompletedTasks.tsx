import * as React from 'react';
// mui
import { Card, Typography } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
import { selectAllTasks } from '../../store/selectors/taskSelectors';
// types
import Task from '../../interfaces/Task.interface';

export default function TotalUncompletedTasks() {
  const localTasks: Task[] = useSelector(selectAllTasks());

  return (
    <Card sx={{ p: 2 }} variant="outlined">
      <Typography variant='h6'>Uncompleted Tasks: <span style={{ color: '#556cd6' }}>{localTasks.length}</span></Typography>
    </Card>
  );
}