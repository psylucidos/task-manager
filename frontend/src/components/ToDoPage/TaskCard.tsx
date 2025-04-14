import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Task from '../../interfaces/Task.interface';

import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import FlagIcon from '@mui/icons-material/Flag';
import ClearIcon from '@mui/icons-material/Clear';
import { Breadcrumbs, CardHeader, Collapse, IconButton, ListItemButton, Skeleton, TextField } from '@mui/material';


import {
  Delete,
  Done,
  Edit,
} from '@mui/icons-material';
import TaskDialog from '../TasksPage/TaskDialog';
import api from '../../axios';

interface TaskCardProps {
  taskData: Task;
  onReturnToForm: () => void;
}

export default function TaskCard(props: TaskCardProps) {
  const taskData = props.taskData;
  const returnToFormCallback = props.onReturnToForm;

  const [ showExcuseForm, setShowExcuseForm ] = React.useState(false);
  const [ excuseValue, setExcuseValue ] = React.useState<String>('');
  const [ parentTaskNames, setParentTaskNames ] = React.useState<String[]>([]);

  const computeTimeToMinutes = (time: number) => {
    return {
      1: '5m',
      2: '15m',
      3: '30m',
      4: '1h',
      5: '2h+'
    }[time] || '?m';
  }

  const buildReverseTree = (tasks: Task[], currentTaskId: number = taskData.id, reverseTree: Task[] = []): Task[] => {
    console.log('building reverse tree! at:', currentTaskId);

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

  React.useEffect(() => {
    api.get('/tasks/normalized/get')
      .then((res) => {
        console.log(res);
        const fetchedTasks: Task[] = res.data;
        
        if (taskData.parentTaskId !== null) {
          console.log('built reverse tree');
          const reverseTree: Task[] = buildReverseTree(fetchedTasks);
          const parentNameList: string[] = getParentTasksList(reverseTree);
  
          setParentTaskNames(parentNameList);
        }
      })
      .catch(console.log);
  }, []);

  return (
    <Card sx={{ width: '100%', m: 0, p: 2, minHeight: 'auto' }} variant="outlined">
      <CardHeader 
        title={taskData.title}
        subheader={
          <React.Fragment>
            {taskData.dueDate ?
              <React.Fragment>
                <CalendarTodayIcon sx={{
                  height: '16px',
                  width: '20px',
                  marginBottom: '-3px',
                }} />{taskData.dueDate} 
              </React.Fragment>
            :
              ''
            }
            <FlagIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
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
            }} />{computeTimeToMinutes(taskData.time)}
          </React.Fragment>
        }
        action={
          <React.Fragment>
            <Button sx={{ mr: 2 }} variant='outlined'>
              <KeyboardDoubleArrowRightIcon sx={{ pr: 1 }} /> Done for Today
            </Button>

            <Button variant='contained'>
              <Done sx={{ pr: 1 }} /> Complete
            </Button>
          </React.Fragment>
        }
      />
      <CardContent sx={{ pt: 0 }}>
        <Typography>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut ligula orci, pharetra eget nibh ut, dignissim pulvinar orci. Phasellus eleifend efficitur est sit amet finibus.</Typography>
        <br />
        { taskData.parentTaskId !== null &&
          <React.Fragment>
            { parentTaskNames.length > 0 ?
              <Breadcrumbs>
                { parentTaskNames.map((name: String) => 
                  <Typography sx={{}}>{name}</Typography>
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
          <Button variant='outlined' fullWidth>
            <ClearIcon sx={{ pr: 1}} /> Submit Excuse 
          </Button>
        </Collapse>
      </CardContent>
    </Card>
  );
}