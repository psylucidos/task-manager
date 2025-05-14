import * as React from 'react';
// mui
import {
  Box,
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
import DeleteIcon from '@mui/icons-material/Delete';
import DoneIcon from '@mui/icons-material/Done';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ReplayIcon from '@mui/icons-material/Replay';
import PublishedWithChangesIcon from '@mui/icons-material/PublishedWithChanges';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ClearIcon from '@mui/icons-material/Clear';
import MoreVertIcon from '@mui/icons-material/MoreVert';
// redux
import { useDispatch, useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
import { deleteRecurringTask, updateRecurringTask } from '../../../store/recurringTaskSlice';
// dayjs
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// types
import RecurringTask from '../../../interfaces/RecurringTask.interface';
import Task from '../../../interfaces/Task.interface';
// axios
import api from '../../../axios';
// components
import TaskListRecurringItemContent from './TaskListRecurringItemContent';
import RecurringTaskDialog from './RecurringTaskDialog';

// selector to get the tasks list from the state
const selectRecurringTasks = (state: any) => state.recurringTasks;

// memoized selector to find a task by its ID
const selectRecurringTaskById = (id: number) => createSelector(
  [selectRecurringTasks],
  (tasks) => {
    return tasks.recurringTasks.find((task: Task) => task.id === id)
  }
);

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

// memoized selector to find a task by its ID
const selectTaskById = (id: number) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.find((task: Task) => task.id === id)
  }
);

interface RecurringTaskListItemProps {
  padding: number;
  parentTaskId: number | null;
  recurringTaskId: number;
}

export default function TaskListRecurringItem(props: RecurringTaskListItemProps) {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const recurringTaskId: number = props.recurringTaskId;
  const inheritedPadding: number = isMobile ? props.padding / 2 : props.padding;
  const parentTaskId: number | null = props.parentTaskId;

  // fetching task data from Redux state
  const localRecurringTask: RecurringTask = useSelector(selectRecurringTaskById(recurringTaskId));
  const localParentTask: Task | null = parentTaskId ? useSelector(selectTaskById(parentTaskId)) : null;

  const [ confirmDeleteDialogStatus, setConfirmDeleteDialogStatus ] = React.useState(false);
  const [ confirmDeleteLoading, setConfirmDeleteLoading ] = React.useState(false);
  const [ itemIsHovered, setItemIsHovered ] = React.useState<boolean>(false);
  const [ hoveredDoneForTodayButtonTaskId, setHoveredDoneForTodayButtonTaskId ] = React.useState<number | null>(null);

  const [ mobileMenuAnchorEl, setMobileMenuAnchorEl ] = React.useState<null | HTMLElement>(null);
  const handleMobileMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMobileMenuAnchorEl(event.currentTarget);
  };
  const handleMobileMenuClose = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMobileMenuAnchorEl(null);
  };

  // edit recurring task dialog
  const [ editRecurringTaskDialogStatus, setEditRecurringTaskDialogStatus ] = React.useState(false);
  
  const openEditDialog = () => setEditRecurringTaskDialogStatus(true);
  const closeEditDialog = () => setEditRecurringTaskDialogStatus(false);

  const handleEditDialogSave = () => {
    setEditRecurringTaskDialogStatus(false);
  }

  const handleLocalCompleteToggle = () => {
    if (localRecurringTask.completed) {
      api.put(`/recurring/uncomplete/${localRecurringTask.id}`)
        .then((res) => {
          console.log(res);
          const updatedTask: RecurringTask = res.data;
          
          dispatch(updateRecurringTask(updatedTask));
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      api.put(`/recurring/complete/${localRecurringTask.id}`, {
        date: dayjs().startOf('day').utc().toISOString()
      })
        .then((res) => {
          console.log(res);
          const updatedTask: RecurringTask = res.data;
          
          dispatch(updateRecurringTask(updatedTask));
        })
        .catch((err) => {
          console.log(err);
        });
    }
  }

  const handleLocalDoneForTodayRemoval = () => {
      api.put(`/recurring/update/${localRecurringTask.id}`, {
        touchDate: null
      })
        .then((res) => {
          console.log(res);
          const updatedTask: RecurringTask = res.data;
          
          dispatch(updateRecurringTask(updatedTask));
        })
        .catch((err) => {
          console.log(err);
        });
    }

  const handleLocalPermCompleteToggle = () => {
    if (localRecurringTask.permanentlyCompleted) {
      api.put(`/recurring/permuncomplete/${localRecurringTask.id}`)
        .then((res) => {
          console.log(res);
          const updatedTask: RecurringTask = res.data;
          
          dispatch(updateRecurringTask(updatedTask));
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      api.put(`/recurring/permcomplete/${localRecurringTask.id}`, {
        date: dayjs().startOf('day').utc().toISOString()
      })
        .then((res) => {
          console.log(res);
          const updatedTask: RecurringTask = res.data;
          
          dispatch(updateRecurringTask(updatedTask));
        })
        .catch((err) => {
          console.log(err);
        });
    }
  }

  const handleLocalConfirmDeleteButtonClick = () => {
    setConfirmDeleteLoading(true);

    api.delete(`/recurring/delete/${recurringTaskId}`)
      .then((res) => {
        console.log(res);

        if (res.data.affected) {
          dispatch(deleteRecurringTask(recurringTaskId));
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
            sx={{ p: isMobile ? 1 : '' }}
            disabled={localRecurringTask.completed || localRecurringTask.permanentlyCompleted} // this is just to change the color
            disableRipple // this stops it from functioning like a button
          >
            <RestartAltIcon />
          </IconButton>
        </ListItemIcon>

        {/* task information */}
        <TaskListRecurringItemContent
          recurringTaskId={localRecurringTask.id}
        />

        {/* conditionally render buttons if user is hovering over task */}
        { (itemIsHovered && !isMobile) &&
          <React.Fragment>
            { (localRecurringTask.touchDate === dayjs().startOf('day').utc().toISOString()) &&
              <Tooltip title="Remove 'Marked as Done for Today'">
                <IconButton
                  sx={{ color: 'lightgrey', p: isMobile ? 0 : '' }}
                  onClick={(e) => { e.stopPropagation(); handleLocalDoneForTodayRemoval(); }}
                  onMouseEnter={() => setHoveredDoneForTodayButtonTaskId(localRecurringTask.id)}
                  onMouseLeave={() => setHoveredDoneForTodayButtonTaskId(null)}
                >
                  { hoveredDoneForTodayButtonTaskId === localRecurringTask.id ?
                    <ClearIcon />
                  :
                    <EventAvailableIcon />
                  }
                </IconButton>
              </Tooltip>
            }

            {/* complete / uncomplete button */}
            { (!localParentTask?.completed && !localRecurringTask.permanentlyCompleted) &&
              <Tooltip
                title={ localRecurringTask.completed ? 'Undo Task Completion' : 'Complete Task' }
              >
                <span>
                  <IconButton
                    sx={{ color: 'lightgrey', p: isMobile ? 0 : '' }}
                    disabled={ localParentTask ? localParentTask.completed : false }
                    onClick={(e) => { e.stopPropagation(); handleLocalCompleteToggle(); }}
                  >
                    { localRecurringTask.completed ?
                      <ReplayIcon />
                    :
                      <DoneIcon
                        color='primary'
                      />
                    }
                  </IconButton>
                </span>
              </Tooltip>
            }

            { !localParentTask?.completed &&
              <Tooltip
                title={ localRecurringTask.permanentlyCompleted ? 'Undo Permanent Completion' : 'Permanently Complete' }
              >
                <span>
                  <IconButton
                    sx={{ color: 'lightgrey', p: isMobile ? 0 : '' }}
                    disabled={ localParentTask ? localParentTask.completed : false }
                    onClick={(e) => { e.stopPropagation(); handleLocalPermCompleteToggle(); }}
                  >
                    { localRecurringTask.permanentlyCompleted ?
                      <ReplayIcon />
                    :
                      <PublishedWithChangesIcon
                        color='primary'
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

        { isMobile && (
          <React.Fragment>
            <IconButton
              onClick={handleMobileMenuClick}
            >
              <MoreVertIcon />
            </IconButton>
            <Menu anchorEl={mobileMenuAnchorEl} open={Boolean(mobileMenuAnchorEl)} onClose={handleMobileMenuClose}>
            {localRecurringTask.touchDate === dayjs().startOf('day').utc().toISOString() && (
              <MenuItem
                onClick={(e) => {
                  handleMobileMenuClose(e);
                  handleLocalDoneForTodayRemoval();
                }}
                onMouseEnter={() => setHoveredDoneForTodayButtonTaskId(localRecurringTask.id)}
                onMouseLeave={() => setHoveredDoneForTodayButtonTaskId(null)}
              >
                <ListItemIcon>
                  {hoveredDoneForTodayButtonTaskId === localRecurringTask.id ? (
                    <ClearIcon />
                  ) : (
                    <EventAvailableIcon />
                  )}
                </ListItemIcon>
                <ListItemText primary="Remove 'Done for Today'" />
              </MenuItem>
            )}

            {!localParentTask?.completed && !localRecurringTask.permanentlyCompleted && (
              <MenuItem
                disabled={localParentTask?.completed}
                onClick={(e) => {
                  handleMobileMenuClose(e);
                  handleLocalCompleteToggle();
                }}
              >
                <ListItemIcon>
                  {localRecurringTask.completed ? (
                    <ReplayIcon />
                  ) : (
                    <DoneIcon color="primary" />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    localRecurringTask.completed ? 'Undo Task Completion' : 'Complete Task'
                  }
                />
              </MenuItem>
            )}

            {!localParentTask?.completed && (
              <MenuItem
                disabled={localParentTask?.completed}
                onClick={(e) => {
                  handleMobileMenuClose(e);
                  handleLocalPermCompleteToggle();
                }}
              >
                <ListItemIcon>
                  {localRecurringTask.permanentlyCompleted ? (
                    <ReplayIcon />
                  ) : (
                    <PublishedWithChangesIcon color="primary" />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={
                    localRecurringTask.permanentlyCompleted
                      ? 'Undo Permanent Completion'
                      : 'Permanently Complete'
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
        )}
      </ListItemButton>
      <Divider sx={{ ml: (isMobile ? inheritedPadding+1 : inheritedPadding), mr: isMobile ? '8px' : 'auto' }} />

      {/* dialog for editing */}
      { editRecurringTaskDialogStatus &&
        <RecurringTaskDialog
          parentTaskId={parentTaskId}
          onSave={handleEditDialogSave}
          onCancel={closeEditDialog}
          recurringTaskId={localRecurringTask.id}
          addMode={false}
        />
      }

      {/* dialog to confirm task deletion */}
      <Dialog
        open={confirmDeleteDialogStatus}
        onClose={() => setConfirmDeleteDialogStatus(false)}
      >
        <DialogTitle>
          Delete "{localRecurringTask.title}"?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deleting this task will be permanent!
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
