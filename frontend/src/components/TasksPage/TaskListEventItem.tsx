import * as React from 'react';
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
} from '@mui/material';
import {
  Delete,
  Done,
} from '@mui/icons-material';
import EventIcon from '@mui/icons-material/Event';
import ReplayIcon from '@mui/icons-material/Replay';

import Event from '../../interfaces/Event.interface';
import Task from '../../interfaces/Task.interface';
import api from '../../axios';

import { useDispatch, useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
import { deleteEvent, updateEvent } from '../../store/eventsSlice';

import TaskListEventItemContent from './TasksListEventItem/TaskListEventItemContent';
import EventDialog from './TasksListEventItem/EventDialog';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreVertIcon from '@mui/icons-material/MoreVert';

// selector to get the tasks list from the state
const selectEvents = (state: any) => state.events;

// memoized selector to find a task by its ID
const selectEventById = (id: number) => createSelector(
  [selectEvents],
  (events) => {
    return events.events.find((event: Event) => event.id === id)
  }
);

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

const selectTaskById = (id: number) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.find((task: Task) => task.id === id)
  }
);

interface TaskListEventItemProps {
  padding: number;
  parentTaskId: number | null;
  eventId: number;
}

export default function TaskListEventItem(props: TaskListEventItemProps) {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const eventId: number = props.eventId;
  const inheritedPadding: number = isMobile ? props.padding / 2 : props.padding;
  const parentTaskId: number | null = props.parentTaskId;

  // fetching task data from Redux state
  const localEvent: Event = useSelector(selectEventById(eventId));
  const localParentTask: Task | null = parentTaskId ? useSelector(selectTaskById(parentTaskId)) : null;

  const [ editEventDialogStatus, setEditEventDialogStatus ] = React.useState(false);
  const [ confirmDeleteDialogStatus, setConfirmDeleteDialogStatus ] = React.useState(false);
  const [ confirmDeleteLoading, setConfirmDeleteLoading ] = React.useState(false);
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

  const openEditDialog = () => setEditEventDialogStatus(true);
  const closeEditDialog = () => setEditEventDialogStatus(false);

  const handleEditDialogSave = () => {
    setEditEventDialogStatus(false);
  }

  const handleLocalCompleteToggle = () => {
    const eventToUpdate: Event = { ...localEvent, completed: !localEvent.completed }; // do we need to include all this data?

    api.put(`/events/update/${eventToUpdate.id}`, eventToUpdate)
      .then((res) => {
        console.log(res);
        const updatedEvent: Event = res.data;
        
        dispatch(updateEvent(updatedEvent));
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const handleLocalConfirmDeleteButtonClick = () => {
    setConfirmDeleteLoading(true);

    api.delete(`/events/delete/${eventId}`)
      .then((res) => {
        console.log(res);

        if (res.data.affected) {
          dispatch(deleteEvent(localEvent.id));
          setConfirmDeleteLoading(false);
          setConfirmDeleteDialogStatus(false);
        } else {
          console.error('Something went wrong with deleting an event!');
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
        onClick={openEditDialog}
        onMouseEnter={() => setItemIsHovered(true)}
        onMouseLeave={() => setItemIsHovered(false)}
      >
        {/* dropdown button with dynamic icon */}
        <ListItemIcon
          sx={{ minWidth: isMobile ? 36 : 46, color: 'lightgrey' }}
        >
          <IconButton
            sx={{ p: isMobile ? 1 : '' }}
            disabled={localEvent.completed} // this is just to change the color
            disableRipple // this stops it from functioning like a button
          >
            <EventIcon />
          </IconButton>
        </ListItemIcon>

        {/* task information */}
        <TaskListEventItemContent
          eventId={localEvent.id}
        />

        {/* conditionally render buttons if user is hovering event item */}
        { (itemIsHovered && !isMobile) &&
          <React.Fragment>
            {/* complete / uncomplete button */}
            { !localParentTask?.completed &&
              <Tooltip
                title={ localEvent.completed ? 'Undo Event Completion' : 'Complete Event' }
              >
                <span>
                  <IconButton
                    sx={{ color: 'lightgrey', p: isMobile ? 0 : '' }}
                    onClick={(e) => { e.stopPropagation(); handleLocalCompleteToggle(); }}
                  >
                    { localEvent.completed ?
                      <ReplayIcon />
                    :
                      <Done color={localParentTask?.completed ? 'disabled' : 'primary'} />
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
              <Delete />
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
              {!localParentTask?.completed && (
                <MenuItem
                  onClick={(e) => {
                    handleMobileMenuClose(e);
                    handleLocalCompleteToggle();
                  }}
                >
                  <ListItemIcon>
                    {localEvent.completed ? (
                      <ReplayIcon />
                    ) : (
                      <Done color={localParentTask?.completed ? 'disabled' : 'primary'} />
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={localEvent.completed ? 'Undo Event Completion' : 'Complete Event'}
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
                  <Delete />
                </ListItemIcon>
                <ListItemText primary="Delete Event" />
              </MenuItem>
            </Menu>
          </React.Fragment>
        )}
      </ListItemButton>
      <Divider sx={{ ml: (isMobile ? inheritedPadding+1 : inheritedPadding), mr: isMobile ? '8px' : 'auto' }} />

      {/* dialog for editing */}
      { editEventDialogStatus &&
        <EventDialog
          parentTaskId={parentTaskId}
          onSave={handleEditDialogSave}
          onCancel={closeEditDialog}
          eventId={localEvent.id}
          addMode={false}
        />
      }

      {/* dialog to confirm task deletion */}
      <Dialog
        open={confirmDeleteDialogStatus}
        onClose={() => setConfirmDeleteDialogStatus(false)}
      >
        <DialogTitle>
          Delete "{localEvent.title}"?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deleting this event will be permanent!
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
