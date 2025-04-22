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
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);
import 'dayjs/locale/en-gb';
import Task from '../../interfaces/Task.interface';
import api from '../../axios';

import { useDispatch } from 'react-redux';
import { createTask, updateTask } from '../../store/tasksSlice';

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

const editTaskSliderMarksMobile = {
  energy: [
    {
      value: 1,
      label: 'None',
    },
    {
      value: 2,
      label: 'Low',
    },
    {
      value: 3,
      label: 'Some',
    },
    {
      value: 4,
      label: 'Normal',
    },
    {
      value: 5,
      label: 'High',
    },
  ],
  priority: [
    {
      value: 1,
      label: 'Optional',
    },
    {
      value: 2,
      label: 'Low',
    },
    {
      value: 3,
      label: 'Medium',
    },
    {
      value: 4,
      label: 'High',
    },
    {
      value: 5,
      label: 'Critical',
    },
  ],
  time: editTaskSliderMarks.time
};

interface TaskDialogProps {
  originalTaskData: Task;
  onSave: (task: Task) => void;
  onCancel: () => void;
  categoryId?: number | null
  addMode: Boolean;
  parentTaskId: number | null
}

export default function TaskDialog(props: TaskDialogProps) {
  const { originalTaskData, onSave, onCancel, addMode, parentTaskId, categoryId } = props;

  const dispatch = useDispatch();

  const [ open, setOpen ] = React.useState(true); // by default open the modal as it is conditionally rendered in parent
  const [ taskData, setTaskData ] = React.useState<Task>(originalTaskData);
  const [ loading, setLoading ] = React.useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleDialogClose = () => {
    onCancel();
    setOpen(false);
    setTaskData(originalTaskData);
  }

  const handleDialogSave = () => {
    setLoading(true);
    
    let saveData: Task = {...taskData};

    if (addMode) {
      if (typeof parentTaskId === 'number') {
        saveData = {
          ...saveData,
          parentTaskId: parentTaskId
        };
      }
  
      if (typeof categoryId === 'number') {
        saveData = {
          ...saveData,
          categoryId: categoryId
        }
      }

      api.post(`/tasks/normalized/create`, saveData)
        .then((res) => {
          console.log(res);
          const savedTask: Task = res.data;

          dispatch(createTask(savedTask));
          setOpen(false);
          setTaskData(originalTaskData);
          setLoading(false);

          onSave(saveData);
        })
        .catch((err) => {
          console.log(err);
          setLoading(false);
        });
    } else {
      api.put(`/tasks/normalized/update/${saveData.id}`, saveData)
        .then((res) => {
          console.log(res);
          const savedTask: Task = res.data;

          dispatch(updateTask(savedTask));
          setOpen(false);
          setTaskData(originalTaskData);
          setLoading(false);

          onSave(saveData);
        })
        .catch((err) => {
          console.log(err);
          setLoading(false);
        });
    }
  }

  const handleTitleChange = (event: any) => {
    setTaskData({
      ...taskData,
      title: event.target.value
    });
  }

  const handleDescriptionChange = (event: any) => {
    setTaskData({
      ...taskData,
      description: event.target.value
    });
  }

  const handleDueDateChange = (value: Dayjs | null) => {
    setTaskData({
      ...taskData,
      dueDate: value ? value.format('YYYY-MM-DD') : null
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
      fullScreen={isMobile}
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
                value={taskData.dueDate ? dayjs(taskData.dueDate, 'YYYY-MM-DD') : null}
                onChange={handleDueDateChange}
                label="Due Date"
              />
            </LocalizationProvider>
          </Grid>
        </Grid>
        
        <TextField
          label="Description"
          value={taskData.description}
          onChange={handleDescriptionChange}
          sx={{ paddingBottom: 2 }}
          multiline
          rows={4}
          fullWidth
        />
        <Typography gutterBottom>Energy</Typography>
        <Box sx={{ paddingX: isMobile ? 1 : 3 }} width={isMobile ? 'auto' : 500}>
          <Slider
            aria-label="Energy"
            value={taskData.energy}
            onChange={handleEnergyChange}
            defaultValue={1}
            min={1}
            max={5}
            step={1}
            valueLabelDisplay="auto"
            marks={isMobile ? editTaskSliderMarksMobile.energy : editTaskSliderMarks.energy}
          />
        </Box>
        <Typography gutterBottom>Priority</Typography>
        <Box sx={{ paddingX: isMobile ? 1 : 3 }} width={isMobile ? 'auto' : 500}>
          <Slider
            aria-label="Priority"
            value={taskData.priority}
            onChange={handlePriorityChange}
            defaultValue={1}
            min={1}
            max={5}
            step={1}
            valueLabelDisplay="auto"
            marks={isMobile ? editTaskSliderMarksMobile.priority : editTaskSliderMarks.priority}
          />
        </Box>
        <Typography gutterBottom>Time</Typography>
        <Box sx={{ paddingX: isMobile ? 1 : 3 }} width={isMobile ? 'auto' : 500}>
          <Slider
            aria-label="Time"
            value={taskData.time}
            onChange={handleTimeChange}
            defaultValue={2}
            min={1}
            max={5}
            step={1}
            valueLabelDisplay="auto"
            marks={isMobile ? editTaskSliderMarksMobile.time : editTaskSliderMarks.time}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={handleDialogClose}>Cancel</Button>
        <Button
          variant="contained"
          loading={loading}
          onClick={(e) => { e.preventDefault(); handleDialogSave() }}
          disabled={taskData.title.length < 1}
        >{addMode ? 'Create' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  )
}