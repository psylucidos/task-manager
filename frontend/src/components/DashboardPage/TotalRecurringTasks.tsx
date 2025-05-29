import * as React from 'react';
// mui
import { Card, CardHeader } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
import { selectAllRecurringTasks, selectUncompleteRecurringTasks } from '../../store/selectors/recuringTaskSelectors';
// types
import RecurringTask from '../../interfaces/RecurringTask.interface';

export default function TotalRecurringTasks() {
  const localTasks: RecurringTask[] = useSelector(selectAllRecurringTasks());
  const localUncompleteTasks: RecurringTask[] = useSelector(selectUncompleteRecurringTasks());

  const percentageCompleted = Math.round((localUncompleteTasks.length / localTasks.length) * 1000) / 10;

  return (
    <Card sx={{ p: 2 }} variant="outlined">
      <CardHeader
        title={`Total Recurring Tasks: ${localTasks.length}`}
        subheader={`Of which ${localUncompleteTasks.length} (${percentageCompleted}%) uncomplete`}
      />
    </Card>
  );
}