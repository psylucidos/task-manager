import * as React from 'react';
import { BarChart } from '@mui/x-charts/BarChart';
import { Card, CardHeader } from '@mui/material';
import { useSelector } from 'react-redux';
import Task from '../../interfaces/Task.interface';
import { createSelector } from '@reduxjs/toolkit';

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

const selectAllTasks = () => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks;
  }
);

export default function PriorityChart() {
  const localTasks: Task[] = useSelector(selectAllTasks());
  const [ chartData, setChartData ] = React.useState<number[]>([]);

  React.useEffect(() => {
    const tempData = [0,0,0,0,0];

    for (let i = 0; i < localTasks.length; i += 1) {
      tempData[localTasks[i].priority - 1] += 1;
    }

    setChartData(tempData);
  }, [])

  return (
    <Card sx={{ width: '100%', m: 0, p: 2 }} variant="outlined">
      <CardHeader
        subheader={"Distribution of Priorities"}
      />
      <BarChart
        series={[
          { data: chartData },
        ]}
        height={290}
        colors={['#556cd6']}
        xAxis={[{ data: ['Optional', 'Low', 'Medium', 'High', 'Critical'], scaleType: 'band' }]}
        margin={{ top: 10, bottom: 30, left: 40, right: 10 }}
      />
    </Card>
  );
}