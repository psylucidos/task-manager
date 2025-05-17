import * as React from 'react';
// mui
import {
  IconButton,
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
  ListItemText,
  Menu,
  MenuItem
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
import { deleteRecurringTask, updateRecurringTask } from '../../../store/slices/recurringTaskSlice';
import { selectRecurringTaskById } from '../../../store/selectors/recuringTaskSelectors';
import { selectTaskById } from '../../../store/selectors/taskSelectors';
// dayjs
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// types
import Task from '../../../interfaces/Task.interface';
import RecurringTask from '../../../interfaces/RecurringTask.interface';
// axios
import api from '../../../axios';

interface RecurringTaskItemActionsProps {
  taskId: number;
  parentTaskId: number | null;
  isHovered: boolean;
}

export default function RecurringTaskItemActions(props: RecurringTaskItemActionsProps) {
  // props
  const recurringTaskId = props.taskId;
  const parentTaskId = props.taskId;
  const isHovered = props.isHovered;

  // hooks
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // redux
  const localRecurringTask: RecurringTask = useSelector(selectRecurringTaskById(recurringTaskId)) as RecurringTask;
  const localParentTask: Task | null = parentTaskId ? useSelector(selectTaskById(parentTaskId)) as Task : null;

  // state
  const [ doneForTodayButtonHovered, setDoneForTodayButtonHovered ] = React.useState(false);
  const [ confirmDeleteDialogStatus, setConfirmDeleteDialogStatus ] = React.useState(false);
  const [ confirmDeleteLoading, setConfirmDeleteLoading ] = React.useState(false);
  const [ mobileMenuAnchorEl, setMobileMenuAnchorEl ] = React.useState<null | HTMLElement>(null);
  const handleMobileMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMobileMenuAnchorEl(event.currentTarget);
  };
  const handleMobileMenuClose = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setMobileMenuAnchorEl(null);
  };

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
    <React.Fragment>
      {/* conditionally render buttons if user is hovering over task */}
      { (isHovered && !isMobile) &&
        <React.Fragment>
          { (localRecurringTask.touchDate === dayjs().startOf('day').utc().toISOString()) &&
            <Tooltip title="Remove 'Marked as Done for Today'">
              <IconButton
                sx={{ color: 'lightgrey', p: isMobile ? 0 : '' }}
                onClick={(e) => { e.stopPropagation(); handleLocalDoneForTodayRemoval(); }}
                onMouseEnter={() => setDoneForTodayButtonHovered(true)}
                onMouseLeave={() => setDoneForTodayButtonHovered(false)}
              >
                { doneForTodayButtonHovered ? (
                  <ClearIcon />
                ) : (
                  <EventAvailableIcon />
                )}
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
            >
              <ListItemIcon>
                <ClearIcon />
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
          <Button onClick={(e) => { e.stopPropagation(); setConfirmDeleteDialogStatus(false)}}>Cancel</Button>
          <Button loading={confirmDeleteLoading} onClick={(e) => { e.stopPropagation(); handleLocalConfirmDeleteButtonClick(); }} autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}