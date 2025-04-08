import * as React from 'react';
import {
  Card,
  Box,
  Typography,
  Slider,
  Button
} from '@mui/material';
import api from '../axios';

import TaskCard from '../components/ToDoPage/TaskCard';
import Task from '../components/TasksPage/Task.interface';

interface Mark {
  value: number;
  label: React.ReactNode;
}

const energyMarks: Mark[] = [
  {
    value: 1,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">None</Typography>
        <Typography variant="caption" color="text.secondary">Can barely think</Typography>
      </Box>
    ),
  },
  {
    value: 2,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Low Energy</Typography>
        <Typography variant="caption" color="text.secondary">Low focus available</Typography>
      </Box>
    ),
  },
  {
    value: 3,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Slightly Off</Typography>
        <Typography variant="caption" color="text.secondary">Not fully there</Typography>
      </Box>
    ),
  },
  {
    value: 4,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Normal</Typography>
        <Typography variant="caption" color="text.secondary">Feeling good!</Typography>
      </Box>
    ),
  },
  {
    value: 5,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Energized</Typography>
        <Typography variant="caption" color="text.secondary">On a roll!</Typography>
      </Box>
    ),
  },
];

const timeMarks: Mark[] = [
  { value: 1, label: '5m' },
  { value: 2, label: '15m' },
  { value: 3, label: '30m' },
  { value: 4, label: '1h' },
  { value: 5, label: '2h+' },
];

export default function ToDoPage() {
  const [ energyValue, setEnergyValue ] = React.useState(2);
  const [ timeValue, setTimeValue ] = React.useState(2);
  const [ loadingStatus, setLoadingStatus ] = React.useState(false);
  const [ taskData, setTaskData ] = React.useState<Task | null>(null);

  const findTaskTodo = () => {
    setLoadingStatus(true);

    api.post('/tasks/todo/filtered', {
      time: timeValue,
      energy: energyValue
    })
      .then((res) => {
        // TODO: validate response
        setTaskData(res.data);
      })
      .catch(console.log)
      .finally(() => {
        setLoadingStatus(false);
      })
  }

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="center"
        minHeight="calc(100vh - 64px)"
      >
        <Card sx={{ width: '100%', m: 4, p: 4 }} variant="outlined">
          <Typography variant="h4" align="center" gutterBottom>
            How are you feeling right now?
          </Typography>

          <Box my={4} mx={10}>
            <Typography variant="h6" gutterBottom>
              How much energy do you have right now?
            </Typography>
            <Slider
              value={energyValue}
              onChange={(e, val) => setEnergyValue(val)}
              step={1}
              min={1}
              max={5}
              marks={energyMarks}
              valueLabelDisplay="off"
            />
          </Box>

          <Box my={4} mx={10}>
            <Typography variant="h6" gutterBottom>
              How much time do you have right now?
            </Typography>
            <Slider
              value={timeValue}
              onChange={(e, val) => setTimeValue(val)}
              step={1}
              min={1}
              max={5}
              marks={timeMarks}
              valueLabelDisplay="off"
            />
          </Box>

          <Box my={4} mx={10} display="flex" justifyContent="center" alignItems="center">
            <Button loading={loadingStatus} onClick={findTaskTodo} sx={{ width: 200 }} variant="contained">Find</Button>
          </Box>

          {taskData ? <TaskCard taskData={taskData} /> : ''}
        </Card>
      </Box>
    </Box>
  );
}
