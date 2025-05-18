import * as React from 'react';
// mui
import {
  Box,
  List,
  ListItemText,
  Collapse,
  ListItemButton,
  ListItemIcon,
  ListSubheader,
  useTheme,
  useMediaQuery,
  Grid,
} from '@mui/material';
// redux
import { useSelector } from 'react-redux';
import { selectCompleteTasksByParentId, selectTaskById, selectUncompleteTasksByParentId } from '../../store/selectors/taskSelectors';
import { selectCompleteEventsByParentId, selectUncompleteEventsByParentId } from '../../store/selectors/eventSelectors';
import { selectCompleteRecurringTasksByParentId, selectUncompleteRecurringTasksByParentId } from '../../store/selectors/recuringTaskSelectors';
// icons
import AddBoxIcon from '@mui/icons-material/AddBox';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import AddIcon from '@mui/icons-material/Add';
// types
import RecurringTask from '../../interfaces/RecurringTask.interface';
import Task from '../../interfaces/Task.interface';
import Event from '../../interfaces/Event.interface';
// components
import TaskListRecurringItem from './RecurringTaskItem/TaskListRecurringItem';
import RecurringTaskDialog from './RecurringTaskItem/RecurringTaskDialog';
import TaskDialog from './TaskItem/TaskDialog';
import TaskItem from './TaskItem/TaskItem';
import EventItem from './EventItem/EventItem';
import EventDialog from './EventItem/EventDialog';

interface TaskListProps {
  padding: number;
  parentTaskId: number | null;
}

export default function TaskList(props: TaskListProps) {
  const inheritedPadding: number = props.padding;
  const localParentTaskId: number | null = props.parentTaskId;

  const theme = useTheme();
  const isMobile: boolean = useMediaQuery(theme.breakpoints.down('sm'));

  // get tasks from Redux store
  const localParentTask: Task | null = localParentTaskId ? useSelector(selectTaskById(localParentTaskId)) as Task : null;
  const localUncompletedTasks: Task[] = useSelector(selectUncompleteTasksByParentId(localParentTaskId));
  const localCompletedTasks: Task[] = useSelector(selectCompleteTasksByParentId(localParentTaskId));

  const localUncompletedEvents: Event[] = useSelector(selectUncompleteEventsByParentId(localParentTaskId));
  const localCompletedEvents: Event[] = useSelector(selectCompleteEventsByParentId(localParentTaskId));

  // const localRecurringTasks: RecurringTask[] = useSelector(selectRecurringTasks).recurringTasks;
  const localUncompleteRecurringTasks: RecurringTask[] = useSelector(selectUncompleteRecurringTasksByParentId(localParentTaskId));
  const localCompleteRecurringTasks: RecurringTask[] = useSelector(selectCompleteRecurringTasksByParentId(localParentTaskId));

  // local state for managing whether completed subtasks are shown, set to true if the parent task is completed
  const [ showCompletedSubtasks, setShowCompletedSubtasks ] = React.useState<boolean>(localParentTask ? localParentTask.completed : false);

  // add task dialog
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);

  const openAddDialog = () => setAddTaskDialogStatus(true);
  const closeAddDialog = () => setAddTaskDialogStatus(false);

  // add recurring task dialog
  const [ addRecurringTaskDialogStatus, setAddRecurringTaskDialogStatus ] = React.useState(false);

  const openAddRecurringDialog = () => setAddRecurringTaskDialogStatus(true);
  const closeAddRecurringDialog = () => setAddRecurringTaskDialogStatus(false);

  // add event dialog
  const [ addEventDialogStatus, setAddEventDialogStatus ] = React.useState(false);

  const openEventDialog = () => setAddEventDialogStatus(true);
  const closeEventDialog = () => setAddEventDialogStatus(false);

  return (
    <Box>
      <List
        component="div"
        disablePadding
        subheader={ localParentTaskId === null &&
          <ListSubheader component="div" id="nested-list-subheader">
            Tasks
          </ListSubheader>
        }
      >
        {/* add task/event/recurring buttons */}
        { localParentTaskId === null &&
          <Grid container>
            <Grid size={4}>
              <ListItemButton
                onClick={openAddDialog}
                sx={{ paddingLeft: 2, pt: isMobile ? 0 : 'auto' }}
              >
                <ListItemIcon sx={{ minWidth: isMobile ? 30 : 40 }}>
                  <AddIcon />
                </ListItemIcon>
                <ListItemText secondary={isMobile ? 'Task' : `Add Task`} />
              </ListItemButton>
            </Grid>
            <Grid size={4}>
              <ListItemButton
                onClick={openEventDialog}
                sx={{ paddingLeft: 2, pt: isMobile ? 0 : 'auto' }}
              >
                <ListItemIcon sx={{ minWidth: isMobile ? 30 : 40 }}>
                  <AddBoxIcon />
                </ListItemIcon>
                <ListItemText secondary={isMobile ? 'Event' : `Add Event`} />
              </ListItemButton>
            </Grid>
            <Grid size={4}>
              <ListItemButton
                onClick={openAddRecurringDialog}
                sx={{ paddingLeft: 2, pt: isMobile ? 0 : 'auto' }}
              >
                <ListItemIcon sx={{ minWidth: isMobile ? 30 : 40 }}>
                  <AddCircleIcon />
                </ListItemIcon>
                <ListItemText secondary={isMobile ? 'Recurring' : `Add Recurring Task`} />
              </ListItemButton>
            </Grid>
          </Grid>
        }

        {/* uncomplete events list */}
        { localUncompletedEvents.map((event: Event) =>
          <EventItem
            key={event.id}
            eventId={event.id}
            parentTaskId={localParentTaskId}
            padding={inheritedPadding + 4}
          />
        )}

        {/* uncomplete events list */}
        { localUncompleteRecurringTasks.map((task: RecurringTask) =>
          <TaskListRecurringItem
            key={task.id}
            recurringTaskId={task.id}
            parentTaskId={localParentTaskId}
            padding={inheritedPadding + 4}
          />
        )}

        {/* uncomplete tasks list */}
        { localUncompletedTasks.map((task: Task) =>
          <TaskItem
            key={task.id}
            taskId={task.id}
            parentTaskId={localParentTaskId}
            padding={inheritedPadding + 4}
          />
        )}

        {/* show completed tasks dropdown button */}
        { ((localCompletedTasks.length > 0 || localCompletedEvents.length > 0 || localCompleteRecurringTasks.length > 0)
          && !localParentTask?.completed) &&
          <ListItemButton
            onClick={() => { setShowCompletedSubtasks(!showCompletedSubtasks); }}
            sx={{ paddingLeft: (localParentTaskId ? inheritedPadding + (isMobile ? 3 : 6) : 2) }} // TODO: make this mess clearer
          >
            <ListItemIcon sx={{ minWidth: isMobile ? 36 : 40 }}>
              {showCompletedSubtasks ?
                <KeyboardArrowDownIcon />
              :
                <KeyboardArrowRightIcon />
              }
            </ListItemIcon>
            <ListItemText secondary={`Show Completed`} />
          </ListItemButton>
        }

        {/* collapse that contains list of completed tasks */}
        <Collapse in={showCompletedSubtasks} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {/* complete events list */}
            { localCompletedEvents.map((event: Event) =>
              <EventItem
                key={event.id}
                eventId={event.id}
                parentTaskId={localParentTaskId}
                padding={inheritedPadding + 4}
              />
            )}
            {/* complete recurring tasks list */}
            { localCompleteRecurringTasks.map((task: RecurringTask) =>
              <TaskListRecurringItem
                key={task.id}
                recurringTaskId={task.id}
                parentTaskId={localParentTaskId}
                padding={inheritedPadding + 4}
              />
            )}
            {/* complete tasks list */}
            {localCompletedTasks.map((task: Task) =>
              <TaskItem
                key={task.id}
                taskId={task.id}
                parentTaskId={localParentTaskId}
                padding={inheritedPadding + 4}
              />
            )}
          </List>
        </Collapse>
      </List>

      {/* dialog for adding subtask */}
      { addTaskDialogStatus &&
        <TaskDialog
          onSave={closeAddDialog}
          onCancel={closeAddDialog}
          parentTaskId={localParentTaskId}
          taskId={null}
          addMode={true}
        /> }

      {/* dialog for adding event */}
      { addEventDialogStatus &&
        <EventDialog
          onSave={closeEventDialog}
          onCancel={closeEventDialog}
          parentTaskId={localParentTaskId}
          eventId={null}
          addMode={true}
        /> }

      {/* dialog for adding event */}
      { addRecurringTaskDialogStatus &&
        <RecurringTaskDialog
          onSave={closeAddRecurringDialog}
          onCancel={closeAddRecurringDialog}
          parentTaskId={localParentTaskId}
          recurringTaskId={null}
          addMode={true}
        /> }
    </Box>
  )
}
