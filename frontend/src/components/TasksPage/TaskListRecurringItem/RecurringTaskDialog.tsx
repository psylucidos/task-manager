import * as React from 'react';
import {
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
  Breadcrumbs,
  Skeleton,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import FlagIcon from '@mui/icons-material/Flag';

import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);
import 'dayjs/locale/en-gb';

import RecurringTask, { Interval } from '../../../interfaces/RecurringTask.interface';
import Task from '../../../interfaces/Task.interface';
import Category from '../../../interfaces/Category.interface';
import api from '../../../axios';

import { useDispatch, useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';

import { editTaskSliderMarks, editTaskSliderMarksMobile } from '../TaskListItem/TaskDialog/editTaskSliderMarks';
import { createRecurringTask, updateRecurringTask } from '../../../store/recurringTaskSlice';

const emptyTaskData: Partial<RecurringTask> = {
  id: 0,
  title: '',
  description: '',
  energy: 4,
  time: 2,
  priority: 1,
  startDate: '',
  interval: 'daily',
  parentTaskId: null,
  categoryId: null,
}

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

// memoized selector to find a task by its ID
const selectTaskById = (id: number) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.find((task: Task) => task.id === id)
  }
);

// selector to get the tasks list from the state
const selectRecurringTasks = (state: any) => state.recurringTasks;

// memoized selector to find a task by its ID
const selectRecurringTaskById = (id: number) => createSelector(
  [selectRecurringTasks],
  (tasks) => {
    return tasks.recurringTasks.find((task: RecurringTask) => task.id === id)
  }
);

// selector to get the categories list from the state
const selectCategories = (state: any) => state.categories;

const selectSelectedCategoryId = () => createSelector(
  [selectCategories],
  (categories) => categories.selectedCategoryId
);

interface RecurringTaskDialogProps {
  onSave: () => void;
  onCancel: () => void;
  addMode: Boolean;
  parentTaskId: number | null;
  recurringTaskId: number | null; // can be null if dialog in add mode
}

export default function RecurringTaskDialog(props: RecurringTaskDialogProps) {
  const { onSave, onCancel, addMode, parentTaskId, recurringTaskId } = props;

  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // redux
  const localTasks: Task[] = useSelector(selectTasks).normalizedTasks;
  const parentTaskData: Task | null = parentTaskId !== null ? useSelector(selectTaskById(parentTaskId)) : null;
  const originalRecurringTaskData: RecurringTask = recurringTaskId !== null ? useSelector(selectRecurringTaskById(recurringTaskId)) : emptyTaskData;
  const localCategories: Category[] = useSelector(selectCategories).categories;
  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());

  let categoryIdToUse: number | null = 0;
  if (parentTaskData) { // first try parent category
    categoryIdToUse = parentTaskData.categoryId;
  } else if (addMode) { // second try selected category
    categoryIdToUse = localSelectedCategoryId;
  } else { // thirdly try existing category (generally the case for parentless tasks and will default null)
    categoryIdToUse = originalRecurringTaskData.categoryId;
  }
  const [ recurringTaskData, setRecurringTaskData ] = React.useState<RecurringTask>({
    ...originalRecurringTaskData,
    parentTaskId: parentTaskId,
    categoryId: categoryIdToUse === null ? 0 : categoryIdToUse // shift null to 0 for use in select component
  });
  const [ open, setOpen ] = React.useState(true); // by default open the modal as it is conditionally rendered in parent
  const [ parentTaskNames, setParentTaskNames ] = React.useState<string[] | null>(null);
  const [ loading, setLoading ] = React.useState(false);

  const handleDialogClose = () => {
    onCancel();
    setOpen(false);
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
    
    let saveData: RecurringTask = {...recurringTaskData};

    // local components use 0 for null, replace this before posting to API
    if (saveData.categoryId === 0) {
      saveData.categoryId = null;
    }

    if (addMode) {
      if (typeof parentTaskId === 'number') {
        saveData = {
          ...saveData,
          parentTaskId: parentTaskId
        };
      }

      api.post(`/recurring/create`, saveData)
        .then((res) => {
          console.log(res);
          const savedTask: RecurringTask = res.data;

          dispatch(createRecurringTask(savedTask));
          setOpen(false);
          setLoading(false);

          onSave();
        })
        .catch((err) => {
          console.log(err);
          setLoading(false);
        });
    } else {
      api.put(`/recurring/update/${saveData.id}`, saveData)
        .then((res) => {
          console.log(res);
          const savedTask: RecurringTask = res.data;

          dispatch(updateRecurringTask(savedTask));
          setOpen(false);
          setLoading(false);

          onSave();
        })
        .catch((err) => {
          console.log(err);
          setLoading(false);
        });
    }
  }

  React.useEffect(() => {
    if (recurringTaskData.parentTaskId && parentTaskData) {
      const reverseTree = buildReverseTree(localTasks, recurringTaskData.parentTaskId);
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
          onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();
          },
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
        <Grid sx={{ mb: 2 }} container spacing={1}>
          <Grid size={12} >
            <TextField
              value={recurringTaskData.title}
              onChange={(e) => { setRecurringTaskData({
                ...recurringTaskData,
                title: e.target.value
              }); }}
              sx={{ mt: 0 }}
              autoFocus
              required
              margin="dense"
              id="name"
              label="Title"
              fullWidth
              variant="standard"
            />
          </Grid>
        </Grid>

        <Grid sx={{ mb: 2 }} container spacing={1}>
          <Grid size={isMobile ? 6 : 4} >
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Category</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={recurringTaskData.categoryId}
                label="Category"
                disabled={parentTaskId !== null}
                onChange={(e) => {
                  setRecurringTaskData({
                    ...recurringTaskData,
                    categoryId: e.target.value ? Number(e.target.value) : null
                  });
                }}
              >
                <MenuItem value={0}>None</MenuItem>
                { localCategories.map((category: Category) => (
                  <MenuItem key={category.id} value={category.id}>{category.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={isMobile ? 6 : 4}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                format="YYYY/MM/DD"
                value={recurringTaskData.startDate ? dayjs.utc(recurringTaskData.startDate).local() : null}
                onChange={(val) => {
                  if (val && val.isValid()) {
                    setRecurringTaskData({
                      ...recurringTaskData,
                      startDate: val.utc().toISOString(),
                    });
                  } else {
                    setRecurringTaskData({
                      ...recurringTaskData,
                      startDate: '',
                    });
                  }
                }}
                label="Start Date"
              />
            </LocalizationProvider>
          </Grid>
          <Grid size={isMobile ? 12 : 4} sx={{ pt: isMobile ? 1 : 0 }}>
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Interval</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={recurringTaskData.interval}
                label="Interval"
                onChange={(e) => {
                  setRecurringTaskData({
                    ...recurringTaskData,
                    interval: e.target.value as Interval
                  });
                }}
              >
                <MenuItem value={'daily'}>Daily</MenuItem>
                <MenuItem value={'weekly'}>Weekly</MenuItem>
                <MenuItem value={'monthly'}>Monthly</MenuItem>
                <MenuItem value={'yearly'}>Yearly</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        
        <TextField
          label="Description"
          value={recurringTaskData.description}
          onChange={(e) => {
            setRecurringTaskData({
              ...recurringTaskData,
              description: e.target.value
            });
          }}
          sx={{ paddingBottom: 2 }}
          multiline
          rows={4}
          fullWidth
        />
        <Grid container spacing={1} sx={{ paddingX: isMobile ? 2 : 3, pl: 0, paddingY: 1, width: '100%' }}>
          <Grid size={1.5}>
            <ElectricBoltIcon sx={{ mt: isMobile ? 1.5 : 0.5 }} />
          </Grid>
          <Grid size={10.5}>
            <Slider
              aria-label="Energy"
              value={recurringTaskData.energy}
              onChange={(e: any) => {
                setRecurringTaskData({
                  ...recurringTaskData,
                  energy: e.target.value
                });
              }}
              defaultValue={1}
              min={1}
              max={5}
              step={1}
              valueLabelDisplay="auto"
              marks={isMobile ? editTaskSliderMarksMobile.energy : editTaskSliderMarks.energy}
            />
          </Grid>
        </Grid>
        <Grid container spacing={1} sx={{ paddingX: isMobile ? 2 : 3, pl: 0, paddingY: 1, width: '100%' }}>
          <Grid size={1.5}>
            <FlagIcon sx={{ mt: isMobile ? 1.5 : 0.5 }} />
          </Grid>
          <Grid size={10.5}>
            <Slider
              aria-label="Priority"
              value={recurringTaskData.priority}
              onChange={(e: any) => {
                setRecurringTaskData({
                  ...recurringTaskData,
                  priority: e.target.value
                });
              }}
              defaultValue={1}
              min={1}
              max={5}
              step={1}
              valueLabelDisplay="auto"
              marks={isMobile ? editTaskSliderMarksMobile.priority : editTaskSliderMarks.priority}
            />
          </Grid>
        </Grid>
        <Grid container spacing={1} sx={{ paddingX: isMobile ? 2 : 3, pl: 0, paddingY: 1, width: '100%' }}>
          <Grid size={1.5}>
            <AccessAlarmIcon sx={{ mt: isMobile ? 1.5 : 0.5 }} />
          </Grid>
          <Grid size={10.5}>
            <Slider
              aria-label="Time"
              value={recurringTaskData.time}
              onChange={(e: any) => {
                setRecurringTaskData({
                  ...recurringTaskData,
                  time: e.target.value
                });
              }}
              defaultValue={2}
              min={1}
              max={5}
              step={1}
              valueLabelDisplay="auto"
              marks={isMobile ? editTaskSliderMarksMobile.time : editTaskSliderMarks.time}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={handleDialogClose}>Cancel</Button>
        <Button
          variant="contained"
          loading={loading}
          onClick={(e) => { e.preventDefault(); handleDialogSave() }}
          disabled={!recurringTaskData.title || (recurringTaskData.startDate === '' && !dayjs(recurringTaskData.startDate).isValid())}
        >{addMode ? 'Create' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  )
}