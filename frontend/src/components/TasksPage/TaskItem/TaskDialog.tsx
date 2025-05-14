import * as React from 'react';
// mui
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
import {
  LocalizationProvider,
  DatePicker
} from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// icons
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import FlagIcon from '@mui/icons-material/Flag';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
import { createTask, updateSubtasksCategory, updateTask } from '../../../store/tasksSlice';
import { updateRecurringTasksCategoryByParentList } from '../../../store/recurringTaskSlice';
import { updateEventsCategoryByParentList } from '../../../store/eventsSlice';
import Category from '../../../interfaces/Category.interface';
import { setSelectedCategory } from '../../../store/categoriesSlice';
// dayjs
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(customParseFormat);
import 'dayjs/locale/en-gb';
// types
import Task from '../../../interfaces/Task.interface';
// axios
import api from '../../../axios';
// components
import { editTaskSliderMarks, editTaskSliderMarksMobile } from './TaskDialog/editTaskSliderMarks';

const emptyTaskData: Task = {
  id: 0,
  title: '',
  description: '',
  energy: 3,
  time: 2,
  priority: 3,
  dueDate: null,
  parentTaskId: null,
  categoryId: null,
  completed: false,
  touchDate: '',
  subtaskIds: []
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

// selector to get the categories list from the state
const selectCategories = (state: any) => state.categories;

const selectSelectedCategoryId = () => createSelector(
  [selectCategories],
  (categories) => categories.selectedCategoryId
);

interface TaskDialogProps {
  onSave: (task: Task) => void;
  onCancel: () => void;
  addMode: Boolean;
  parentTaskId: number | null;
  taskId: number | null; // can be null if dialog in add mode
}

export default function TaskDialog(props: TaskDialogProps) {
  const { onSave, onCancel, addMode, parentTaskId, taskId } = props;

  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // redux
  const localTasks: Task[] = useSelector(selectTasks).normalizedTasks;
  const parentTaskData: Task | null = parentTaskId !== null ? useSelector(selectTaskById(parentTaskId)) : null;
  const originalTaskData: Task = taskId !== null ? useSelector(selectTaskById(taskId)) : emptyTaskData;
  const localCategories: Category[] = useSelector(selectCategories).categories;
  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());

  let categoryIdToUse: number | null = 0;
  if (parentTaskData) { // first try parent category
    categoryIdToUse = parentTaskData.categoryId;
  } else if (addMode) { // second try selected category
    categoryIdToUse = localSelectedCategoryId;
  } else { // thirdly try existing category (generally the case for parentless tasks and will default null)
    categoryIdToUse = originalTaskData.categoryId;
  }
  const [ taskData, setTaskData ] = React.useState<Task>({
    ...originalTaskData,
    parentTaskId: parentTaskId,
    categoryId: categoryIdToUse === null ? 0 : categoryIdToUse // shift null to 0 for use in select component
  });
  const [ open, setOpen ] = React.useState(true); // by default open the modal as it is conditionally rendered in parent
  const [ parentTaskNames, setParentTaskNames ] = React.useState<string[] | null>(null);
  const [ loading, setLoading ] = React.useState(false);

  const handleDialogClose = () => {
    onCancel();
    setOpen(false);
    setTaskData(originalTaskData);
  }

  const buildReverseTree = (tasks: Task[], currentTaskId: number = taskData.id, reverseTree: Task[] = []): Task[] => {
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

  const buildChildIdList = (tasks: Task[], currentTaskId: number = taskData.id, childIdList: number[] = []): number[] => {
    if (tasks.length > 0) {
      for (let i = 0; i < tasks.length; i += 1) {
        if (tasks[i].id == currentTaskId) {
          childIdList.push(tasks[i].id);
          const subtasks: number[] = tasks[i].subtaskIds;
          for (let n = 0; n < subtasks.length; n += 1) {
            childIdList = buildChildIdList(tasks, subtasks[n], childIdList);
          }
        }
      }

      return childIdList;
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
    
    let saveData: Task = {...taskData};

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

      api.post(`/tasks/normalized/create`, saveData)
        .then((res) => {
          console.log(res);
          const savedTask: Task = res.data;

          dispatch(createTask(savedTask));
          setOpen(false);
          setTaskData(originalTaskData);
          setLoading(false);

          // if the user has created or updated a task into a different category, change view to that category
          if (localSelectedCategoryId !== null && localSelectedCategoryId !== saveData.categoryId) {
            dispatch(setSelectedCategory(saveData.categoryId));
          } else {
            // otherwise update the local tasks list to reflect category cascade changes
            dispatch(updateSubtasksCategory(savedTask));
          }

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

          // if the user has created or updated a task into a different category, change view to that category
          if (localSelectedCategoryId !== null && localSelectedCategoryId !== saveData.categoryId) {
            dispatch(setSelectedCategory(saveData.categoryId));
          } else {
            // otherwise update the local tasks list to reflect category cascade changes
            dispatch(updateSubtasksCategory(savedTask));
            const childIdList = buildChildIdList(localTasks, saveData.id);
            dispatch(updateRecurringTasksCategoryByParentList({
              category: savedTask.category,
              parentIds: childIdList
            }));
            dispatch(updateEventsCategoryByParentList({
              category: savedTask.category,
              parentIds: childIdList
            }));
          }

          onSave(saveData);
        })
        .catch((err) => {
          console.log(err);
          setLoading(false);
        });
    }
  }

  React.useEffect(() => {
    if (addMode) {
      if (taskData.parentTaskId && parentTaskData) {
        const reverseTree = buildReverseTree(localTasks, taskData.parentTaskId);
        const parentNames = getParentTasksList(reverseTree);
        parentNames.push(parentTaskData.title);
        setParentTaskNames(parentNames);
      } else {
        setParentTaskNames([]); // no parents
      }
    } else {
      const reverseTree = buildReverseTree(localTasks, taskData.id);
      const parentNames = getParentTasksList(reverseTree);
      setParentTaskNames(parentNames);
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
              value={taskData.title}
              onChange={(e) => { setTaskData({
                ...taskData,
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
          <Grid size={7} >
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Category</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={taskData.categoryId ? taskData.categoryId : 0}
                label="Category"
                disabled={parentTaskId !== null}
                onChange={(e) => {
                  setTaskData({
                    ...taskData,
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
          <Grid size={5}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                format="YYYY/MM/DD"
                slotProps={{
                  actionBar: {
                    actions: ['clear', 'cancel', 'accept'], // enables clear button
                  },
                }}
                value={taskData.dueDate ? dayjs.utc(taskData.dueDate).local() : null}
                onChange={(val) => {
                  if (val && val.isValid()) {
                    setTaskData({
                      ...taskData,
                      dueDate: val.utc().toISOString(),
                    });
                  } else {
                    setTaskData({
                      ...taskData,
                      dueDate: '',
                    });
                  }
                }}
                label="Due Date"
              />
            </LocalizationProvider>
          </Grid>
        </Grid>
        
        <TextField
          label="Description"
          value={taskData.description}
          onChange={(e) => {
            setTaskData({
              ...taskData,
              description: e.target.value
            });
          }}
          sx={{ paddingBottom: 1 }}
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
              value={taskData.energy}
              onChange={(e: any) => {
                setTaskData({
                  ...taskData,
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
              value={taskData.priority}
              onChange={(e: any) => {
                setTaskData({
                  ...taskData,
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
              value={taskData.time}
              onChange={(e: any) => {
                setTaskData({
                  ...taskData,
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
          disabled={!taskData.title || (taskData.dueDate === '' && !dayjs(taskData.dueDate).isValid())}
        >{addMode ? 'Create' : 'Save'}</Button>
      </DialogActions>
    </Dialog>
  )
}