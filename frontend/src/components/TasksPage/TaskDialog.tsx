import * as React from 'react';
import {
  Box,
  Typography,
  Button,
  Divider,
  DialogContent,
  TextField,
  DialogActions,
  Slider,
  Grid,
  Dialog,
  DialogTitle,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);
import 'dayjs/locale/en-gb';
import Task from './Task.interface';

const editTaskSliderMarks = {
  energy: [
    {
      value: 1,
      label: 'Effortless',
    },
    {
      value: 2,
      label: 'Low Effort',
    },
    {
      value: 3,
      label: 'Some Effort',
    },
    {
      value: 4,
      label: 'Normal Effort',
    },
    {
      value: 5,
      label: 'High Effort',
    },
  ],
  priority: [
    {
      value: 1,
      label: 'Optional',
    },
    {
      value: 2,
      label: 'Low Priority',
    },
    {
      value: 3,
      label: 'Medium',
    },
    {
      value: 4,
      label: 'High Priority',
    },
    {
      value: 5,
      label: 'Critical',
    },
  ],
  time: [
    {
      value: 1,
      label: '5m',
    },
    {
      value: 2,
      label: '15m',
    },
    {
      value: 3,
      label: '30m',
    },
    {
      value: 4,
      label: '1h',
    },
    {
      value: 5,
      label: '2h+',
    },
  ],
};

interface TaskDialogProps {
  originalTaskData: Task,
  open: boolean,
  onSave: (taskData: Task) => Promise<void>,
  onCancel: Function,
  addMode: Boolean,
  parentTaskId: number | null
}

export default function TaskDialog(props: TaskDialogProps) {
  const { originalTaskData, open, onSave, onCancel, addMode, parentTaskId } = props;

  const [ taskData, setTaskData ] = React.useState(originalTaskData);
  const [ loading, setLoading ] = React.useState(false);

  const handleDialogClose = async () => {
    await onCancel(taskData);
    setTaskData(originalTaskData);
  }

  const handleDialogSave = async () => {
    setLoading(true);
    if (typeof parentTaskId === 'number') {
      await onSave({
        ...taskData,
        parentTaskId: parentTaskId
      });
    } else {
      await onSave(taskData);
    }

    setTaskData(originalTaskData);
    setLoading(false);
  }

  const handleTitleChange = (event: any) => {
    setTaskData({
      ...taskData,
      title: event.target.value
    });
  }

  const handleDueDateChange = (value: Dayjs | null) => {
    setTaskData({
      ...taskData,
      dueDate: value ? value.format('DD/MM/YYYY') : null
    });
  }

  const handleEnergyChange = (event: any) => {
    setTaskData({
      ...taskData,
      energy: event.target.value
    });
  }

  const handlePriorityChange = (event: any) => {
    setTaskData({
      ...taskData,
      priority: event.target.value
    });
  }

  const handleTimeChange = (event: any) => {
    setTaskData({
      ...taskData,
      time: event.target.value
    });
  }

  return (
    <Dialog
      open={open}
      onClose={handleDialogClose}
      slotProps={{
        paper: {
          component: 'form',
          onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();
          },
        },
      }}
    >
      <DialogTitle>{addMode ? 'Add' : 'Edit'} Task</DialogTitle>
      <Divider />
      <DialogContent
      >
        <Grid container spacing={1}>
          <Grid size={8} >
            <TextField
              value={taskData.title}
              onChange={handleTitleChange}
              sx={{ paddingBottom: 2, paddingTop: 0 }}
              autoFocus
              required
              margin="dense"
              id="name"
              label="Title"
              fullWidth
              variant="standard"
            />
          </Grid>
          <Grid size={4}>
            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
              <DatePicker
                value={taskData.dueDate ? dayjs(taskData.dueDate, 'DD/MM/YYYY') : null}
                onChange={handleDueDateChange}
                label="Due Date"
              />
            </LocalizationProvider>
          </Grid>
        </Grid>
        
        <TextField
          label="Description"
          disabled
          sx={{ paddingBottom: 2 }}
          multiline
          rows={4}
          fullWidth
        />
        <Typography gutterBottom>Energy</Typography>
        <Box sx={{ paddingX: 3 }} width={500}>
          <Slider
            aria-label="Energy"
            value={taskData.energy}
            onChange={handleEnergyChange}
            defaultValue={1}
            min={1}
            max={5}
            step={1}
            valueLabelDisplay="auto"
            marks={editTaskSliderMarks.energy}
          />
        </Box>
        <Typography gutterBottom>Priority</Typography>
        <Box sx={{ paddingX: 3 }} width={500}>
          <Slider
            aria-label="Priority"
            value={taskData.priority}
            onChange={handlePriorityChange}
            defaultValue={1}
            min={1}
            max={5}
            step={1}
            valueLabelDisplay="auto"
            marks={editTaskSliderMarks.priority}
          />
        </Box>
        <Typography gutterBottom>Time</Typography>
        <Box sx={{ paddingX: 3 }} width={500}>
          <Slider
            aria-label="Time"
            value={taskData.time}
            onChange={handleTimeChange}
            defaultValue={2}
            min={1}
            max={5}
            step={1}
            valueLabelDisplay="auto"
            marks={editTaskSliderMarks.time}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={handleDialogClose}>Cancel</Button>
        <Button variant="contained" loading={loading} onClick={handleDialogSave}>{addMode ? 'Create' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  )
}