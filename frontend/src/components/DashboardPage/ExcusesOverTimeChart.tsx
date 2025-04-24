import * as React from 'react';
import { BarChart } from '@mui/x-charts/BarChart';
import { Button, Card, CardHeader, FormControl, InputLabel, MenuItem, Select, Skeleton } from '@mui/material';
import { useSelector } from 'react-redux';
import Task from '../../interfaces/Task.interface';
import { createSelector } from '@reduxjs/toolkit';
import { LineChart } from '@mui/x-charts';
import Excuse from '../../interfaces/Excuse.interface';
import api from '../../axios';

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

const selectAllTasks = () => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks;
  }
);

interface ChartData {
  labels: string[]
  data: number[]
}

const daysOfTheWeek = [ 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function ExcusesOverTimeChart() {
  const emptyChartData = { labels: [], data: [] };
  const [ localExcuses, setLocalExcuses ] = React.useState<Excuse[]>([]);
  const [ weeksChartData, setWeeksChartData ] = React.useState<ChartData>(emptyChartData);
  const [ daysChartData, setDaysChartData ] = React.useState<ChartData>(emptyChartData);
  const [ timeScale, setTimeScale ] = React.useState<string>('Weeks');
  const [ loading, setLoading ] = React.useState<boolean>(true);

  const fetchChartData = (localTimeScale: string) => {
    setLoading(true);

    if (localTimeScale === 'Weeks') {
      api.get('/excuses/count/weeks')
        .then((res) => {
          console.log(res);
          const { data } = res;

          const chartLabels: string[] = [];
          const chartData: number[] = [];
          for (let i = 0; i < data.length; i += 1) {
            chartLabels.push(data[i].week_start);
            chartData.push(data[i].count);
          }
          
          setWeeksChartData({
            labels: chartLabels,
            data: chartData
          });
          setLoading(false);
        })
        .catch(console.log);
    } else if (localTimeScale === 'Days') {
      api.get('/excuses/count/days')
        .then((res) => {
          console.log(res);
          const { data } = res;

          const chartLabels: string[] = [];
          const chartData: number[] = [];
          for (let i = 0; i < data.length; i += 1) {
            const date = new Date(data[i].date);
            chartLabels.push(daysOfTheWeek[date.getUTCDay()]);
            chartData.push(data[i].count);
          }
          
          setDaysChartData({
            labels: chartLabels,
            data: chartData
          });
          setLoading(false);
        })
        .catch(console.log);
    }
  }

  const handleSelectChange = (e: any) => {
    const newTimeScale = e.target.value;
    setTimeScale(newTimeScale);
    fetchChartData(newTimeScale);
  }

  React.useEffect(() => {
    fetchChartData(timeScale);
  }, [])
  
  return (
    <Card sx={{ p: 1 }} variant="outlined">
      <CardHeader
        subheader={"Excuses Submitted"}
        action={
          <FormControl sx={{ minWidth: '120px' }}>
            <InputLabel id="demo-simple-select-label">Time Range</InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={timeScale}
              label="Time Range"
              onChange={handleSelectChange}
            >
              <MenuItem value={'Days'}>Days</MenuItem>
              <MenuItem value={'Weeks'}>Weeks</MenuItem>
            </Select>
          </FormControl>
        }
      />
      { loading ?
        <React.Fragment>
          <Skeleton variant="rounded" width={'100%'} height={300} />
        </React.Fragment>
      :
        <React.Fragment>
          { timeScale === 'Weeks' &&
            <LineChart
              xAxis={[{ scaleType: 'band', data: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'] }]}
              series={[
                {
                  data: weeksChartData.data,
                },
              ]}
              colors={['#556cd6']}
              height={300}
              margin={{ top: 10, bottom: 30, left: 40, right: 10 }}
            />
          }
          { timeScale === 'Days' &&
            <LineChart
              xAxis={[{ scaleType: 'band', data: daysChartData.labels }]}
              series={[
                {
                  data: daysChartData.data,
                },
              ]}
              colors={['#556cd6']}
              height={300}
              margin={{ top: 10, bottom: 30, left: 40, right: 10 }}
            />
          }
        </React.Fragment>
      }
    </Card>
  );
}