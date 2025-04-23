import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Task from '../../interfaces/Task.interface';

import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import FlagIcon from '@mui/icons-material/Flag';
import ClearIcon from '@mui/icons-material/Clear';
import { Breadcrumbs, CardHeader, Collapse, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, ListItemButton, Skeleton, TextField, useMediaQuery, useTheme } from '@mui/material';

import {
  Done,
} from '@mui/icons-material';
import api from '../../axios';
import TaskListItemDate from '../TasksPage/TaskListItemDate';

interface TaskCardProps {
  taskData: Task;
  onReturnToForm: () => void;
}

function getCurrentDateFormatted(): string {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0'); // months are zero-indexed
  const year = today.getFullYear();

  return `${day}/${month}/${year}`;
}

export default function TaskCard(props: TaskCardProps) {
  const taskData = props.taskData;
  const returnToFormCallback = props.onReturnToForm;

  const [ showExcuseForm, setShowExcuseForm ] = React.useState(false);
  const [ confirmTouchDialogStatus, setConfirmTouchDialogStatus ] = React.useState(false);
  const [ excuseValue, setExcuseValue ] = React.useState<String>('');
  const [ excuseLoading, setExcuseLoading ] = React.useState<boolean>(false);
  const [ completeLoading, setCompleteLoading ] = React.useState<boolean>(false);
  const [ touchLoading, setTouchLoading ] = React.useState<boolean>(false);
  const [ parentTaskNames, setParentTaskNames ] = React.useState<String[]>([]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const computeTimeToMinutes = (time: number) => {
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

  const ISO8601ToDateString = (ISOString: string): string => {
    const [ YYYY, MM, DD ] = ISOString.split('-');
    return `${DD}/${MM}/${YYYY}`;
  }

  const buildReverseTree = (tasks: Task[], currentTaskId: number = taskData.id, reverseTree: Task[] = []): Task[] => {
    if (tasks.length > 0) {
      for (let i = 0; i < tasks.length; i += 1) {
        if (tasks[i].subtaskIds.includes(currentTaskId)) {
          reverseTree.push(tasks[i]);
          return buildReverseTree(tasks, tasks[i].id, reverseTree);
        }
      }

      return reverseTree;
    } else {
      return [];
    }
  }

  const getParentTasksList = (reverseTree: Task[]): string[] => {
    return reverseTree.map((task: Task) => {
      return task.title;
    }).reverse();
  }

  const handleExcuseSubmission = () => {
    setExcuseLoading(true);
    api.post('/excuses/create', {
      content: excuseValue,
      taskId: taskData.id,
      date: new Date().toISOString().split('T')[0]
    })
      .then((res) => {
        console.log(res);
      })
      .catch(console.log)
      .finally(() => {
        api.put(`/tasks/normalized/update/${taskData.id}`, {
          touchDate: new Date().toISOString().split('T')[0]
        })
          .then((res) => {
            console.log(res);
            returnToFormCallback();
          })
          .catch(console.log)
          .finally(() => {
            setExcuseLoading(false);
          });
      })
  }

  const handleConfirmTouchButton = () => {
    setTouchLoading(true);
    api.put(`/tasks/normalized/update/${taskData.id}`, {
      touchDate: new Date().toISOString().split('T')[0]
    })
      .then((res) => {
        console.log(res);
        returnToFormCallback();
      })
      .catch(console.log)
      .finally(() => {
        setTouchLoading(false);
        setConfirmTouchDialogStatus(false);
      });
  }

  const handleComplete = () => {
    setCompleteLoading(true);
    api.put(`/tasks/normalized/update/${taskData.id}`, {
      completed: true
    })
      .then((res) => {
        console.log(res);
        returnToFormCallback();
      })
      .catch(console.log)
      .finally(() => {
        setCompleteLoading(false);
      });
  }

  React.useEffect(() => {
    api.get('/tasks/normalized/get')
      .then((res) => {
        console.log(res);
        const fetchedTasks: Task[] = res.data;
        
        if (taskData.parentTaskId !== null) {
          const reverseTree: Task[] = buildReverseTree(fetchedTasks);
          const parentNameList: string[] = getParentTasksList(reverseTree);
  
          setParentTaskNames(parentNameList);
        }
      })
      .catch(console.log);
  }, []);

  const actions = (
    <React.Fragment>
      <Button
        loading={touchLoading}
        onClick={() => setConfirmTouchDialogStatus(true)}
        sx={{ mr: 2 }}
        variant='outlined'
      >
        <KeyboardDoubleArrowRightIcon sx={{ pr: 1 }} /> Done for Today
      </Button>

      <Button
        variant='contained'
        loading={completeLoading}
        onClick={handleComplete}
      >
        <Done sx={{ pr: 1 }} /> Complete
      </Button>
    </React.Fragment>
  )

  return (
    <Card sx={{ width: '100%', m: 0, p: 2, minHeight: 'auto', border: isMobile ? 'none' : '' }} variant='outlined'>
      <CardHeader 
        title={taskData.title}
        subheader={
          <React.Fragment>
            {taskData.dueDate ?
              <React.Fragment>
                <TaskListItemDate ISOString={taskData.dueDate} /> 
              </React.Fragment>
            :
              ''
            }
            <FlagIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              ml: taskData.dueDate ? '4px' : ''
            }} />{computePriorityToString(taskData.priority)} 
            <ElectricBoltIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: '8px'
            }} />{computeEnergyToString(taskData.energy)} 
            <AccessAlarmIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: '8px'
            }} />{computeTimeToMinutes(taskData.time)}
          </React.Fragment>
        }
        action={ isMobile ? null : actions }
      />
      <CardContent sx={{ pt: 0 }}>
        { taskData.description && 
          <Typography>{taskData.description.split('\n').map((line, index) => (
            <React.Fragment key={index}>
              {line}
              <br />
            </React.Fragment>
          ))}<br /></Typography>
        }
        
        { taskData.parentTaskId !== null &&
          <React.Fragment>
            { parentTaskNames.length > 0 ?
              <Breadcrumbs>
                { parentTaskNames.map((name: String, index: number) => 
                  <Typography key={index} sx={{}}>{name}</Typography>
                )}
                <Typography sx={{ color: 'text.primary' }}>{taskData.title}</Typography>
              </Breadcrumbs>
            :
              <Breadcrumbs>
                <Skeleton variant="text" width={100} sx={{ fontSize: '1rem' }} />
                <Skeleton variant="text" width={80} sx={{ fontSize: '1rem' }} />
                <Skeleton variant="text" width={120} sx={{ fontSize: '1rem' }} />
              </Breadcrumbs>
            }
            <br />
          </React.Fragment>
        }

        {/* show action buttons here on mobile */}
        { isMobile && actions }

        <ListItemButton onClick={() => setShowExcuseForm(!showExcuseForm)} sx={{ color: 'grey', width: '100%', mt: 2 }}>
          {showExcuseForm ? <KeyboardArrowDownIcon sx={{ pr: 1 }} /> : <KeyboardArrowUpIcon sx={{ pr: 1 }} />} Cant Complete / Don't Want To
        </ListItemButton>
        <Collapse in={showExcuseForm}>
          <TextField
            label="Excuse"
            value={excuseValue}
            onChange={(event) => setExcuseValue(event.target.value)}
            sx={{ paddingBottom: 2, mt: 2 }}
            multiline
            rows={4}
            fullWidth
          />
          <Button
            loading={excuseLoading}
            onClick={handleExcuseSubmission}
            variant='outlined'
            fullWidth
          >
            <ClearIcon sx={{ pr: 1}} /> Submit Excuse 
          </Button>
        </Collapse>
      </CardContent>

      <Dialog
        open={confirmTouchDialogStatus}
        onClose={() => setConfirmTouchDialogStatus(false)}
      >
        <DialogTitle>
          Mark Task as Done for Today?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Have you truly done everything that can be done for this task today? If not, submit an excuse for why you cannot complete it.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' loading={touchLoading} onClick={() => { handleConfirmTouchButton(); }} autoFocus>
            Mark As Done
          </Button>
          <Button variant='contained' onClick={() => setConfirmTouchDialogStatus(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}