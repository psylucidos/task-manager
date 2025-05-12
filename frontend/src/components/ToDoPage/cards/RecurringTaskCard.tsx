import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Task from '../../../interfaces/Task.interface';

import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import FlagIcon from '@mui/icons-material/Flag';
import ClearIcon from '@mui/icons-material/Clear';
import PublishedWithChangesIcon from '@mui/icons-material/PublishedWithChanges';
import { Breadcrumbs, CardHeader, Collapse, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Icon, ListItemButton, Skeleton, TextField, useMediaQuery, useTheme } from '@mui/material';

import {
  Done,
} from '@mui/icons-material';
import api from '../../../axios';
import dayjs, { Dayjs } from 'dayjs';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import RecurringTask from '../../../interfaces/RecurringTask.interface';
import TaskListRecurringItemDate from '../../TasksPage/TaskListRecurringItem/TaskListRecurringItemDate';

interface RecurringTaskCardProps {
  taskData: RecurringTask;
  onMoveToNextTask: () => void;
}

export default function RecurringTaskCard(props: RecurringTaskCardProps) {
  const taskData: RecurringTask = props.taskData;
  const moveToNextTaskCallback = props.onMoveToNextTask;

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
    api.post('/recurring/excuses/create', {
      content: excuseValue,
      recurringTaskId: taskData.id,
      date: dayjs.utc().toISOString()
    })
      .then((res) => {
        console.log(res);
        // reset excuse area in case component is being reloading with new task data
        setShowExcuseForm(false);
        setExcuseValue('');
        
        moveToNextTaskCallback();
      })
      .catch(console.log)
      .finally(() => {
        setExcuseLoading(false);
      })
  }

  const handleConfirmTouchButton = () => {
    setTouchLoading(true);
    api.put(`/recurring/update/${taskData.id}`, {
      touchDate: dayjs().startOf('day').utc().toISOString()
    })
      .then((res) => {
        console.log(res);
        moveToNextTaskCallback();
      })
      .catch(console.log)
      .finally(() => {
        setTouchLoading(false);
        setConfirmTouchDialogStatus(false);
      });
  }

  const handleComplete = () => {
    setCompleteLoading(true);
    api.put(`/recurring/complete/${taskData.id}`, {
      date: dayjs().startOf('day').utc().toISOString()
    })
      .then((res) => {
        console.log(res);
        moveToNextTaskCallback();
      })
      .catch(console.log)
      .finally(() => {
        setCompleteLoading(false);
      });
  }

  const handlePermComplete = () => {
    setCompleteLoading(true);
    api.put(`/recurring/permcomplete/${taskData.id}`, {
      date: dayjs().startOf('day').utc().toISOString()
    })
      .then((res) => {
        console.log(res);
        moveToNextTaskCallback();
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
          const reverseTree: Task[] = buildReverseTree(fetchedTasks, taskData.id);
          const parentTask = fetchedTasks.find((task: Task) => task.id === taskData.parentTaskId);
          let parentNameList: string[] = getParentTasksList(reverseTree);
          if (parentTask) { parentNameList.push(parentTask.title); }

          setParentTaskNames(parentNameList);
        }
      })
      .catch(console.log);
  }, [taskData.id]);

  const actions = (
    <React.Fragment>
      <Button
        loading={touchLoading}
        onClick={() => setConfirmTouchDialogStatus(true)}
        sx={{ mr: 2, width: isMobile ? '100%' : 'auto', mb: isMobile ? 1 : 0 }}
        variant='outlined'
      >
        <KeyboardDoubleArrowRightIcon sx={{ pr: 1 }} /> Done for Today
      </Button>

      <Button
        loading={touchLoading}
        onClick={handlePermComplete}
        sx={{ mr: 2, width: isMobile ? '100%' : 'auto', mb: isMobile ? 1 : 0 }}
        variant='outlined'
      >
        <PublishedWithChangesIcon sx={{ pr: 1 }} /> Permanently Complete
      </Button>

      <Button
        variant='contained'
        loading={completeLoading}
        onClick={handleComplete}
        sx={{ width: isMobile ? '100%' : 'auto', mb: isMobile ? 1 : 0 }}
      >
        <Done sx={{ pr: 1 }} /> Complete
      </Button>
    </React.Fragment>
  )

  return (
    <Card sx={{ width: '100%', m: 0, p: isMobile ? 0 : 2, pt: isMobile ? 0 : 2, minHeight: 'auto', border: isMobile ? 'none' : '' }} variant='outlined'>
      <CardHeader
        title={
          <React.Fragment>
            <RestartAltIcon sx={{
              mb: '-3px',
              mr: '2px'
            }} />{taskData.title}
          </React.Fragment>
        }
        subheader={
          <React.Fragment>
            {taskData.dueDate &&
              <React.Fragment>
                <TaskListRecurringItemDate recurringTaskId={taskData.id} recurringTaskDataForTodoCard={taskData} /> 
              </React.Fragment>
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