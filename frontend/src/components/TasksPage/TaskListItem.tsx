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
} from '@mui/material';
import {
  Delete,
  Done,
  Edit,
  ExpandLess,
  ExpandMore
} from '@mui/icons-material';
import AddIcon from '@mui/icons-material/Add';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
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
  onDelete: () => void;
  onComplete: () => void;
}

export default function TaskListItem(props: TaskListItemProps) {
  const intialTaskData: Task = props.taskData;
  const inheritedPadding: number = props.padding;
  const parentTaskId: number | null = props.parentTaskId;
  const parentOnDeleteCallback = props.onDelete;
  const parentOnCompleteCallback = props.onComplete;

  const [ showSubtasks, setShowSubtasks ] = React.useState(false);
  const [ editTaskDialogStatus, setEditTaskDialogStatus ] = React.useState(false);
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);
  const [ confirmDeleteDialogStatus, setConfirmDeleteDialogStatus ] = React.useState(false);
  const [ componentLocalTaskData, setComponentLocalTaskData ] = React.useState(intialTaskData);

  const handleEditDialogOpen = () => setEditTaskDialogStatus(true);
  const handleEditDialogClose = () => setEditTaskDialogStatus(false);

  const handleEditDialogSave = (editedTaskData: Task) => {
    api.put(`/tasks/update/${editedTaskData.id}`, editedTaskData)
      .then((res) => {
        console.log(res);

        setComponentLocalTaskData(editedTaskData); // save changes to local component
        setEditTaskDialogStatus(false);
      })
      .catch(console.log);
  }

  const handleAddDialogOpen = () => setAddTaskDialogStatus(true);
  const handleAddDialogClose = () => {
    setAddTaskDialogStatus(false);
  }

  const handleAddDialogSave = (newTaskData: Task) => {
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
      })
      .catch(console.log);
  }

  const handleSubtaskDropdownClick = (event: any) => {
    event.stopPropagation(); // prevent dialog from opening when button clicked
    setShowSubtasks(!showSubtasks);
  }

  const handleCompleteTask = () => {
    api.put(`/tasks/complete/${componentLocalTaskData.id}`)
      .then((res) => {
        console.log(res);

        setComponentLocalTaskData({
          ...componentLocalTaskData,
          completed: true
        });

        parentOnCompleteCallback();
      })
      .catch(console.log);
  }

  const onSubtaskDelete = (index: number) => {
    const taskId = componentLocalTaskData.subtasks[index].id;
    // TODO: implement checks here
    api.delete(`/tasks/delete/${taskId}`)
      .then((res) => {
        console.log(res);

        setComponentLocalTaskData({
          ...componentLocalTaskData,
          subtasks: componentLocalTaskData.subtasks.filter((subtask: Task, i: number) => index !== i)
        });

        parentOnCompleteCallback();
      })
      .catch(console.log);
  }

  const onSubtaskComplete = (index: number) => {
    setComponentLocalTaskData({
      ...componentLocalTaskData,
      subtasks: componentLocalTaskData.subtasks.map((subtask: Task, i: number) => {
        if (i === index) {
          subtask.completed = true;
        }
        return subtask;
      })
    });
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
        disabled={componentLocalTaskData.completed}
        sx={{ pl: inheritedPadding }}
        onClick={handleEditDialogOpen}
      >
        <ListItemText
          primary={componentLocalTaskData.title}
          secondary={
            <React.Fragment>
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
            </React.Fragment>
          }
        />

        <IconButton onClick={handleSubtaskDropdownClick}>
          {showSubtasks ?
            <React.Fragment>
              <ExpandLess />
            </React.Fragment>
          : 
            <ExpandMore/>
          }
        </IconButton>

        <IconButton>
          <Edit />
        </IconButton>
        <IconButton
          disabled={ componentLocalTaskData.subtasks.filter((task: Task) => !task.completed).length > 0 }
          onClick={(e) => { e.stopPropagation(); handleCompleteTask(); }}
        >
          <Done
            color={ componentLocalTaskData.subtasks.filter((task: Task) => !task.completed).length > 0 ? 'disabled' : 'primary' }
          />
        </IconButton>
        <IconButton onClick={(e) => { e.stopPropagation(); setConfirmDeleteDialogStatus(true); }}>
          <Delete />
        </IconButton>
      </ListItemButton>
      <Collapse in={showSubtasks} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {componentLocalTaskData.subtasks.map((task, i) =>
            <TaskListItem
              key={i}
              taskData={task}
              padding={inheritedPadding + 4}
              parentTaskId={componentLocalTaskData.id}
              onDelete={() => { onSubtaskDelete(i); }}
              onComplete={() => { onSubtaskComplete(i); }}
            />)}
          {!componentLocalTaskData.completed ?
          <ListItemButton
            onClick={() => { handleAddDialogOpen() }}
            sx={{ paddingLeft: inheritedPadding + 4 }}
          >
            <ListItemIcon sx={{ minWidth: 30 }}>
              <AddIcon />
            </ListItemIcon>
            <ListItemText secondary="Add Subtask" />
          </ListItemButton>
          : ''}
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
          <Button onClick={() => parentOnDeleteCallback()} autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}