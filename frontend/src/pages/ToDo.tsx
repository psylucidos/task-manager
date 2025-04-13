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
import Task from '../Task.interface';

export default function ToDoPage() {
  const [ page, setPage ] = React.useState<'form' | 'task'>('form');
  const [ taskData, setTaskData ] = React.useState<Task>();

  const taskFound = (task: Task) => {
    console.log('Task found');
    if (task.id) {
      setTaskData(task);
      setPage('task');
    } else {
      console.log('no task found!');
      
    }
  }

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="center"
        minHeight="calc(100vh - 64px)"
      >
        <Card
          sx={{
            width: '100%',
            m: 4,
            p: 2,
          }}
          variant="outlined"
        >
          <CardHeader sx={{ height: 50 }}
            avatar={ page === 'task' &&
              <IconButton sx={{ ml: 2 }}>
                <KeyboardArrowLeftIcon onClick={() => setPage('form')} />
              </IconButton>
            }
            title={
              <Typography sx={{ ml: page === 'task' ? -6 : 0 }} align="center">
                { page === 'form' ? 'Find Task To Do' : 'Task To Do' }
              </Typography>
            }
          />
          <Divider/>
          <Container
            sx={{
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            { page === 'form' &&
              <ToDoForm onTaskFound={taskFound} />
            }
            { (page === 'task' && taskData !== undefined) && 
              <TaskCard onReturnToForm={() => setPage('form')} taskData={taskData} />
            }
          </Container>
        </Card>
      </Box>
    </Box>
  );
}
