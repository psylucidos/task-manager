import * as React from 'react';
import {
  Card,
  Box,
  ListSubheader,
  List,
  ListItemText,
  ListItemButton,
  ListItemIcon,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

import Task from '../components/TasksPage/Task.interface';
import TaskListItem from '../components/TasksPage/TaskListItem';
import TaskDialog from '../components/TasksPage/TaskDialog';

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
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);

  const addNewTaskHandler = () => {
    setAddTaskDialogStatus(true)
  }

  const handleAddDialogSave = (newTaskData: Task) => {
    const tasks = exampleData;
    tasks.push(newTaskData);
    setExampleData(tasks)
    setAddTaskDialogStatus(false);
  }

  const handleAddDialogClose = () => {
    setAddTaskDialogStatus(false);
  }

  const handleTaskDelete = (index: number) => {
    setExampleData(exampleData.filter((task: any, i: number) => index !== i));
  }

  const handleTaskComplete = (index: number) => {
    const updatedExampleData = exampleData;
    updatedExampleData[index].completed = true;
    setExampleData(updatedExampleData);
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

      {/* dialog for adding subtask */}
      { addTaskDialogStatus ?
        <TaskDialog
          originalTaskData={emptyTaskData}
          open={addTaskDialogStatus}
          onSave={handleAddDialogSave}
          onCancel={handleAddDialogClose}
          addMode={true}
        /> : '' }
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



