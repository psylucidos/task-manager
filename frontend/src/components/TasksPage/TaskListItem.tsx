import * as React from 'react';
import {
  Box,
  ListItemText,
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
  Typography,
  useTheme,
  useMediaQuery,
  Tooltip,
} from '@mui/material';
import {
  Delete,
  Done,
} from '@mui/icons-material';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import ReplayIcon from '@mui/icons-material/Replay';
import FlagIcon from '@mui/icons-material/Flag';
import NotesIcon from '@mui/icons-material/Notes';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ClearIcon from '@mui/icons-material/Clear';

import Task from '../../interfaces/Task.interface';
import TaskDialog from './TaskDialog';
import api from '../../axios';
import TaskList from './TaskList';

import { useDispatch, useSelector } from 'react-redux';
import { deleteTask, updateTask } from '../../store/tasksSlice';
import { createSelector } from '@reduxjs/toolkit';
import TaskListItemDate from './TaskListItemDate';
import { createNonNullExpression } from 'typescript';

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

interface TaskListItemProps {
  padding: number;
  parentTaskId: number | null;
  taskId: number;
}

export default function TaskListItem(props: TaskListItemProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const currentISODate: string = new Date().toISOString().split('T')[0];

  const taskId: number = props.taskId;
  const inheritedPadding: number = isMobile ? props.padding / 2 : props.padding;
  const parentTaskId: number | null = props.parentTaskId;

  const dispatch = useDispatch();

  // fetching task data from Redux state
  const localTask: Task = useSelector(selectTaskById(taskId));
  const localSubtasks: Task[] = useSelector(selectTasksByParentId(taskId));
  const localParentTask: Task | null = parentTaskId ? useSelector(selectTaskById(parentTaskId)) : null;

  const [showSubtasks, setShowSubtasks] = React.useState(false);
  const [editTaskDialogStatus, setEditTaskDialogStatus] = React.useState(false);
  const [confirmDeleteDialogStatus, setConfirmDeleteDialogStatus] = React.useState(false);
  const [confirmDeleteLoading, setConfirmDeleteLoading] = React.useState(false);

  const [ hoveredDoneForTodayButtonTaskId, setHoveredDoneForTodayButtonTaskId ] = React.useState<number | null>(null);

  const openEditDialog = () => setEditTaskDialogStatus(true);
  const closeEditDialog = () => setEditTaskDialogStatus(false);

  const handleEditDialogSave = (updatedTask: Task) => {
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

    api.delete(`/tasks/delete/${taskId}`)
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

  const computeTimeToMinutes = (time: number): string => {
    return {
      1: '5m',
      2: '15m',
      3: '30m',
      4: '1h',
      5: '2h+'
    }[time] || '?m';
  }

  const computeEnergyToString = (energy: number): string => {
    return {
      1: 'Effortless',
      2: 'Low',
      3: 'Some',
      4: 'Normal',
      5: 'High'
    }[energy] || '?m';
  }

  const computePriorityToString = (priority: number): string => {
    return {
      1: 'Optional',
      2: 'Low',
      3: 'Medium',
      4: 'High',
      5: 'Critical'
    }[priority] || '?m';
  }

  return (
    <Box>
      <ListItemButton
        sx={{ pl: inheritedPadding, pr: isMobile ? 1 : '' }}
        onClick={openEditDialog}
      >
        {/* dropdown button with dynamic icon */}
        <ListItemIcon
          sx={{ minWidth: isMobile ? 36 : 46, color: 'lightgrey' }}
        >
          <IconButton
            disabled={localTask.completed && localSubtasks.length === 0}
            sx={{ p: isMobile ? 1 : '' }}
            onClick={handleLocalDropdownClick}
          >
            { showSubtasks ? <KeyboardArrowDownIcon /> : <KeyboardArrowRightIcon/> }
          </IconButton>
        </ListItemIcon>

        {/* task information */}
        <ListItemText
          sx={{color: localTask.completed ? 'grey' : 'inherit'}}
          primary={localTask.title}
          secondary={
            <Typography
              fontSize={'small'}
              sx={{color: localTask.completed ? 'grey' : '#9e9e9e'}}
            >
              {
                localSubtasks.length > 0 ? // if there are subtasks display subtasks fraction
                  <React.Fragment>
                    <SubdirectoryArrowRightIcon
                      sx={{ height: '18px', width: '18px', marginBottom: '-4px' }}
                    />{`${localSubtasks.filter((task: Task) => task.completed).length}/${localSubtasks.length}`}
                  </React.Fragment>
                :
                  ''
              }

              { localTask.description &&
                <NotesIcon sx={{
                  height: '18px',
                  width: '20px',
                  marginBottom: '-4px',
                  marginLeft: localSubtasks.length > 0 ? '8px' : '',
                  mr: '4px'
                }}/>
              }

              {
                localTask.dueDate ? // if the task has a due date show the due date
                  <TaskListItemDate
                    spaceLeft={false}
                    ISOString={localTask.dueDate}
                    completed={localTask.completed}
                  />
                :
                  ''
              }

              {/* task info icons */}
              <FlagIcon sx={{
                height: '18px',
                width: '20px',
                color: localTask.priority,
                marginBottom: '-4px',
                marginLeft: localSubtasks.length > 0 || localTask.dueDate ? '8px' : ''
              }} />{computePriorityToString(localTask.priority)} 

              <ElectricBoltIcon sx={{
                height: '18px',
                width: '20px',
                color: localTask.energy,
                marginBottom: '-4px',
                marginLeft: '8px'
              }} />{computeEnergyToString(localTask.energy)} 

              <AccessAlarmIcon sx={{
                height: '18px',
                width: '20px',
                color: localTask.time,
                marginBottom: '-4px',
                marginLeft: '8px'
              }} />{computeTimeToMinutes(localTask.time)}

              {localTask.category &&
                <React.Fragment>
                <LocalOfferIcon sx={{
                    height: '18px',
                    width: '20px',
                    marginBottom: '-4px',
                    marginLeft: '8px'
                  }} />{localTask.category?.name}
                </React.Fragment>
              }
            </Typography>
          }
        />

        {/* # task action buttons # */}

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

        {/* complete / uncomplete button */}
        <Tooltip title={
          localTask.completed ?
            'Undo Task Completion'
          : (
            localSubtasks.filter((task: Task) => !task.completed).length > 0 ? 'Cannot Complete Task' : 'Complete Task'
          )}>
          <span>
            <IconButton
              sx={{ color: 'lightgrey', p: isMobile ? 0 : '' }}
              disabled={
                localSubtasks.filter((task: Task) => !task.completed).length > 0
                || (localParentTask ? localParentTask.completed : false)
              }
              onClick={(e) => { e.stopPropagation(); handleLocalCompleteToggle(); }}
            >
              { localTask.completed ?
                <ReplayIcon />
              :
                <Done
                  color={ localSubtasks.filter((task: Task) => !task.completed).length > 0 ? 'disabled' : 'primary' }
                />
              }
              
            </IconButton>
          </span>
        </Tooltip>
        
        {/* delete button */}
        <IconButton
          sx={{ color: 'lightgrey' }}
          onClick={(e) => { e.stopPropagation(); setConfirmDeleteDialogStatus(true); }}
        >
          <Delete />
        </IconButton>
      </ListItemButton>

      {/* subtasks list */}
      <Collapse in={showSubtasks} timeout="auto" unmountOnExit>
        <TaskList
          categoryId={localTask.categoryId}
          parentTaskId={localTask.id}
          padding={inheritedPadding}
        />
      </Collapse>

      {/* dialog for editing */}
      { editTaskDialogStatus ?
        <TaskDialog
          originalTaskData={localTask}
          parentTaskId={parentTaskId}
          categoryId={localTask.categoryId}
          onSave={handleEditDialogSave}
          onCancel={closeEditDialog}
          addMode={false}
        /> : '' }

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
