import * as React from 'react';
// mui
import {
  Box,
  Collapse,
  IconButton,
  ListItemButton,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  Button,
  DialogActions,
  useTheme,
  useMediaQuery,
  Tooltip,
  Divider,
  ListItemText,
  Menu,
  MenuItem,
} from '@mui/material';
// icons
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ReplayIcon from '@mui/icons-material/Replay';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import AddBoxIcon from '@mui/icons-material/AddBox';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import DoneIcon from '@mui/icons-material/Done';
import MoreVertIcon from '@mui/icons-material/MoreVert';
// dayjs
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// redux
import { useDispatch, useSelector } from 'react-redux';
import { deleteTask, updateTask } from '../../../store/tasksSlice';
import { createSelector } from '@reduxjs/toolkit';
// types
import Task from '../../../interfaces/Task.interface';
import Event from '../../../interfaces/Task.interface';
import RecurringTask from '../../../interfaces/RecurringTask.interface';
// components
import TaskDialog from './TaskDialog';
import TaskList from '../TaskList';
import TaskItemContent from './TaskItemContent';
import EventDialog from '../EventItem/EventDialog';
import RecurringTaskDialog from '../RecurringTaskItem/RecurringTaskDialog';
// axios
import api from '../../../axios';

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

// memoized selector to find a task by its ID
const selectTaskById = (id: number) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.find((task: Task) => task.id === id)
  }
);

// memoized selector to find tasks by parentId
const selectTasksByParentId = (parentTaskId: number | null) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.filter((task: Task) => task.parentTaskId === parentTaskId)
  }
);

const selectRecurringTasks = (state: any) => state.recurringTasks;

// memoized selector to find tasks by parentId
const selectRecurringTasksByParentId = (parentTaskId: number | null) => createSelector(
  [selectRecurringTasks],
  (recurringTasks) => {
    return recurringTasks.recurringTasks.filter((task: RecurringTask) => task.parentTaskId === parentTaskId)
  }
);

// selector to get the tasks list from the state
const selectEvents = (state: any) => state.events;

const selectEventsByParentId = (parentTaskId: number | null) => createSelector(
  [selectEvents],
  (events) => {
    return events.events.filter((event: Task) => {
      return event.parentTaskId === parentTaskId;
    })
  }
);

interface TaskItemProps {
  padding: number;
  parentTaskId: number | null;
  taskId: number;
}

export default function TaskItem(props: TaskItemProps) {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const currentISODate: string = dayjs().startOf('day').utc().toISOString();
  const taskId: number = props.taskId;
  const inheritedPadding: number = isMobile ? props.padding / 2 : props.padding;
  const parentTaskId: number | null = props.parentTaskId;

  // fetching task data from Redux state
  const localTask: Task = useSelector(selectTaskById(taskId));
  const localSubtasks: Task[] = useSelector(selectTasksByParentId(taskId));
  const localEvents: Task[] = useSelector(selectEventsByParentId(taskId));
  const localRecurringTasks: RecurringTask[] = useSelector(selectRecurringTasksByParentId(taskId));
  const localParentTask: Task | null = parentTaskId ? useSelector(selectTaskById(parentTaskId)) : null;

  const uncompleteFilter = (item: Task | Event | RecurringTask): boolean => {
    return !item.completed;
  }

  const canCompleteTask: boolean = localSubtasks.filter(uncompleteFilter).length == 0 
    && localEvents.filter(uncompleteFilter).length == 0
    && localRecurringTasks.filter((task: RecurringTask) => !task.permanentlyCompleted).length == 0;

  const [ showSubtasks, setShowSubtasks ] = React.useState(false);
  const [ confirmDeleteDialogStatus, setConfirmDeleteDialogStatus ] = React.useState(false);
  const [ confirmDeleteLoading, setConfirmDeleteLoading ] = React.useState(false);
  const [ hoveredDoneForTodayButtonTaskId, setHoveredDoneForTodayButtonTaskId ] = React.useState<number | null>(null);
  const [ itemIsHovered, setItemIsHovered ] = React.useState<boolean>(false);

  const [ mobileMenuAnchorEl, setMobileMenuAnchorEl ] = React.useState<null | HTMLElement>(null);
  const handleMobileMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMobileMenuAnchorEl(event.currentTarget);
  };
  const handleMobileMenuClose = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMobileMenuAnchorEl(null);
  };

  // edit task dialog
  const [ editTaskDialogStatus, setEditTaskDialogStatus ] = React.useState(false);
  const openEditDialog = () => setEditTaskDialogStatus(true);
  const closeEditDialog = () => setEditTaskDialogStatus(false);
  // add task dialog
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);
  const openAddDialog = () => setAddTaskDialogStatus(true);
  const closeAddDialog = () => setAddTaskDialogStatus(false);
  // add event dialog
  const [ addEventDialogStatus, setAddEventDialogStatus ] = React.useState(false);
  const openEventDialog = () => setAddEventDialogStatus(true);
  const closeEventDialog = () => setAddEventDialogStatus(false);
  // add recurring task dialog
  const [ addRecurringTaskDialogStatus, setAddRecurringTaskDialogStatus ] = React.useState(false);
  const openRecurringTaskDialog = () => setAddRecurringTaskDialogStatus(true);
  const closeRecurringTaskDialog = () => setAddRecurringTaskDialogStatus(false);

  const handleEditDialogSave = () => {
    setEditTaskDialogStatus(false);
  }

  const handleLocalDropdownClick = (event: any) => {
    event.stopPropagation(); // prevent dialog from opening when button clicked
    setShowSubtasks(!showSubtasks);
  }

  const handleLocalDoneForTodayRemoval = () => {
    api.put(`/tasks/normalized/update/${localTask.id}`, {
      touchDate: null
    })
      .then((res) => {
        console.log(res);
        const updatedTask: Task = res.data;
        
        dispatch(updateTask(updatedTask));
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const handleLocalCompleteToggle = () => {
    const taskToUpdate: Task = { ...localTask, completed: !localTask.completed }; // do we need to include all this data?

    api.put(`/tasks/normalized/update/${taskToUpdate.id}`, taskToUpdate)
      .then((res) => {
        console.log(res);
        const updatedTask: Task = res.data;
        
        dispatch(updateTask(updatedTask));
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const handleLocalConfirmDeleteButtonClick = () => {
    setConfirmDeleteLoading(true);

    api.delete(`/tasks/normalized/delete/${taskId}`)
      .then((res) => {
        console.log(res);

        if (res.data.affected) {
          dispatch(deleteTask(localTask.id));
          setConfirmDeleteLoading(false);
          setConfirmDeleteDialogStatus(false);
        } else {
          console.error('something went wrong with deleting a task!');
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setConfirmDeleteLoading(false);
      })
  }

  return (
    <Box>
      <ListItemButton
        sx={{ pl: inheritedPadding+1, pr: isMobile ? 1 : '' }}
        onMouseEnter={() => setItemIsHovered(true)}
        onMouseLeave={() => setItemIsHovered(false)}
        onClick={openEditDialog}
      >
        {/* dropdown button with dynamic icon */}
        <ListItemIcon
          sx={{ minWidth: isMobile ? 36 : 46, color: 'lightgrey' }}
        >
          <IconButton
            disabled={
              (localSubtasks.length + localEvents.length + localRecurringTasks.length) === 0
            }
            sx={{ p: isMobile ? 1 : '' }}
            onClick={handleLocalDropdownClick}
          >
            { showSubtasks ? <KeyboardArrowDownIcon /> : <KeyboardArrowRightIcon/> }
          </IconButton>
        </ListItemIcon>

        {/* task information */}
        <TaskItemContent
          taskId={localTask.id}
        />

        {/* conditionally render buttons if user is hovering over task */}
        { (itemIsHovered && !isMobile) &&
          <React.Fragment>
            {/* 'marked as done for today' icon / removal button */}
            { (localTask.touchDate === currentISODate) &&
              <Tooltip title="Remove 'Marked as Done for Today'">
                <IconButton
                  sx={{ color: 'lightgrey', p: isMobile ? 0 : '' }}
                  onClick={(e) => { e.stopPropagation(); handleLocalDoneForTodayRemoval(); }}
                  onMouseEnter={() => setHoveredDoneForTodayButtonTaskId(localTask.id)}
                  onMouseLeave={() => setHoveredDoneForTodayButtonTaskId(null)}
                >
                  { hoveredDoneForTodayButtonTaskId === localTask.id ?
                    <ClearIcon />
                  :
                    <EventAvailableIcon />
                  }
                </IconButton>
              </Tooltip>
            }

            {/* add subtask button */}
            { !localTask.completed &&
              <Tooltip title="Add Subtask">
                <IconButton
                  sx={{ color: 'lightgrey' }}
                  onClick={(e) => { e.stopPropagation(); openAddDialog(); }}
                >
                  <AddIcon />
                </IconButton>
              </Tooltip>
            }
            
            {/* add event button */}
            { !localTask.completed &&
              <Tooltip title="Add Event">
                <IconButton
                  sx={{ color: 'lightgrey' }}
                  onClick={(e) => { e.stopPropagation(); openEventDialog(); }}
                >
                  <AddBoxIcon />
                </IconButton>
              </Tooltip>
            }

            {/* add recurring task button */}
            { !localTask.completed &&
              <Tooltip title="Add Recurring Task">
                <IconButton
                  sx={{ color: 'lightgrey' }}
                  onClick={(e) => { e.stopPropagation(); openRecurringTaskDialog(); }}
                >
                  <AddCircleIcon />
                </IconButton>
              </Tooltip>
            }

            {/* complete / uncomplete button */}
            { !localParentTask?.completed &&
              <Tooltip title={
                localTask.completed ? 'Undo Task Completion'
                  : (!canCompleteTask ? 'Cannot Complete Task' : 'Complete Task')
                }>
                <span>
                  <IconButton
                    sx={{ color: 'lightgrey', p: isMobile ? 0 : '' }}
                    disabled={!canCompleteTask}
                    onClick={(e) => { e.stopPropagation(); handleLocalCompleteToggle(); }}
                  >
                    { localTask.completed ?
                      <ReplayIcon />
                    :
                      <DoneIcon
                        color={!canCompleteTask ? 'disabled' : 'primary'}
                      />
                    }
                  </IconButton>
                </span>
              </Tooltip>
            }

            {/* delete button */}
            <IconButton
              sx={{ color: 'lightgrey' }}
              onClick={(e) => { e.stopPropagation(); setConfirmDeleteDialogStatus(true); }}
            >
              <DeleteIcon />
            </IconButton>
          </React.Fragment>
        }

        { isMobile &&
          <React.Fragment>
            <IconButton
              onClick={handleMobileMenuClick}
            >
              <MoreVertIcon />
            </IconButton>
            <Menu anchorEl={mobileMenuAnchorEl} open={Boolean(mobileMenuAnchorEl)} onClose={handleMobileMenuClose}>
              {localTask.touchDate === currentISODate && (
                <MenuItem
                  onClick={(e) => {
                    handleMobileMenuClose(e);
                    handleLocalDoneForTodayRemoval();
                  }}
                  onMouseEnter={() => setHoveredDoneForTodayButtonTaskId(localTask.id)}
                  onMouseLeave={() => setHoveredDoneForTodayButtonTaskId(null)}
                >
                  <ListItemIcon>
                    {hoveredDoneForTodayButtonTaskId === localTask.id ? (
                      <ClearIcon />
                    ) : (
                      <EventAvailableIcon />
                    )}
                  </ListItemIcon>
                  <ListItemText primary="Remove 'Done for Today'" />
                </MenuItem>
              )}

              {!localTask.completed && (
                <>
                  <MenuItem
                    onClick={(e) => {
                      handleMobileMenuClose(e);
                      openAddDialog();
                    }}
                  >
                    <ListItemIcon>
                      <AddIcon />
                    </ListItemIcon>
                    <ListItemText primary="Add Subtask" />
                  </MenuItem>
                  <MenuItem
                    onClick={(e) => {
                      handleMobileMenuClose(e);
                      openEventDialog();
                    }}
                  >
                    <ListItemIcon>
                      <AddBoxIcon />
                    </ListItemIcon>
                    <ListItemText primary="Add Event" />
                  </MenuItem>
                  <MenuItem
                    onClick={(e) => {
                      handleMobileMenuClose(e);
                      openRecurringTaskDialog();
                    }}
                  >
                    <ListItemIcon>
                      <AddCircleIcon />
                    </ListItemIcon>
                    <ListItemText primary="Add Recurring Task" />
                  </MenuItem>
                </>
              )}

              {!localParentTask?.completed && (
                <MenuItem
                  disabled={!canCompleteTask}
                  onClick={(e) => {
                    if (canCompleteTask) {
                      handleMobileMenuClose(e);
                      handleLocalCompleteToggle();
                    }
                  }}
                >
                  <ListItemIcon>
                    {localTask.completed ? (
                      <ReplayIcon />
                    ) : (
                      <DoneIcon color={!canCompleteTask ? 'disabled' : 'primary'} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      localTask.completed
                        ? 'Undo Task Completion'
                        : 'Complete Task'
                    }
                  />
                </MenuItem>
              )}

              <MenuItem
                onClick={(e) => {
                  handleMobileMenuClose(e);
                  setConfirmDeleteDialogStatus(true);
                }}
              >
                <ListItemIcon>
                  <DeleteIcon />
                </ListItemIcon>
                <ListItemText primary="Delete Task" />
              </MenuItem>
            </Menu>
          </React.Fragment>
        }
      </ListItemButton>
      <Divider sx={{ ml: (isMobile ? inheritedPadding+1 : inheritedPadding), mr: isMobile ? '8px' : 'auto' }} />

      {/* subtasks list */}
      <Collapse in={showSubtasks} timeout="auto" unmountOnExit>
        <TaskList
          parentTaskId={localTask.id}
          padding={inheritedPadding}
        />
      </Collapse>

      {/* dialog for editing */}
      { editTaskDialogStatus &&
        <TaskDialog
          parentTaskId={parentTaskId}
          onSave={handleEditDialogSave}
          onCancel={closeEditDialog}
          taskId={localTask.id}
          addMode={false}
        />
      }

      {/* dialog for adding subtask */}
      { addTaskDialogStatus &&
        <TaskDialog
          onSave={() => { setShowSubtasks(true); closeAddDialog () }}
          onCancel={closeAddDialog}
          parentTaskId={localTask.id}
          taskId={null}
          addMode={true}
        /> }

      {/* dialog for adding event */}
      { addEventDialogStatus &&
        <EventDialog
          onSave={() => { setShowSubtasks(true); closeEventDialog(); }}
          onCancel={closeEventDialog}
          parentTaskId={localTask.id}
          eventId={null}
          addMode={true}
        /> }

      {/* dialog for adding event */}
      { addRecurringTaskDialogStatus &&
        <RecurringTaskDialog
          onSave={() => { setShowSubtasks(true); closeRecurringTaskDialog(); }}
          onCancel={closeRecurringTaskDialog}
          parentTaskId={localTask.id}
          recurringTaskId={null}
          addMode={true}
        /> }

      {/* dialog to confirm task deletion */}
      <Dialog
        open={confirmDeleteDialogStatus}
        onClose={() => setConfirmDeleteDialogStatus(false)}
      >
        <DialogTitle>
          Delete "{localTask.title}"?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deleting this task will delete all {localSubtasks.length} subtasks(s).
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteDialogStatus(false)}>Cancel</Button>
          <Button loading={confirmDeleteLoading} onClick={() => { handleLocalConfirmDeleteButtonClick(); }} autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
