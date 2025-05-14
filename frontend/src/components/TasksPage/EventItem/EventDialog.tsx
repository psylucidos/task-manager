import * as React from 'react';
// mui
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
  Skeleton,
} from '@mui/material';
import {
  DatePicker,
  DateTimePicker,
  LocalizationProvider
} from '@mui/x-date-pickers';
// icons
import FlagIcon from '@mui/icons-material/Flag';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
import { createEvent, updateEvent } from '../../../store/eventsSlice';
import Category from '../../../interfaces/Category.interface';
// dayjs
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// types
import Event from '../../../interfaces/Event.interface';
import Task from '../../../interfaces/Task.interface';
import api from '../../../axios';
// components
import { editTaskSliderMarks, editTaskSliderMarksMobile } from '../TaskItem/TaskDialog/editTaskSliderMarks';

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

  const localTasks: Task[] = useSelector(selectTasks).normalizedTasks;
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
  const [ parentTaskNames, setParentTaskNames ] = React.useState<string[] | null>(null);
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

  const buildReverseTree = (tasks: Task[], currentTaskId: number, reverseTree: Task[] = []): Task[] => {
    if (tasks.length > 0) {
      for (let i = 0; i < tasks.length; i += 1) {
        if (tasks[i].subtaskIds.includes(currentTaskId)) {
          reverseTree.push(tasks[i]);
          return buildReverseTree(tasks, tasks[i].id, reverseTree);
        }
      }

      return reverseTree;
    } else {
      return [];
    }
  }

  const getParentTasksList = (reverseTree: Task[]): string[] => {
    return reverseTree.map((task: Task) => {
      return task.title;
    }).reverse();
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

  React.useEffect(() => {
    if (eventData.parentTaskId && parentTaskData) {
      const reverseTree = buildReverseTree(localTasks, eventData.parentTaskId);
      const parentNames = getParentTasksList(reverseTree);
      parentNames.push(parentTaskData.title);
      setParentTaskNames(parentNames);
    } else {
      setParentTaskNames([]); // no parents
    }
  }, [localTasks]);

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
      <DialogTitle sx={{ pb: 1, pt: 1 }}>
        { parentTaskNames !== null ?
          <React.Fragment>
            <Breadcrumbs>
              <Typography>Tasks</Typography>
              { parentTaskNames.map((name: String, index: number) => 
                <Typography key={index} sx={{}}>{name}</Typography>
              )}
              <Typography> </Typography>
            </Breadcrumbs>
          </React.Fragment>
        :
          <Breadcrumbs>
            <Skeleton variant="text" width={100} sx={{ fontSize: '1rem' }} />
            <Skeleton variant="text" width={80} sx={{ fontSize: '1rem' }} />
            <Skeleton variant="text" width={120} sx={{ fontSize: '1rem' }} />
          </Breadcrumbs>
        }
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ px: isMobile ? 2 : '' }}>
        <Grid container spacing={2} sx={{ marginTop: 0 }}>
          <Grid size={isMobile ? 12 : 8}>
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
          <Grid size={isMobile ? 12 : 4}>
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
            <Grid size={12} sx={{ pb: 1 }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Date"
                  sx={{ width: '100%' }}
                  format="YYYY/MM/DD"
                  value={eventData.startTime ? dayjs.utc(eventData.startTime).local() : null}
                  onChange={(val) => {
                    if (val && val.isValid()) {
                      const startOfDay = val.startOf('day');
                      const endOfDay = val.endOf('day');
                      setEventData({
                        ...eventData,
                        startTime: startOfDay.utc().toISOString(),
                        endTime: endOfDay.utc().toISOString(),
                      });
                    } else {
                      setEventData({
                        ...eventData,
                        startTime: '',
                        endTime: '',
                      });
                    }
                  }}
                />
              </LocalizationProvider>
            </Grid>
          ) : (
            <Grid container sx={{ pb: 1, width: '100%' }}>
              <Grid size={6}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="Start Time"
                    sx={{ width: '100%' }}
                    format="YYYY/MM/DD HH:mm"
                    value={eventData.startTime ? dayjs.utc(eventData.startTime).local() : null}
                    onChange={(val) => {
                      if (val && val.isValid()) {
                        setEventData({ ...eventData, startTime: val.utc().toISOString() });
                      } else {
                        setEventData({ ...eventData, startTime: '' });
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid size={6}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="End Time"
                    sx={{ width: '100%' }}
                    format="YYYY/MM/DD HH:mm"
                    value={eventData.endTime ? dayjs.utc(eventData.endTime).local() : null}
                    onChange={(val) => {
                      if (val && val.isValid()) {
                        setEventData({ ...eventData, endTime: val.utc().toISOString() });
                      } else {
                        setEventData({ ...eventData, endTime: '' });
                      }
                    }}
                  />
                </LocalizationProvider>
              </Grid>
            </Grid>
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
          variant="outlined"
        />

        <Grid container spacing={1} sx={{ paddingX: isMobile ? 2 : 3, pl: 0, paddingY: 1, width: '100%' }}>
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
          disabled={!eventData.title || !eventData.startTime || !eventData.endTime}
          loading={loading}
        >
          {addMode ? 'Create' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
