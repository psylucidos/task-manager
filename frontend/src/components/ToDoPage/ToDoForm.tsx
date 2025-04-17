import * as React from 'react';
import {
  Card,
  Box,
  Typography,
  Slider,
  Button,
  Container,
  Divider,
  useTheme,
  useMediaQuery
} from '@mui/material';
import api from '../../axios';
import Task from '../../interfaces/Task.interface';

import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';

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

const mobileEnergyMarks: Mark[] = [
  {
    value: 1,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">None</Typography>
      </Box>
    ),
  },
  {
    value: 2,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Low</Typography>
      </Box>
    ),
  },
  {
    value: 3,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Some</Typography>
      </Box>
    ),
  },
  {
    value: 4,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Normal</Typography>
      </Box>
    ),
  },
  {
    value: 5,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">High</Typography>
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

interface ToDoFormProps {
  onTaskFound: (task: Task) => void;
}

export default function ToDoForm(props: ToDoFormProps) {
  const onTaskFoundCallback = props.onTaskFound;

  const [ energyValue, setEnergyValue ] = React.useState(2);
  const [ timeValue, setTimeValue ] = React.useState(2);
  const [ loadingStatus, setLoadingStatus ] = React.useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const findTaskTodo = () => {
    setLoadingStatus(true);

    api.post('/tasks/todo/filtered', {
      time: timeValue,
      energy: energyValue
    })
      .then((res) => {
        console.log(res);
        onTaskFoundCallback(res.data);
      })
      .catch(console.log)
      .finally(() => {
        setLoadingStatus(false);
      })
  }

  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="calc(100vh - 112px)"
    >
      <Container
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <Box width="100%">
          <Box my={4} mx={isMobile ? 1 : 10}>
            <Typography textAlign='center' variant="h6" gutterBottom>
              Find A Task To Do
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="subtitle1" gutterBottom>
              How much energy do you have right now?
            </Typography>
            <Slider
              value={energyValue}
              onChange={(e, val) => setEnergyValue(val)}
              step={1}
              min={1}
              max={5}
              marks={isMobile ? mobileEnergyMarks : energyMarks}
              valueLabelDisplay="off"
            />
          </Box>

          <Box my={4} mx={isMobile ? 1.5 : 10}>
            <Typography variant="subtitle1" gutterBottom>
              How much time do you have?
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
            <Button loading={loadingStatus} onClick={findTaskTodo} sx={{ width: 200 }} variant="contained">Find Task <KeyboardArrowRightIcon /></Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
