import * as React from 'react';
import {
  Card,
  Box,
  Typography,
  Slider,
  Button,
  IconButton,
  CardHeader,
  Container,
  Divider
} from '@mui/material';
import api from '../axios';

import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import TaskCard from '../components/ToDoPage/TaskCard';
import ToDoForm from '../components/ToDoPage/ToDoForm';
import NoTask from '../components/ToDoPage/NoTask';
import Task from '../interfaces/Task.interface';

export default function ToDoPage() {
  const [ page, setPage ] = React.useState<'form' | 'task' | 'notask'>('form');
  const [ taskData, setTaskData ] = React.useState<Task>();

  const taskFound = (task: Task) => {
    console.log('Task found');
    if (task.id) {
      setTaskData(task);
      setPage('task');
    } else {
      console.log('no task found!');
      setPage('notask');
    }
  }

  return (
    <Box>
      { page === 'form' &&
        <ToDoForm onTaskFound={taskFound} />
      }

      { (page === 'task' && taskData !== undefined) && (
        <React.Fragment>
          <Button onClick={() => setPage('form')} sx={{ color: 'grey', mb: 2 }} >
            <KeyboardArrowLeftIcon /> Back
          </Button>
          <TaskCard onReturnToForm={() => setPage('form')} taskData={taskData} />
        </React.Fragment>
      )}

      { page === 'notask' &&
        <React.Fragment>
          <Button onClick={() => setPage('form')} sx={{ color: 'grey' }} >
            <KeyboardArrowLeftIcon /> Back
          </Button>
          <NoTask />
        </React.Fragment>
      }
    </Box>
  );
}
