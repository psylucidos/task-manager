import * as React from 'react';
import {
  Box,
  ListItem,
  ListItemButton,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import TaskCard from '../../components/ToDoPage/TaskCard';
import ToDoForm from '../../components/ToDoPage/ToDoForm';
import NoTask from '../../components/ToDoPage/NoTask';
import Task from '../../interfaces/Task.interface';
import api from '../../axios';

export default function ToDoPage() {
  const [ page, setPage ] = React.useState<'form' | 'task' | 'notask'>('form');
  const [ timePreference, setTimePreference ] = React.useState<number>(0);
  const [ energyPreference, setEnergyPreference ] = React.useState<number>(0);
  const [ localIgnoreList, setLocalIgnoreList ] = React.useState<number[]>([]);
  const [ taskData, setTaskData ] = React.useState<Task>();
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const fetchTask = (time: number, energy: number, ignoreList: number[]) => {
    api.post('/tasks/todo/filtered', {
      time,
      energy
    })
      .then((res) => {
        console.log(res);
        let tasksToDo: Task[] = res.data;
        tasksToDo = tasksToDo.filter((task: Task) => !ignoreList.includes(task.id)) // remove tasks in ignore list

        if (tasksToDo.length > 0) {
          setTaskData(tasksToDo[0]);
          setPage('task');
        } else {
          setPage('notask');
        }
      })
      .catch(console.log);
  }

  const handlePreferencesSubmitted = (time: number, energy: number) => {
    setTimePreference(time);
    setEnergyPreference(energy);

    fetchTask(time, energy, []);
  }

  const handleBackToForm = () => {
    setPage('form');
    setLocalIgnoreList([]);
  }

  const handleMoveToNextTask = () => {
    if (taskData) {
      setLocalIgnoreList([...localIgnoreList, taskData.id]); // update this and pass seperately below due to delay
      fetchTask(timePreference, energyPreference, [...localIgnoreList, taskData.id]);
    } else {
      console.error('Cannot move to next task if no data present for first task!');
    }
  }

  return (
    <Box>
      { page === 'form' &&
        <ToDoForm onPreferencesSubmitted={handlePreferencesSubmitted} />
      }

      { (page === 'task' && taskData !== undefined) && (
        <React.Fragment>
          <ListItem sx={{ width: '100%', pl: '0 !important', pr: '0 !important', pt: isMobile ? 2 : '', pb: isMobile ? 0 : '' }}>
            <ListItemButton
              onClick={handleBackToForm}
              sx={{ color: 'grey', minWidth: '100px', borderRadius: '5px' }}
            >
              <KeyboardArrowLeftIcon /> BACK
            </ListItemButton>
            <ListItemText sx={{ color: 'grey', width: '100%', textAlign: 'center'}}>
              Task To Do
            </ListItemText>
            <ListItemText sx={{ color: 'grey', minWidth: '100px' }}>
              Task #{localIgnoreList.length + 1}
            </ListItemText>
          </ListItem>
          <TaskCard onMoveToNextTask={handleMoveToNextTask} taskData={taskData} />
        </React.Fragment>
      )}

      { page === 'notask' &&
        <React.Fragment>
          <ListItem sx={{ width: '100%', pl: '0 !important', pr: '0 !important', pt: isMobile ? 2 : '', pb: isMobile ? 0 : '' }}>
            <ListItemButton
              onClick={handleBackToForm}
              sx={{ color: 'grey', minWidth: '100px', borderRadius: '5px' }}
            >
              <KeyboardArrowLeftIcon /> BACK
            </ListItemButton>
          </ListItem>
          <NoTask />
        </React.Fragment>
      }
    </Box>
  );
}
