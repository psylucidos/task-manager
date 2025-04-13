import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Task from '../../Task.interface';

import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import FlagIcon from '@mui/icons-material/Flag';
import { CardHeader, IconButton } from '@mui/material';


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
  
  const [ showEditDialog, setShowEditDialog ] = React.useState(false);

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

  React.useEffect(() => {
    api.get('/tasks/normalized/get')
      .then((res) => {
        console.log(res);
        const fetchedTasks: Task[] = res.data;
        
        console.log('built reverse tree');
        console.log(buildReverseTree(fetchedTasks));
      })
      .catch(console.log);
  }, []);

  return (
    <Card sx={{ width: '100%', m: 4, p: 4 }} variant="outlined">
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
            <IconButton>
              <Done />
            </IconButton>

            <IconButton>
              <Edit onClick={() => setShowEditDialog(true)} />
            </IconButton>

            <IconButton>
              <Delete />
            </IconButton>
          </React.Fragment>
        }
      />

      { showEditDialog &&
        <TaskDialog
          originalTaskData={taskData}
          onSave={() => { setShowEditDialog(false); returnToFormCallback(); }}
          onCancel={console.log}
          addMode={false}
          parentTaskId={taskData.parentTaskId}
        />
      }
    </Card>
  );
}