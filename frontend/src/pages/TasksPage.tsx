import * as React from 'react';
import {
  Card, 
  ListItem,
  AppBar,
  Box,
  Toolbar,
  Typography,
  Button,
  ListSubheader,
  List,
  ListItemText,
  Collapse,
  Divider,
  IconButton,
  ListItemButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  TextField,
  DialogActions
} from '@mui/material';
import {
  ExpandLess,
  ExpandMore
} from '@mui/icons-material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

interface Task {
  id: number,
  title: string,
  energy: number,
  time: number,
  priority: number,
  category: string,
  completed: boolean,
  touchDate: string | null,
  dueDate: string | null,
  parentTaskId: number | null,
  subtasks: Task[],
  points?: number
}

function ButtonAppBar() {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Task Manager
          </Typography>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ mr: 2 }}
          >
            <AccountCircleIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
    </Box>
  );
}

interface TaskListItemProps {
  taskData: Task,
  padding: number
}

const TaskListItem = (props: TaskListItemProps) => {
  const [ subtaskDisplay, setSubtaskDisplay ] = React.useState(false);
  const taskData = props.taskData;
  const padding = props.padding;

  const [ dyanmicTaskData, setDynamicTaskData ] = React.useState(taskData);
  const [ dialogStatus, setDialogStatus ] = React.useState(false);

  const handleSubtaskDisplayClick = (event: any) => {
    event.stopPropagation(); // prevent dialog from opening when button clicked
    setSubtaskDisplay(!subtaskDisplay);
  }

  const handleDialogOpen = () => {
    setDialogStatus(true);
  };

  const handleDialogClose = () => {
    setDialogStatus(false);
  };

  const handleTitleChange = (event: any) => {
    console.log('change', event.target.value);
    setDynamicTaskData({
      ...dyanmicTaskData,
      title: event.target.value
    });
  }

  return (
    <Box>
      <ListItemButton sx={{ pl: padding }} onClick={handleDialogOpen}>
        <ListItemText primary={taskData.title} secondary={`Energy: ${taskData.energy} Time: ${taskData.time}m Priority: ${taskData.priority}`}/>
        <ListItemText secondary={taskData.dueDate} />

        {taskData.subtasks.length > 0 ?
          <IconButton>
            {subtaskDisplay ?
              <ExpandLess onClick={handleSubtaskDisplayClick} />
            : 
              <ExpandMore onClick={handleSubtaskDisplayClick} />
            }
          </IconButton>
        : 
          ''
        }
        
      </ListItemButton>
      <Collapse in={subtaskDisplay} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {taskData.subtasks.map((task, i) => <TaskListItem key={i} taskData={task} padding={padding + 4} />)}
        </List>
      </Collapse>

      <Dialog
        open={dialogStatus}
        onClose={handleDialogClose}
        slotProps={{
          paper: {
            component: 'form',
            onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              const formJson = Object.fromEntries((formData as any).entries());
              const email = formJson.email;
              console.log(email);
              handleDialogClose();
            },
          },
        }}
      >
        <DialogTitle>Subscribe</DialogTitle>
        <DialogContent>
          <TextField
            value={dyanmicTaskData.title}
            onChange={handleTitleChange}
            required
            margin="dense"
            id="name"
            label="Title"
            fullWidth
            variant="standard"
          />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={handleDialogClose}>Cancel</Button>
          <Button variant="contained" type="submit">Save</Button>
        </DialogActions>
      </Dialog>

      {taskData.subtasks.length > 0 ?
        <Divider />
      :
        ''
      }
    </Box>
  )
}

function NestedList() {
  const [open, setOpen] = React.useState(true);

  const handleClick = () => {
    setOpen(!open);
  };

  const exampleData: Task[] = [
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
  ]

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
      {
        exampleData.map((taskData, i) =>
          <TaskListItem
            key={i}
            taskData={taskData}
            padding={2}
          />
        )
      }
    </List>
  );
}

export default function TasksPage() {
  return (
    <Box
    >
      <ButtonAppBar />
      <Box
        display="flex"
        justifyContent="center"
        minHeight="calc(100vh - 64px)"
      >
        <Card sx={{ width: '100%', m: 4 }} variant="outlined">
          <NestedList />
        </Card>
      </Box>
    </Box>
  );
}



