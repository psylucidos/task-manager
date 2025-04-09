import * as React from 'react';
import {
  Box,
  List,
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
} from '@mui/material';
import {
  Delete,
  Done,
} from '@mui/icons-material';
import AddIcon from '@mui/icons-material/Add';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ReplayIcon from '@mui/icons-material/Replay';
import FlagIcon from '@mui/icons-material/Flag';

import Task from './Task.interface';
import TaskDialog from './TaskDialog';
import api from '../../axios';

const emptyTaskData: Task = {
  "id": 0,
  "title": "",
  "energy": 4,
  "time": 2,
  "priority": 4,
  "parentTaskId": null,
  "touchDate": null,
  "dueDate": null,
  "completed": false,
  "category": "uncategorized",
  "points": 0,
  "subtasks": []
}

interface TaskListItemProps {
  taskData: Task;
  padding: number;
  parentTaskId: number | null;
  parentIsCompleted: boolean;
  onDelete: () => Promise<void>;
  onComplete: (completeStatus: boolean) => void;
}

export default function TaskListItem(props: TaskListItemProps) {
  const intialTaskData: Task = props.taskData;
  const inheritedPadding: number = props.padding;
  const parentTaskId: number | null = props.parentTaskId;
  const parentIsCompleted: boolean = props.parentIsCompleted;
  const parentOnDeleteCallback = props.onDelete;
  const parentOnCompleteCallback = props.onComplete;

  const [ showSubtasks, setShowSubtasks ] = React.useState(false);
  const [ showCompletedSubtasks, setShowCompletedSubtasks ] = React.useState(false);
  const [ editTaskDialogStatus, setEditTaskDialogStatus ] = React.useState(false);
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);
  const [ confirmDeleteDialogStatus, setConfirmDeleteDialogStatus ] = React.useState(false);
  const [ confirmDeleteLoading, setConfirmDeleteLoading ] = React.useState(false);
  const [ componentLocalTaskData, setComponentLocalTaskData ] = React.useState(intialTaskData);

  const handleEditDialogOpen = () => setEditTaskDialogStatus(true);
  const handleEditDialogClose = () => setEditTaskDialogStatus(false);

  const handleAddDialogOpen = () => setAddTaskDialogStatus(true);
  const handleAddDialogClose = () => {
    setAddTaskDialogStatus(false);
  }

  const handleEditDialogSave = (editedTaskData: Task) => {
    return new Promise<void>((resolve, reject) => {
      api.put(`/tasks/update/${editedTaskData.id}`, editedTaskData)
      .then((res) => {
        console.log(res);

        setComponentLocalTaskData(editedTaskData); // save changes to local component
        setEditTaskDialogStatus(false);
        resolve();
      })
      .catch((err) => {
        console.log(err);
        reject();
      });
    })
  }

  const handleAddDialogSave = (newTaskData: Task) => {
    return new Promise<void>((resolve, reject) => {
      api.post('/tasks/create', newTaskData)
        .then((res) => {
          console.log(res);

          const savedNewTask = res.data;
          const tempSubtasks = componentLocalTaskData.subtasks;
          tempSubtasks.push(savedNewTask);
          setComponentLocalTaskData({
            ...componentLocalTaskData,
            subtasks: tempSubtasks
          })
          setAddTaskDialogStatus(false);
          resolve();
        })
        .catch((err) => {
          console.log(err);
          reject();
        });
    });
  }

  const handleSubtaskDropdownClick = (event: any) => {
    event.stopPropagation(); // prevent dialog from opening when button clicked
    setShowSubtasks(!showSubtasks);
  }

  const handleCompleteOrUncompleteTask = () => {
    if (componentLocalTaskData.completed) {
      api.put(`/tasks/uncomplete/${componentLocalTaskData.id}`)
        .then((res) => {
          console.log(res);
  
          setComponentLocalTaskData({
            ...componentLocalTaskData,
            completed: false
          });
  
          parentOnCompleteCallback(false);
        })
        .catch(console.log);
    } else {
      api.put(`/tasks/complete/${componentLocalTaskData.id}`)
        .then((res) => {
          console.log(res);
  
          setComponentLocalTaskData({
            ...componentLocalTaskData,
            completed: true
          });
  
          parentOnCompleteCallback(true);
        })
        .catch(console.log);
    }
  }

  const onSubtaskDelete = (taskId: number) => {
    return new Promise<void>((resolve, reject) => {
      api.delete(`/tasks/delete/${taskId}`)
      .then((res) => {
        console.log(res);

        setComponentLocalTaskData({
          ...componentLocalTaskData,
          subtasks: componentLocalTaskData.subtasks.filter((subtask: Task) => subtask.id !== taskId)
        });

        resolve();
      })
      .catch((err) => {
        console.log(err);
        reject();
      });
    })
  }

  const onSubtaskCompleteOrUncomplete = (taskId: number, completeStatus: boolean) => {
    setComponentLocalTaskData({
      ...componentLocalTaskData,
      subtasks: componentLocalTaskData.subtasks.map((subtask: Task) => {
        if (subtask.id === taskId) {
          subtask.completed = completeStatus;
        }
        return subtask;
      })
    });
  }

  const handleConfirmDeleteButtonClick = async () => {
    setConfirmDeleteLoading(true);
    await parentOnDeleteCallback();
    setConfirmDeleteDialogStatus(false);
    setConfirmDeleteLoading(false);
  }

  const computeTimeToMinutes = (time: number) => {
    switch (time) {
      case 1:
        return '5m';
      case 2:
        return '15m';
      case 3:
        return '30m';
      case 4:
        return '1h';
      case 5:
        return '2h+';
    }
  }

  return (
    <Box>
      <ListItemButton
        sx={{ pl: inheritedPadding }}
        onClick={handleEditDialogOpen}
      >
        <ListItemIcon
          sx={{ minWidth: 46, color: 'lightgrey' }}
        >
          <IconButton
            disabled={componentLocalTaskData.completed && componentLocalTaskData.subtasks.length === 0}
            onClick={handleSubtaskDropdownClick}
          >
            {showSubtasks ?
              <React.Fragment>
                <KeyboardArrowDownIcon />
              </React.Fragment>
            : 
              <KeyboardArrowRightIcon/>
            }
          </IconButton>
        </ListItemIcon>
        <ListItemText
          sx={{color: componentLocalTaskData.completed ? 'grey' : 'inherit'}}
          primary={componentLocalTaskData.title}
          secondary={
            <Typography
              fontSize={'small'}
              sx={{color: componentLocalTaskData.completed ? 'grey' : 'lightgrey'}}
            >
              {componentLocalTaskData.subtasks.length > 0 ?
                <React.Fragment>
                  <SubdirectoryArrowRightIcon
                    sx={{ height: '18px', width: '18px', marginBottom: '-4px' }}
                  />{`${componentLocalTaskData.subtasks.filter((task: Task) => task.completed).length}/${componentLocalTaskData.subtasks.length}`}
                </React.Fragment>
              :
                ''
              }
              {componentLocalTaskData.dueDate ?
                <React.Fragment>
                  <CalendarTodayIcon sx={{
                    height: '16px',
                    width: '20px',
                    marginBottom: '-3px',
                    marginLeft: componentLocalTaskData.subtasks.length > 0 ? '8px' : '0px'
                  }} />{componentLocalTaskData.dueDate} 
                </React.Fragment>
              :
                ''
              }
              <FlagIcon sx={{
                height: '18px',
                width: '20px',
                marginBottom: '-4px',
                marginLeft: componentLocalTaskData.subtasks.length > 0 || componentLocalTaskData.dueDate ? '8px' : ''
              }} />{componentLocalTaskData.priority} 
              <ElectricBoltIcon sx={{
                height: '18px',
                width: '20px',
                marginBottom: '-4px',
                marginLeft: '8px'
              }} />{componentLocalTaskData.energy} 
              <AccessAlarmIcon sx={{
                height: '18px',
                width: '20px',
                marginBottom: '-4px',
                marginLeft: '8px'
              }} />{computeTimeToMinutes(componentLocalTaskData.time)}
            </Typography>
          }
        />

        <IconButton
          sx={{ color: 'lightgrey' }}
          disabled={ componentLocalTaskData.subtasks.filter((task: Task) => !task.completed).length > 0 || parentIsCompleted}
          onClick={(e) => { e.stopPropagation(); handleCompleteOrUncompleteTask(); }}
        >
          { componentLocalTaskData.completed ?
            <ReplayIcon />
          :
            <Done
              color={ componentLocalTaskData.subtasks.filter((task: Task) => !task.completed).length > 0 ? 'disabled' : 'primary' }
            />
          }
          
        </IconButton>
        <IconButton
          sx={{ color: 'lightgrey' }}
          onClick={(e) => { e.stopPropagation(); setConfirmDeleteDialogStatus(true); }}
        >
          <Delete />
        </IconButton>
      </ListItemButton>
      <Collapse in={showSubtasks} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {componentLocalTaskData.subtasks.filter((task: Task) => {
            return task.completed === false || componentLocalTaskData.completed;
          }).map((task) =>
            <TaskListItem
              key={task.id}
              taskData={task}
              parentIsCompleted={componentLocalTaskData.completed}
              padding={inheritedPadding + 4}
              parentTaskId={componentLocalTaskData.id}
              onDelete={() => onSubtaskDelete(task.id) }
              onComplete={(completeStatus: boolean) => { onSubtaskCompleteOrUncomplete(task.id, completeStatus); }}
            />)}
          {!componentLocalTaskData.completed ?
          <ListItemButton
            onClick={() => { handleAddDialogOpen() }}
            sx={{ paddingLeft: inheritedPadding + 5 }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <AddIcon />
            </ListItemIcon>
            <ListItemText secondary="Add Subtask" />
          </ListItemButton>
          : '' }

          { componentLocalTaskData.subtasks.filter((task: Task) => {
              return task.completed === true;
            }).length > 0 && componentLocalTaskData.completed === false ?
            <React.Fragment>
              <ListItemButton
                onClick={() => { setShowCompletedSubtasks(!showCompletedSubtasks); }}
                sx={{ paddingLeft: inheritedPadding + 5 }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {showCompletedSubtasks ?
                    <React.Fragment>
                      <KeyboardArrowDownIcon />
                    </React.Fragment>
                  : 
                    <KeyboardArrowRightIcon/>
                  }
                </ListItemIcon>
                <ListItemText secondary="Show Completed Subtasks" />
              </ListItemButton>
              {/* collapse for completed subtasks */}
              <Collapse in={showCompletedSubtasks} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {componentLocalTaskData.subtasks.filter((task: Task) => {
                    return task.completed === true;
                  }).map((task) =>
                    <TaskListItem
                      key={task.id}
                      taskData={task}
                      parentIsCompleted={componentLocalTaskData.completed}
                      padding={inheritedPadding + 4}
                      parentTaskId={componentLocalTaskData.id}
                      onDelete={() => onSubtaskDelete(task.id) }
                      onComplete={(completeStatus: boolean) => { onSubtaskCompleteOrUncomplete(task.id, completeStatus); }}
                    />)}
                </List>
              </Collapse>
            </React.Fragment>
          : '' }
        </List>
      </Collapse>

      {/* dialog for editing */}
      { editTaskDialogStatus ?
        <TaskDialog
          originalTaskData={componentLocalTaskData}
          parentTaskId={parentTaskId}
          open={editTaskDialogStatus}
          onSave={handleEditDialogSave}
          onCancel={handleEditDialogClose}
          addMode={false}
        /> : '' }
      

      {/* dialog for adding subtask */}
      { addTaskDialogStatus ?
        <TaskDialog
          originalTaskData={emptyTaskData}
          open={addTaskDialogStatus}
          onSave={handleAddDialogSave}
          onCancel={handleAddDialogClose}
          parentTaskId={componentLocalTaskData.id}
          addMode={true}
        /> : '' }

      {/* dialog to confirm task deletion */}
      <Dialog
        open={confirmDeleteDialogStatus}
        onClose={() => setConfirmDeleteDialogStatus(false)}
      >
        <DialogTitle>
          Delete "{componentLocalTaskData.title}"?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deleting this task will delete all {componentLocalTaskData.subtasks.length} subtasks(s).
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteDialogStatus(false)}>Cancel</Button>
          <Button loading={confirmDeleteLoading} onClick={() => { handleConfirmDeleteButtonClick(); }} autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}