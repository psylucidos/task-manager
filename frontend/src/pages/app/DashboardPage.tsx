import * as React from 'react';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { setTasks } from '../../store/tasksSlice';

import Masonry from '@mui/lab/Masonry';
import Box from '@mui/material/Box';
import { Alert, Skeleton, Snackbar, useMediaQuery, useTheme } from '@mui/material';

import api from '../../axios';

import TotalTasks from '../../components/DashboardPage/TotalTasks';
import TotalCompletedTasks from '../../components/DashboardPage/TotalCompletedTasks';
import TotalUncompletedTasks from '../../components/DashboardPage/TotalUncompletedTasks';
import EnergyChart from '../../components/DashboardPage/EnergyChart';
import PriorityChart from '../../components/DashboardPage/PriorityChart';
import TimeChart from '../../components/DashboardPage/TimeChart';
import Task from '../../interfaces/Task.interface';
import TotalExcuses from '../../components/DashboardPage/TotalExcuses';
import ExcusesOverTimeChart from '../../components/DashboardPage/ExcusesOverTimeChart';

const BasicMasonry = () => {
  const dispatch = useDispatch<AppDispatch>();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const loadingHeights = [150, 30, 90, 70, 110, 150, 130, 80, 50, 90, 100, 150, 30, 50, 80];

  const [ loading, setLoading ] = React.useState<boolean>(true);
  const [ showErrorBar, setShowErrorBar ] = React.useState<boolean>(false);

  React.useEffect(() => {
    api.get('/tasks/normalized/get')
      .then((res) => {
        console.log(res);
        const fetchedTasks: Task[] = res.data;

        dispatch(setTasks(fetchedTasks));
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setShowErrorBar(true);
      });
  }, []);

  return (
    <Box sx={{ width: '100%', minHeight: 393 }}>
      { isMobile ? (
        <React.Fragment>
          <TotalTasks />
          <TotalUncompletedTasks />
          <TotalCompletedTasks />
          <EnergyChart />
          <PriorityChart />
          <TimeChart />
          <ExcusesOverTimeChart />
          <TotalExcuses />
        </React.Fragment>
      ) : (
        loading ?
        <Masonry columns={3} spacing={2}>
          {loadingHeights.map((height, index) => (
            <Skeleton variant="rounded" key={index} sx={{ height }} />
          ))}
        </Masonry>
      :
        <Masonry sx={{ width: '100%', m: 0 }} columns={3} spacing={2}>
          <TotalTasks />
          <TotalUncompletedTasks />
          <TotalCompletedTasks />
          <EnergyChart />
          <PriorityChart />
          <TimeChart />
          <ExcusesOverTimeChart />
          <TotalExcuses />
        </Masonry>
      )}
      
      <Snackbar
        open={showErrorBar}
        autoHideDuration={6000}
        onClose={() => { setShowErrorBar(false); }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center'
        }}
      >
        <Alert
          severity="error"
          variant="filled"
          sx={{ width: '100%' }}
        >
          There was an error fetching task data! Check your internet!
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default function DashboardPage() {
  return (
    <BasicMasonry />
  )
}
