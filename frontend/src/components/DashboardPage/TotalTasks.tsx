import * as React from 'react';
// mui
import { Card, CardHeader } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
import { selectAllTasks, selectUncompleteTasks } from '../../store/selectors/taskSelectors';
// types
import Task from '../../interfaces/Task.interface';

export default function TotalTasks() {
  const localTasks: Task[] = useSelector(selectAllTasks());
  const localUncompleteTasks: Task[] = useSelector(selectUncompleteTasks());

  const percentageCompleted = Math.round((localUncompleteTasks.length / localTasks.length) * 1000) / 10;

  return (
    <Card sx={{ p: 2 }} variant="outlined">
      <CardHeader
        title={`Total Events: ${localTasks.length}`}
        subheader={`Of which ${localUncompleteTasks.length} (${percentageCompleted}%) uncomplete`}
      />
    </Card>
  );
}