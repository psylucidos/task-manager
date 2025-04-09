import * as React from 'react';
import {
  Card,
  Box,
  ListSubheader,
  List,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  Collapse,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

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
  const [ exampleData, setExampleData ] = React.useState<Task[]>([]);
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);
  const [ showCompletedSubtasks, setShowCompletedSubtasks ] = React.useState(false);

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
    return new Promise<void>((resolve, reject) => {
      api.delete(`/tasks/delete/${taskId}`)
        .then((res) => {
          setExampleData(prev =>
            prev.filter((task) => task.id !== taskId)
          );

          resolve();
        })
        .catch((err) => {
          console.log(err);
          reject();
        });
    });
  }

  const handleCompleteOrUncompleteTask = (taskId: number, completeStatus: boolean) => {
    setExampleData(prev =>
      prev.map(task =>
        task.id === taskId ? { ...task, completed: completeStatus } : task
      )
    );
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
      {exampleData.map((taskData) =>
        <TaskListItem
          parentIsCompleted={false}
          key={taskData.id}
          taskData={taskData}
          parentTaskId={null}
          onDelete={() => handleTaskDelete(taskData.id) }
          onComplete={(completeStatus: boolean) => { handleCompleteOrUncompleteTask(taskData.id, completeStatus); }}
          padding={2}
        />
      )}

      <ListItemButton sx={{ paddingLeft: 3 }} onClick={() => {addNewTaskHandler()}}>
        <ListItemIcon sx={{ minWidth: 40 }}>
          <AddIcon />
        </ListItemIcon>
        <ListItemText secondary="Add Task" />
      </ListItemButton>

      { exampleData.filter((task: Task) => {
          return task.completed === true;
        }).length > 0 ?
        <React.Fragment>
          <ListItemButton
            onClick={() => { setShowCompletedSubtasks(!showCompletedSubtasks); }}
            sx={{ paddingLeft: 3 }}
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
              {exampleData.filter((task: Task) => {
                return task.completed === true;
              }).map((task) =>
                <TaskListItem
                  key={task.id}
                  taskData={task}
                  parentIsCompleted={false}
                  padding={4}
                  parentTaskId={null}
                  onDelete={() => handleTaskDelete(task.id) }
                  onComplete={(completeStatus: boolean) => { handleCompleteOrUncompleteTask(task.id, completeStatus); }}
                />)}
            </List>
          </Collapse>
        </React.Fragment>
      : '' }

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



