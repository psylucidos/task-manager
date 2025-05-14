import * as React from 'react';
// mui
import { Card, CardHeader } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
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
    return tasks.normalizedTasks;
  }
);

export default function TimeChart() {
  const localTasks: Task[] = useSelector(selectAllTasks());
  const [ chartData, setChartData ] = React.useState<number[]>([]);

  React.useEffect(() => {
    const tempData = [0,0,0,0,0];

    for (let i = 0; i < localTasks.length; i += 1) {
      tempData[localTasks[i].time - 1] += 1;
    }

    setChartData(tempData);
  }, [])

  return (
    <Card sx={{ p: 1 }} variant="outlined">
      <CardHeader
        subheader={"Distribution of Time"}
      />
      <BarChart
        series={[
          { data: chartData },
        ]}
        height={290}
        colors={['#556cd6']}
        xAxis={[{ data: ['5m', '15m', '30m', '1h', '2h+'], scaleType: 'band' }]}
        margin={{ top: 10, bottom: 30, left: 40, right: 10 }}
      />
    </Card>
  );
}