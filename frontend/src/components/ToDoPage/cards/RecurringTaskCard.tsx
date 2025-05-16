import * as React from 'react';
// mui
import {
  Breadcrumbs,
  CardHeader,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  ListItemButton,
  Skeleton,
  TextField,
  useMediaQuery,
  useTheme,
  Card,
  CardContent,
  Button,
  Typography,
} from '@mui/material';
// icons
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
import AccessAlarmIcon from '@mui/icons-material/AccessAlarm';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import FlagIcon from '@mui/icons-material/Flag';
import ClearIcon from '@mui/icons-material/Clear';
import PublishedWithChangesIcon from '@mui/icons-material/PublishedWithChanges';
import DoneIcon from '@mui/icons-material/Done';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
// dayjs
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// axios
import api from '../../../axios';
// types
import Task from '../../../interfaces/Task.interface';
import RecurringTask from '../../../interfaces/RecurringTask.interface';
// components
import TaskListRecurringItemDate from '../../TasksPage/RecurringTaskItem/TaskListRecurringItemDate';
import ItemBreadcrumbs from '../../common/ItemBreadcrumbs';
import { convertEnergyToString, convertPriorityToString, convertTimeToMinutesString } from '../../common/propertyValueToString';

interface RecurringTaskCardProps {
  taskData: RecurringTask;
  onMoveToNextTask: () => void;
}

export default function RecurringTaskCard(props: RecurringTaskCardProps) {
  // props
  const taskData: RecurringTask = props.taskData;
  const moveToNextTaskCallback = props.onMoveToNextTask;

  // hooks
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // state
  const [ showExcuseForm, setShowExcuseForm ] = React.useState(false);
  const [ confirmTouchDialogStatus, setConfirmTouchDialogStatus ] = React.useState(false);
  const [ excuseValue, setExcuseValue ] = React.useState<String>('');
  const [ excuseLoading, setExcuseLoading ] = React.useState<boolean>(false);
  const [ completeLoading, setCompleteLoading ] = React.useState<boolean>(false);
  const [ touchLoading, setTouchLoading ] = React.useState<boolean>(false);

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
        <DoneIcon sx={{ pr: 1 }} /> Complete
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
            }} />{convertPriorityToString(taskData.priority)} 
            <ElectricBoltIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: '8px'
            }} />{convertEnergyToString(taskData.energy)} 
            <AccessAlarmIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              marginLeft: '8px'
            }} />{convertTimeToMinutesString(taskData.time)}
          </React.Fragment>
        }
        action={ isMobile ? null : actions }
      />
      <CardContent sx={{ pt: 0 }}>
        <ItemBreadcrumbs
          currentItem={taskData}
          itemType="recurring"
          includeCurrentItem={true}
        />

        { taskData.description && 
          <Typography>{taskData.description.split('\n').map((line, index) => (
            <React.Fragment key={index}>
              {line}
              <br />
            </React.Fragment>
          ))}<br /></Typography>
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