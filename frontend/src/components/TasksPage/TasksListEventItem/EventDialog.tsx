import * as React from 'react';
import {
  Typography,
  Button,
  Divider,
  DialogContent,
  TextField,
  DialogActions,
  Grid,
  Dialog,
  DialogTitle,
  useTheme,
  useMediaQuery,
  Breadcrumbs,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import { DateTimePicker, LocalizationProvider, TimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

import FlagIcon from '@mui/icons-material/Flag';

import Event from '../../../interfaces/Event.interface';
import Task from '../../../interfaces/Task.interface';
import api from '../../../axios';

import { useDispatch, useSelector } from 'react-redux';
import { createEvent, updateEvent } from '../../../store/eventsSlice';
import Category from '../../../interfaces/Category.interface';
import { createSelector } from '@reduxjs/toolkit';

import { editTaskSliderMarks, editTaskSliderMarksMobile } from '../TaskListItem/TaskDialog/editTaskSliderMarks';

// Empty Event Data
const emptyEventData: Partial<Event> = {
  title: '',
  description: '',
  priority: 3,
  startTime: '',
  endTime: '',
  parentTaskId: null,
  categoryId: null,
};

interface EventDialogProps {
  onSave: (event: Event) => void;
  onCancel: () => void;
  addMode: boolean;
  parentTaskId: number | null;
  eventId: number | null; // can be null if adding
}

// Redux Selectors
const selectEvents = (state: any) => state.events;
const selectEventById = (id: number) => createSelector(
  [selectEvents],
  (events) => events.events.find((event: Event) => event.id === id)
);

const selectCategories = (state: any) => state.categories;
const selectSelectedCategoryId = () => createSelector(
  [selectCategories],
  (categories) => categories.selectedCategoryId
);

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;
const selectTaskById = (id: number) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.find((task: Task) => task.id === id)
  }
);

const isFullDaySpan = (start: dayjs.Dayjs, end: dayjs.Dayjs): boolean => {
  return start.isSame(start.startOf('day')) &&
          end.isSame(start.endOf('day'));
};

export default function EventDialog(props: EventDialogProps) {
  const { onSave, onCancel, addMode, parentTaskId, eventId } = props;

  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const originalEventData: Event = eventId !== null ? useSelector(selectEventById(eventId)) : emptyEventData;
  const parentTaskData: Task | null = parentTaskId !== null ? useSelector(selectTaskById(parentTaskId)) : null;
  const localCategories: Category[] = useSelector(selectCategories).categories;
  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());

  let categoryIdToUse: number | null = 0;
  if (parentTaskData) { // first try parent category
    categoryIdToUse = parentTaskData.categoryId;
  } else if (addMode) { // second try selected category
    categoryIdToUse = localSelectedCategoryId;
  } else { // thirdly try existing category (generally the case for parentless tasks and will default null)
    categoryIdToUse = originalEventData.categoryId;
  }
  const [eventData, setEventData] = React.useState<Event>({
    ...originalEventData,
    parentTaskId: parentTaskId ?? null,
    categoryId: categoryIdToUse === null ? 0 : categoryIdToUse,
  });
  const [open, setOpen] = React.useState(true);
  const [loading, setLoading] = React.useState(false);

  const [isAllDay, setIsAllDay] = React.useState(isFullDaySpan(dayjs(eventData.startTime), dayjs(eventData.endTime)));

  const handleDialogClose = () => {
    onCancel();
    setOpen(false);
    setEventData(originalEventData);
  }

  const handleCategoryChange = (event: any) => {
    setEventData({
      ...eventData,
      categoryId: event.target.value
    });
  }

  const handlePriorityChange = (event: any) => {
    setEventData({
      ...eventData,
      priority: event.target.value
    });
  }

  const handleDialogSave = () => {
    setLoading(true);

    let saveData = { ...eventData };

    if (saveData.categoryId === 0) {
      saveData.categoryId = null;
    }

    if (addMode) {
      api.post(`/events/create`, saveData)
        .then((res) => {
          console.log(res);
          const savedEvent: Event = res.data;
          dispatch(createEvent(savedEvent));
          setOpen(false);
          setEventData(originalEventData);
          setLoading(false);
          onSave(savedEvent);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    } else {
      api.put(`/events/update/${saveData.id}`, saveData)
        .then((res) => {
          console.log(res);
          const savedEvent: Event = res.data;
          dispatch(updateEvent(savedEvent));
          setOpen(false);
          setEventData(originalEventData);
          setLoading(false);
          onSave(savedEvent);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }

  return (
    <Dialog
      open={open}
      fullScreen={isMobile}
      onClose={handleDialogClose}
      fullWidth
      slotProps={{
        paper: {
          component: 'form',
          onSubmit: (e: React.FormEvent<HTMLFormElement>) => e.preventDefault(),
        },
      }}
    >
      <DialogTitle>
        <Breadcrumbs>
          <Typography>Events</Typography>
          <Typography>{addMode ? 'Create Event' : 'Edit Event'}</Typography>
        </Breadcrumbs>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Grid container spacing={2} sx={{ marginTop: 2 }}>
          <Grid size={8}>
            <TextField
              label="Title"
              value={eventData.title}
              onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
              margin="dense"
              fullWidth
              required
              variant="standard"
              autoFocus
            />
          </Grid>
          <Grid size={4}>
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Category</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={eventData.categoryId}
                label="Category"
                disabled={parentTaskId !== null}
                onChange={handleCategoryChange}
              >
                <MenuItem value={0}>None</MenuItem>
                { localCategories.map((category: Category) => (
                  <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ marginTop: 2 }}>
          <Grid size={12}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={isAllDay}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsAllDay(checked);
            
                    if (checked) {
                      const currentStart = eventData.startTime
                        ? dayjs.utc(eventData.startTime).local()
                        : dayjs(); // fallback to today
            
                      const startOfDay = currentStart.startOf('day');
                      const endOfDay = currentStart.endOf('day');
            
                      setEventData({
                        ...eventData,
                        startTime: startOfDay.utc().toISOString(),
                        endTime: endOfDay.utc().toISOString(),
                      });
                    }
                  }}
                  color="primary"
                />
              }
              label="All Day Event"
            />
          </Grid>

          {isAllDay ? (
            <Grid size={12}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DateTimePicker
                  label="Date"
                  sx={{ width: '100%' }}
                  views={['year', 'month', 'day']}
                  format="DD/MM/YYYY"
                  value={eventData.startTime ? dayjs.utc(eventData.startTime).local() : null}
                  onChange={(val) => {
                    if (val) {
                      const startOfDay = val.startOf('day');
                      const endOfDay = val.endOf('day');
                      setEventData({
                        ...eventData,
                        startTime: startOfDay.utc().toISOString(),
                        endTime: endOfDay.utc().toISOString(),
                      });
                    }
                  }}
                />
              </LocalizationProvider>
            </Grid>
          ) : (
            <>
              <Grid size={6}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="Start Time"
                    sx={{ width: '100%' }}
                    format="DD/MM/YYYY HH:mm"
                    value={eventData.startTime ? dayjs.utc(eventData.startTime).local() : null}
                    onChange={(val) => {
                      setEventData({ ...eventData, startTime: val ? val.utc().toISOString() : '' });
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid size={6}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="End Time"
                    sx={{ width: '100%' }}
                    format="DD/MM/YYYY HH:mm"
                    value={eventData.endTime ? dayjs.utc(eventData.endTime).local() : null}
                    onChange={(val) => {
                      setEventData({ ...eventData, endTime: val ? val.utc().toISOString() : '' });
                    }}
                  />
                </LocalizationProvider>
              </Grid>
            </>
          )}
        </Grid>

        <TextField
          label="Description"
          value={eventData.description}
          onChange={(e) => setEventData({ ...eventData, description: e.target.value })}
          margin="dense"
          fullWidth
          multiline
          rows={4}
          variant="standard"
        />

        <Grid container spacing={1} sx={{ paddingX: isMobile ? 1 : 3, pl: 0, paddingY: 1, width: '100%' }}>
          <Grid size={1.5}>
            <FlagIcon sx={{ mt: isMobile ? 1.5 : 0.5 }} />
          </Grid>
          <Grid size={10.5}>
            <Slider
              aria-label="Priority"
              value={eventData.priority}
              onChange={handlePriorityChange}
              defaultValue={1}
              min={1}
              max={5}
              step={1}
              valueLabelDisplay="auto"
              marks={isMobile ? editTaskSliderMarksMobile.priority : editTaskSliderMarks.priority}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={handleDialogClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleDialogSave}
          disabled={!eventData.title}
          loading={loading}
        >
          {addMode ? 'Create' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
