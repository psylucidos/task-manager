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
  DialogActions,
  Slider,
  Grid,
  ListItemIcon,
  Container
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import 'dayjs/locale/en-gb';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Delete,
  Done,
  Edit,
  ExpandLess,
  ExpandMore
} from '@mui/icons-material';

import AddIcon from '@mui/icons-material/Add';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';

import FlagIcon from '@mui/icons-material/Flag';
import dayjs, { Dayjs } from 'dayjs';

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
  const retrievedTaskData = props.taskData;
  const padding = props.padding;

  const [ showSubtasks, setShowSubtasks ] = React.useState(false);
  const [ taskData, setTaskData ] = React.useState(retrievedTaskData);
  const [ dynamicTaskData, setDynamicTaskData ] = React.useState(retrievedTaskData);
  const [ dialogStatus, setDialogStatus ] = React.useState(false);

  const handleDialogOpen = () => setDialogStatus(true);
  const handleDialogClose = () => {
    setDynamicTaskData(taskData); // clear changes
    setDialogStatus(false);
  }

  const handleSubtaskDisplayClick = (event: any) => {
    event.stopPropagation(); // prevent dialog from opening when button clicked
    setShowSubtasks(!showSubtasks);
  }

  const handleTitleChange = (event: any) => {
    console.log('change', event.target.value);
    setDynamicTaskData({
      ...dynamicTaskData,
      title: event.target.value
    });
  }

  const handleDueDateChange = (value: Dayjs | null) => {
    console.log('change', value);
    setDynamicTaskData({
      ...dynamicTaskData,
      dueDate: value ? value.format('DD/MM/YYYY') : null
    });
  }

  const handleEnergyChange = (event: any) => {
    console.log('change', event.target.value);
    setDynamicTaskData({
      ...dynamicTaskData,
      energy: event.target.value
    });
  }

  const handlePriorityChange = (event: any) => {
    console.log('change', event.target.value);
    setDynamicTaskData({
      ...dynamicTaskData,
      priority: event.target.value
    });
  }

  const handleTimeChange = (event: any) => {
    console.log('change', event.target.value);
    setDynamicTaskData({
      ...dynamicTaskData,
      time: event.target.value
    });
  }

  const handleDialogSave = (event: any) => {
    setTaskData(dynamicTaskData); // save changes
  }

  const handleAddSubtask = (event: any) => {
    console.log('add');
  }

  const editTaskSliderMarks = {
    energy: [
      {
        value: 1,
        label: 'None',
      },
      {
        value: 2,
        label: 'A little',
      },
      {
        value: 3,
        label: 'Some',
      },
      {
        value: 4,
        label: 'Normal',
      },
      {
        value: 5,
        label: 'A Lot',
      },
    ],
    priority: [
      {
        value: 1,
        label: 'Critical',
      },
      {
        value: 2,
        label: 'Important',
      },
      {
        value: 3,
        label: 'Priority',
      },
      {
        value: 4,
        label: 'Unimportant',
      },
      {
        value: 5,
        label: 'Optional',
      },
    ],
    time: [
      {
        value: 5,
        label: '5m',
      },
      {
        value: 30,
        label: '30m',
      },
      {
        value: 60,
        label: '1h',
      },
      {
        value: 120,
        label: '2h',
      },
      {
        value: 180,
        label: '3h',
      },
    ]
  };

  function formatSubtasksCompleted(subtasks: Task[]) {
    return `${subtasks.filter((task: Task) => task.completed).length}/${subtasks.length}`;
  }

  return (
    <Box>
      <ListItemButton sx={{ pl: padding }} onClick={handleDialogOpen}>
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

        {/* {taskData.subtasks.length > 0 ? */}
          <IconButton>
            {showSubtasks ?
              <React.Fragment>
                <ExpandLess onClick={handleSubtaskDisplayClick} />
              </React.Fragment>
            : 
              <ExpandMore onClick={handleSubtaskDisplayClick} />
            }
          </IconButton>
        {/* :
          <IconButton>
            <AddIcon onClick={handleAddSubtask} />
          </IconButton>
        } */}

        <IconButton>
          <Edit />
        </IconButton>
        <IconButton>
          <Done />
        </IconButton>
        <IconButton>
          <Delete />
        </IconButton>
      </ListItemButton>
      <Collapse in={showSubtasks} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {taskData.subtasks.map((task, i) => <TaskListItem key={i} taskData={task} padding={padding + 4} />)}
          <ListItemButton sx={{ paddingLeft: padding + 4 }}>
            <ListItemIcon sx={{ minWidth: 30 }}>
              <AddIcon />
            </ListItemIcon>
            <ListItemText secondary="Add Subtask" />
          </ListItemButton>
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
        <DialogTitle>Edit Task</DialogTitle>
        <Divider />
        <DialogContent
        >
          <Grid container spacing={1}>
            <Grid size={8} >
              <TextField
                value={dynamicTaskData.title}
                onChange={handleTitleChange}
                sx={{ paddingBottom: 2, paddingTop: 0 }}
                required
                margin="dense"
                id="name"
                label="Title"
                fullWidth
                variant="standard"
              />
            </Grid>
            <Grid size={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en-gb">
                {/* TODO: FIX BUGGYNESS */}
                <DatePicker
                  value={dynamicTaskData.dueDate ? dayjs(dynamicTaskData.dueDate, 'DD/MM/YYYY') : null}
                  onChange={handleDueDateChange}
                  label="Due Date"
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
          
          <TextField
            label="Description"
            disabled
            sx={{ paddingBottom: 2 }}
            multiline
            rows={4}
            fullWidth
          />
          <Typography gutterBottom>Energy</Typography>
          <Box sx={{ paddingX: 3 }} width={500}>
            <Slider
              aria-label="Energy"
              value={dynamicTaskData.energy}
              onChange={handleEnergyChange}
              defaultValue={1}
              min={1}
              max={5}
              step={1}
              valueLabelDisplay="auto"
              marks={editTaskSliderMarks.energy}
            />
          </Box>
          <Typography gutterBottom>Priority</Typography>
          <Box sx={{ paddingX: 3 }} width={500}>
            <Slider
              aria-label="Priority"
              value={dynamicTaskData.priority}
              onChange={handlePriorityChange}
              defaultValue={1}
              min={1}
              max={5}
              step={1}
              valueLabelDisplay="auto"
              marks={editTaskSliderMarks.priority}
            />
          </Box>
          <Typography gutterBottom>Time</Typography>
          <Box sx={{ paddingX: 3 }} width={500}>
            <Slider
              aria-label="Time"
              value={dynamicTaskData.time}
              onChange={handleTimeChange}
              defaultValue={5}
              min={5}
              max={180}
              step={5}
              valueLabelDisplay="auto"
              marks={editTaskSliderMarks.time}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={handleDialogClose}>Cancel</Button>
          <Button variant="contained" onClick={handleDialogSave} type="submit">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

function NestedList() {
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
      {exampleData.map((taskData, i) =>
        <TaskListItem
          key={i}
          taskData={taskData}
          padding={2}
        />
      )}

      <ListItemButton>
        <ListItemIcon sx={{ minWidth: 30 }}>
          <AddIcon />
        </ListItemIcon>
        <ListItemText secondary="Add Task" />
      </ListItemButton>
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



