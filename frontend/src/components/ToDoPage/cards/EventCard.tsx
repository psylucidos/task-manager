import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Task from '../../../interfaces/Task.interface';

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import FlagIcon from '@mui/icons-material/Flag';
import ClearIcon from '@mui/icons-material/Clear';
import EventIcon from '@mui/icons-material/Event';
import { Breadcrumbs, CardHeader, Collapse, ListItemButton, Skeleton, TextField, useMediaQuery, useTheme } from '@mui/material';

import {
  Done,
} from '@mui/icons-material';
import api from '../../../axios';
import dayjs, { Dayjs } from 'dayjs';
import Event from '../../../interfaces/Event.interface';
import TaskListEventItemDateAndTime from '../../TasksPage/TasksListEventItem/TaskListEventItemDateAndTime';

interface EventCardProps {
  eventData: Event;
  onMoveToNextTask: () => void;
}

export default function EventCard(props: EventCardProps) {
  const eventData: Event = props.eventData;
  const moveToNextTaskCallback = props.onMoveToNextTask;

  const [ showExcuseForm, setShowExcuseForm ] = React.useState(false);
  const [ excuseValue, setExcuseValue ] = React.useState<String>('');
  const [ excuseLoading, setExcuseLoading ] = React.useState<boolean>(false);
  const [ completeLoading, setCompleteLoading ] = React.useState<boolean>(false);
  const [ parentTaskNames, setParentTaskNames ] = React.useState<String[]>([]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const computePriorityToString = (priority: number): string => {
    return {
      1: 'Optional',
      2: 'Low',
      3: 'Medium',
      4: 'High',
      5: 'Critical'
    }[priority] || '?m';
  }

  const buildReverseTree = (tasks: Task[], currentTaskId: number = eventData.id, reverseTree: Task[] = []): Task[] => {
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
    api.post('/events/excuses/create', {
      content: excuseValue,
      eventId: eventData.id,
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

  const handleComplete = () => {
    setCompleteLoading(true);
    api.put(`/events/update/${eventData.id}`, {
      completed: true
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
        
        if (eventData.parentTaskId !== null) {
          const reverseTree: Task[] = buildReverseTree(fetchedTasks, eventData.parentTaskId);
          const parentTask = fetchedTasks.find((task: Task) => task.id === eventData.parentTaskId);
          let parentNameList: string[] = getParentTasksList(reverseTree);
          if (parentTask) { parentNameList.push(parentTask.title); }
  
          setParentTaskNames(parentNameList);
        }
      })
      .catch(console.log);
  }, [eventData.id]);

  const actions = (
    <React.Fragment>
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
    <Card sx={{ width: '100%', m: 0, p: 2, pt: isMobile ? 0 : 2, minHeight: 'auto', border: isMobile ? 'none' : '' }} variant='outlined'>
      <CardHeader
        title={
          <React.Fragment>
            <EventIcon sx={{
              mb: '-4px',
              mr: '3px'
            }} />{eventData.title}
          </React.Fragment>
        }
        subheader={
          <React.Fragment>
            <TaskListEventItemDateAndTime eventId={eventData.id} eventDataForTodoCard={eventData} />
            <FlagIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              ml: '4px'
            }} />{computePriorityToString(eventData.priority)}
          </React.Fragment>
        }
        action={ isMobile ? null : actions }
      />
      <CardContent sx={{ pt: 0 }}>
        { eventData.description && 
          <Typography>{eventData.description.split('\n').map((line, index) => (
            <React.Fragment key={index}>
              {line}
              <br />
            </React.Fragment>
          ))}<br /></Typography>
        }
        
        { eventData.parentTaskId !== null &&
          <React.Fragment>
            { parentTaskNames.length > 0 ?
              <Breadcrumbs>
                { parentTaskNames.map((name: String, index: number) => 
                  <Typography key={index} sx={{}}>{name}</Typography>
                )}
                <Typography sx={{ color: 'text.primary' }}>{eventData.title}</Typography>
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
    </Card>
  );
}