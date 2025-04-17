import * as React from 'react';
import {
  Box,
  Button,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import TaskCard from '../../components/ToDoPage/TaskCard';
import ToDoForm from '../../components/ToDoPage/ToDoForm';
import NoTask from '../../components/ToDoPage/NoTask';
import Task from '../../interfaces/Task.interface';

export default function ToDoPage() {
  const [ page, setPage ] = React.useState<'form' | 'task' | 'notask'>('form');
  const [ taskData, setTaskData ] = React.useState<Task>();
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const taskFound = (task: Task) => {
    if (task.id) {
      setTaskData(task);
      setPage('task');
    } else {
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
          <Button
            onClick={() => setPage('form')}
            sx={{ color: 'grey', mb: isMobile ? 0 : 2, pt: isMobile ? 2 : '' }}
          >
            <KeyboardArrowLeftIcon /> Back
          </Button>
          <TaskCard onReturnToForm={() => setPage('form')} taskData={taskData} />
        </React.Fragment>
      )}

      { page === 'notask' &&
        <React.Fragment>
          <Button
            onClick={() => setPage('form')}
            sx={{ color: 'grey', mb: isMobile ? 0 : 2, pt: isMobile ? 2 : '' }}
          >
            <KeyboardArrowLeftIcon /> Back
          </Button>
          <NoTask />
        </React.Fragment>
      }
    </Box>
  );
}
