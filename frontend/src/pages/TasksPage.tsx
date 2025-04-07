import * as React from 'react';
import {
  Card,
  Box,
  ListSubheader,
  List,
  ListItemText,
  Collapse,
  IconButton,
  ListItemButton,
  ListItemIcon,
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

import Task from '../components/TasksPage/Task.interface';
import TaskDialog from '../components/TasksPage/TaskDialog';

interface TaskListItemProps {
  taskData: Task;
  padding: number;
  addNewTaskHandler: Function; // TODO: make this the same as the func below
  onDelete: () => void;
  onComplete: () => void;
}

const TaskListItem = (props: TaskListItemProps) => {
  const retrievedTaskData = props.taskData;
  const padding = props.padding;
  const onDelete = props.onDelete;
  const onComplete = props.onComplete;

  const [ showSubtasks, setShowSubtasks ] = React.useState(false);
  const [ taskData, setTaskData ] = React.useState(retrievedTaskData);
  const [ dialogStatus, setDialogStatus ] = React.useState(false);

  const handleDialogOpen = () => setDialogStatus(true);
  const handleDialogClose = () => {
    setDialogStatus(false);
  }

  const handleDialogSave = (newTaskData: Task) => {
    setTaskData(newTaskData); // save changes
    setDialogStatus(false);
  }

  const handleSubtaskDisplayClick = (event: any) => {
    event.stopPropagation(); // prevent dialog from opening when button clicked
    setShowSubtasks(!showSubtasks);
  }

  function formatSubtasksCompleted(subtasks: Task[]) {
    return `${subtasks.filter((task: Task) => task.completed).length}/${subtasks.length}`;
  }

  const onChildDelete = (index: number) => {
    setTaskData({
      ...taskData,
      subtasks: taskData.subtasks.filter((subtask: Task, i: number) => index !== i)
    });
  }

  const onChildComplete = (index: number) => {
    setTaskData({
      ...taskData,
      subtasks: taskData.subtasks.map((subtask: Task, i: number) => {
        if (i === index) {
          subtask.completed = true;
        }
        return subtask;
      })
    });
  }

  return (
    <Box>
      <ListItemButton disabled={taskData.completed} sx={{ pl: padding }} onClick={handleDialogOpen}>
        <ListItemText primary={taskData.title} secondary={
          <React.Fragment>
            {taskData.subtasks.length > 0 ?
              <React.Fragment>
                <SubdirectoryArrowRightIcon sx={{ height: '18px', width: '18px', marginBottom: '-4px' }} />{formatSubtasksCompleted(taskData.subtasks)}
              </React.Fragment>
            :
              ''
            }
            {taskData.dueDate ?
              <React.Fragment>
                <CalendarTodayIcon sx={{
                  height: '16px',
                  width: '20px',
                  marginBottom: '-3px',
                  marginLeft: taskData.subtasks.length > 0 ? '8px' : '0px'
                }} />{taskData.dueDate} 
              </React.Fragment>
            :
              ''
            }
            <FlagIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: taskData.subtasks.length > 0 || taskData.dueDate ? '8px' : ''
            }} />{taskData.priority} 
            <ElectricBoltIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: '8px'
            }} />{taskData.energy} 
            <AccessAlarmIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: '8px'
            }} />{taskData.time}m
          </React.Fragment>
        }/>

        <IconButton onClick={handleSubtaskDisplayClick}>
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
          disabled={ taskData.subtasks.filter((task: Task) => !task.completed).length > 0 }
          onClick={(e) => { e.stopPropagation(); onComplete(); }}
        >
          <Done color={ taskData.subtasks.filter((task: Task) => !task.completed).length > 0 ? 'disabled' : 'primary' } />
        </IconButton>
        <IconButton onClick={(e) => { e.stopPropagation(); onDelete(); }}>
          <Delete />
        </IconButton>
      </ListItemButton>
      <Collapse in={showSubtasks} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {taskData.subtasks.map((task, i) =>
            <TaskListItem
              addNewTaskHandler={props.addNewTaskHandler}
              key={i}
              taskData={task}
              padding={padding + 4}
              onDelete={() => { onChildDelete(i) }}
              onComplete={() => { onChildComplete(i) }}
            />)}
          <ListItemButton
            onClick={() => {props.addNewTaskHandler(taskData.id)}}
            sx={{ paddingLeft: padding + 4 }}
          >
            <ListItemIcon sx={{ minWidth: 30 }}>
              <AddIcon />
            </ListItemIcon>
            <ListItemText secondary="Add Subtask" />
          </ListItemButton>
        </List>
      </Collapse>

      <TaskDialog
        originalTaskData={taskData}
        parentTaskId={taskData.id}
        open={dialogStatus}
        onSave={handleDialogSave}
        onCancel={handleDialogClose}
        addMode={false}
      />
    </Box>
  )
}

// perhaps we could store the path to each task in the tree for optimisation and remove this func
function addSubtaskToLocalParentTask(newTask: Task, existingTasks: Task[]): Task[] | false {
  for (let i = 0; i < existingTasks.length; i += 1) {
    if (existingTasks[i].id === newTask.parentTaskId) {
      existingTasks[i].subtasks.push(newTask);
      return existingTasks;
    }
  }

  for (let i = 0; i < existingTasks.length; i += 1) {
    if (existingTasks[i].subtasks.length > 0) {
      let updatedExistingTasksList = addSubtaskToLocalParentTask(newTask, existingTasks[i].subtasks);

      if (typeof updatedExistingTasksList === 'object') { // check to see if array returned (array is object type)
        existingTasks[i].subtasks = updatedExistingTasksList;
        return existingTasks;
      }
    }
  }

  return false;
}

function TasksList() {
  const [exampleData, setExampleData] = React.useState<Task[]>([
    {
      "id": 18,
      "title": "parent 1",
      "energy": 5,
      "time": 60,
      "priority": 3,
      "parentTaskId": null,
      "touchDate": null,
      "dueDate": '23/04/2025',
      "completed": false,
      "category": "uncategorized",
      "points": 15,
      "subtasks": []
    },
    {
      "id": 19,
      "title": "parent 2",
      "energy": 5,
      "time": 60,
      "priority": 3,
      "parentTaskId": null,
      "touchDate": null,
      "dueDate": null,
      "completed": false,
      "category": "uncategorized",
      "points": 15,
      "subtasks": [
        {
          "id": 20,
          "title": "child of 2",
          "energy": 5,
          "time": 60,
          "priority": 3,
          "parentTaskId": 19,
          "touchDate": null,
          "dueDate": null,
          "completed": false,
          "category": "uncategorized",
          "points": 21,
          "subtasks": [
            {
              "id": 23,
              "title": "child of 2 child",
              "energy": 5,
              "time": 60,
              "priority": 3,
              "parentTaskId": 19,
              "touchDate": null,
              "dueDate": null,
              "completed": false,
              "category": "uncategorized",
              "points": 21,
              "subtasks": []
            }
          ]
        }
      ]
    }
  ]);

  const [ editTaskDialogStatus, setEditTaskDialogStatus ] = React.useState(false);
  const [ newTaskParentId, setNewTaskParentId ] = React.useState<number | undefined>(undefined);

  const addNewTaskHandler = (parentTaskId?: number) => {
    setNewTaskParentId(parentTaskId);
    setEditTaskDialogStatus(true);
  }

  const onSaveFn = (newTask: Task) => {
    if (typeof newTask.parentTaskId === 'number') {
      const updatedLocalTasksList = addSubtaskToLocalParentTask(newTask, exampleData);
      if (updatedLocalTasksList !== false) {
        setExampleData(updatedLocalTasksList);
      } else {
        console.log('unable to append child to subtasks');
      }
    } else {
      setExampleData([
        ...exampleData,
        newTask
      ])
    }
    setEditTaskDialogStatus(false);
  }
  const onCancelFn = (x: any) => {
    setEditTaskDialogStatus(false);
  }

  const handleTaskDelete = (index: number) => {
    setExampleData(exampleData.filter((task: any, i: number) => index !== i));
  }

  const handleTaskComplete = (index: number) => {
    const updatedExampleData = exampleData;
    updatedExampleData[index].completed = true;
    setExampleData(updatedExampleData);
  }

  const emptyTaskData: Task = {
    "id": 0,
    "title": "",
    "energy": 4,
    "time": 30,
    "priority": 4,
    "parentTaskId": null,
    "touchDate": null,
    "dueDate": null,
    "completed": false,
    "category": "uncategorized",
    "points": 0,
    "subtasks": []
  }

  return (
    <List
      sx={{ width: '100%', bgcolor: 'background.paper' }}
      component="nav"
      aria-labelledby="nested-list-subheader"
      subheader={
        <ListSubheader component="div" id="nested-list-subheader">
          Tasks
        </ListSubheader>
      }
    >
      {exampleData.map((taskData, i) =>
        <TaskListItem
          key={i}
          taskData={taskData}
          addNewTaskHandler={addNewTaskHandler}
          onDelete={() => { handleTaskDelete(i); }}
          onComplete={() => { handleTaskComplete(i); }}
          padding={2}
        />
      )}

      <ListItemButton onClick={() => {addNewTaskHandler()}}>
        <ListItemIcon sx={{ minWidth: 30 }}>
          <AddIcon />
        </ListItemIcon>
        <ListItemText secondary="Add Task" />
      </ListItemButton>

      {/* Global dialog for creating new tasks/subtasks */}
      <TaskDialog
        originalTaskData={emptyTaskData}
        open={editTaskDialogStatus}
        onSave={onSaveFn}
        onCancel={onCancelFn}
        addMode={true}
        parentTaskId={newTaskParentId}
      />
    </List>
  );
}

export default function TasksPage() {
  return (
    <Box>
      <Box
        display="flex"
        justifyContent="center"
        minHeight="calc(100vh - 64px)"
      >
        <Card sx={{ width: '100%', m: 4 }} variant="outlined">
          <TasksList />
        </Card>
      </Box>
    </Box>
  );
}



