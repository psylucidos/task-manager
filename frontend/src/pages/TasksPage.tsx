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
import api from '../axios';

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

function TasksList() {
  const [exampleData, setExampleData] = React.useState<Task[]>([]);
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);

  React.useEffect(() => {
    const fetchTasks = async () => {
      api.get('/tasks/tree')
        .then((res) => {
          console.log(res);
          setExampleData(res.data);
        })
        .catch(console.log);
    };

    fetchTasks();
  }, []);

  const addNewTaskHandler = () => {
    setAddTaskDialogStatus(true)
  }

  const handleAddDialogSave = (newTaskData: Task) => {
    return new Promise<void>((resolve, reject) => {
      api.post('/tasks/create', newTaskData)
        .then((res) => {
          console.log(res);
          const savedNewTask = res.data;
          const tempTasks = [...exampleData, savedNewTask];
          setExampleData(tempTasks);
          setAddTaskDialogStatus(false);
          resolve();
        })
        .catch((err) => {
          console.log(err);
          reject();
        });
    });
  };

  const handleAddDialogClose = () => {
    setAddTaskDialogStatus(false);
  }

  const handleTaskDelete = (taskId: number) => {
    api.delete(`/tasks/delete/${taskId}`)
      .then((res) => {
        setExampleData(prev =>
          prev.filter((task) => task.id !== taskId)
        );
      })
      .catch(console.log);
  }

  const handleTaskComplete = (taskId: number) => {
    setExampleData(prev =>
      prev.map(task =>
        task.id === taskId ? { ...task, completed: true } : task
      )
    );
  };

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
      {exampleData.map((taskData) =>
        <TaskListItem
          parentIsCompleted={false}
          key={taskData.id}
          taskData={taskData}
          parentTaskId={null}
          onDelete={() => { handleTaskDelete(taskData.id); }}
          onComplete={() => { handleTaskComplete(taskData.id); }}
          padding={2}
        />
      )}

      <ListItemButton onClick={() => {addNewTaskHandler()}}>
        <ListItemIcon sx={{ minWidth: 30 }}>
          <AddIcon />
        </ListItemIcon>
        <ListItemText secondary="Add Task" />
      </ListItemButton>

      {/* dialog for adding task */}
      { addTaskDialogStatus ?
        <TaskDialog
          originalTaskData={emptyTaskData}
          parentTaskId={null}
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



