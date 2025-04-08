import * as React from 'react';
import {
  Card,
  Box,
  ListSubheader,
  List,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  Typography,
  Slider,
  Button
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

import Task from '../components/TasksPage/Task.interface';
import TaskListItem from '../components/TasksPage/TaskListItem';
import TaskDialog from '../components/TasksPage/TaskDialog';
import api from '../axios';

interface Mark {
  value: number;
  label: React.ReactNode;
}

const energyMarks: Mark[] = [
  {
    value: 0,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Effortless</Typography>
        <Typography variant="caption" color="text.secondary">Barely have to think</Typography>
      </Box>
    ),
  },
  {
    value: 1,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Low Effort</Typography>
        <Typography variant="caption" color="text.secondary">Low focus needed</Typography>
      </Box>
    ),
  },
  {
    value: 2,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Moderate</Typography>
        <Typography variant="caption" color="text.secondary">Some focus required</Typography>
      </Box>
    ),
  },
  {
    value: 3,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">High Effort</Typography>
        <Typography variant="caption" color="text.secondary">Needs sustained attention</Typography>
      </Box>
    ),
  },
  {
    value: 4,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Intense</Typography>
        <Typography variant="caption" color="text.secondary">At your peak energy</Typography>
      </Box>
    ),
  },
];

const priorityMarks: Mark[] = [
  {
    value: 0,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Optional</Typography>
        <Typography variant="caption" color="text.secondary">No urgency at all</Typography>
      </Box>
    ),
  },
  {
    value: 1,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Low Priority</Typography>
        <Typography variant="caption" color="text.secondary">Can do later</Typography>
      </Box>
    ),
  },
  {
    value: 2,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Medium</Typography>
        <Typography variant="caption" color="text.secondary">Mild time awareness</Typography>
      </Box>
    ),
  },
  {
    value: 3,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">High Priority</Typography>
        <Typography variant="caption" color="text.secondary">Feels timely & important</Typography>
      </Box>
    ),
  },
  {
    value: 4,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Critical</Typography>
        <Typography variant="caption" color="text.secondary">Must be handled now</Typography>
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
  const findTaskTodo = () => {
    api.get('/tasks/todo')
      .then((res) => {
        console.log(res);
      })
      .catch(console.log);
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
              defaultValue={2}
              step={1}
              min={0}
              max={4}
              marks={energyMarks}
              valueLabelDisplay="off"
            />
          </Box>

          <Box my={4} mx={10}>
            <Typography variant="h6" gutterBottom>
              How much time do you have right now?
            </Typography>
            <Slider
              defaultValue={2}
              step={1}
              min={1}
              max={5}
              marks={timeMarks}
              valueLabelDisplay="off"
            />
          </Box>

          <Box my={4} mx={10} display="flex" justifyContent="center" alignItems="center">
            <Button onClick={findTaskTodo} sx={{ width: 200 }} variant="contained">Find</Button>
          </Box>
        </Card>
      </Box>
    </Box>
  );
}




