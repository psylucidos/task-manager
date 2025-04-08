import * as React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Task from '../TasksPage/Task.interface';

import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import FlagIcon from '@mui/icons-material/Flag';

interface TaskCardProps {
  taskData: Task;
}


export default function TaskCard(props: TaskCardProps) {
  const taskData = props.taskData;

  const computeTimeToMinutes = (time: number) => {
    switch (time) {
      case 1:
        return '5m';
      case 2:
        return '15m';
      case 3:
        return '30m';
      case 4:
        return '1h';
      case 5:
        return '2h+';
    }
  }

  return (
    <Box sx={{ minWidth: 275 }}>
      <Card variant="outlined">
        <CardContent>
          <Typography gutterBottom sx={{ color: 'text.secondary', fontSize: 14 }}>
            Task To Do
          </Typography>
          <Typography variant="h5" component="div">
            {taskData.title}
          </Typography>
          <Typography sx={{ color: 'text.secondary', mb: 1.5 }}>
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
          </Typography>
        </CardContent>
        {/* <CardActions>
          <Button size="small">Learn More</Button>
        </CardActions> */}
      </Card>
    </Box>
  );
}