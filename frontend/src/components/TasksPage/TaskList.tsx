import * as React from 'react';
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
} from '@mui/material';

import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import AddIcon from '@mui/icons-material/Add';

import Task from '../../interfaces/Task.interface';
import { useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';

import TaskDialog from './TaskDialog';
import TaskListItem from './TaskListItem';

// selector to get the tasks list from the state
const selectTasks = (state: any) => state.tasks;

// memoized selector to find a task by its ID
const selectTaskById = (id: number) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.find((task: Task) => task.id === id)
  }
);

// memoized selector to find tasks by parentId
const selectTasksByParentId = (parentTaskId: number | null) => createSelector(
  [selectTasks],
  (tasks) => {
    return tasks.normalizedTasks.filter((task: Task) => task.parentTaskId === parentTaskId)
  }
);

// selector to get the currently selected category from the state
const selectCategories = (state: any) => state.categories;

const selectSelectedCategoryId = () => createSelector(
  [selectCategories],
  (categories) => categories.selectedCategoryId
);

const emptyTaskData: Task = {
  id: 0,
  title: '',
  description: '',
  energy: 4,
  time: 2,
  priority: 4,
  dueDate: null,
  parentTaskId: null,
  categoryId: null,
  completed: false,
  touchDate: '',
  subtaskIds: []
}

interface TaskListProps {
  padding: number;
  parentTaskId: number | null;
}

export default function TaskList(props: TaskListProps) {
  const inheritedPadding: number = props.padding;
  const localParentTaskId: number | null = props.parentTaskId;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // get tasks from Redux store
  const localTasks = useSelector(selectTasksByParentId(localParentTaskId));
  const localParentTask: Task | null = localParentTaskId ? useSelector(selectTaskById(localParentTaskId)) : null;
  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());

  // local state for managing whether completed subtasks are shown, set to true if the parent task is completed
  const [ showCompletedSubtasks, setShowCompletedSubtasks ] = React.useState<boolean>(localParentTask ? localParentTask.completed : false);

  // add task dialog
  const [ addTaskDialogStatus, setAddTaskDialogStatus ] = React.useState(false);

  const openAddDialog = () => setAddTaskDialogStatus(true);
  const closeAddDialog = () => setAddTaskDialogStatus(false);

  return (
    <Box>
      <List
        component="div"
        disablePadding
        subheader={ localParentTaskId === null &&
          <ListSubheader component="div" id="nested-list-subheader">
            Tasks redux cat: {localSelectedCategoryId}
          </ListSubheader>
        }
      >
        { // list of uncompleted tasks
          localTasks.filter((task: Task) => {
            return task.parentTaskId === localParentTaskId && task.completed === false;
          }).map((task: Task) =>
            <TaskListItem
              key={task.id}
              taskId={task.id}
              parentTaskId={localParentTaskId}
              padding={inheritedPadding + 4}
            />
          )
        }

        { // show add subtask button if parent is not completed
          !localParentTask?.completed ?
            <ListItemButton
              onClick={openAddDialog}
              sx={{ paddingLeft: isMobile ? (inheritedPadding + 5) / 2 : inheritedPadding + 5 }}
            >
              <ListItemIcon sx={{ minWidth: isMobile ? 36 : 40 }}>
                <AddIcon />
              </ListItemIcon>
              <ListItemText secondary={`Add ${localParentTaskId === null ? 'Task' : 'Subtask'}`} />
            </ListItemButton>
          :
            ''
        }

        { // completed task dropdown
          localTasks.filter((task: Task) => {
            return task.parentTaskId === localParentTaskId && task.completed === true
          }).length > 0 && !localParentTask?.completed ? 
            <ListItemButton
              onClick={() => { setShowCompletedSubtasks(!showCompletedSubtasks); }}
              sx={{ paddingLeft: isMobile ? (inheritedPadding + 5) / 2 : inheritedPadding + 5 }}
            >
              <ListItemIcon sx={{ minWidth: isMobile ? 36 : 40 }}>
                {showCompletedSubtasks ?
                  <KeyboardArrowDownIcon />
                : 
                  <KeyboardArrowRightIcon />
                }
              </ListItemIcon>
              <ListItemText secondary={`Show Completed ${localParentTaskId === null ? 'Tasks' : 'Subtasks'}`} />
            </ListItemButton>
          :
            ''
        }

        {/* collapse that contains list of completed tasks */}
        <Collapse in={showCompletedSubtasks} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {localTasks.filter((task: Task) => {
              return task.parentTaskId === localParentTaskId && task.completed === true
            }).map((task: Task) =>
              <TaskListItem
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
      { addTaskDialogStatus ?
        <TaskDialog
          originalTaskData={emptyTaskData}
          categoryId={localSelectedCategoryId}
          onSave={closeAddDialog}
          onCancel={closeAddDialog}
          parentTaskId={localParentTaskId}
          addMode={true}
        /> : '' }
    </Box>
  )
}
