import * as React from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import BugReportIcon from '@mui/icons-material/BugReport';
import AddCommentIcon from '@mui/icons-material/AddComment';
import { Button, Collapse, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, ListSubheader, Menu, MenuItem, TextField, useMediaQuery, useTheme } from '@mui/material';
import { useNavigate } from 'react-router';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import Category from '../../interfaces/Category.interface';
import api from '../../axios';

import { useSelector } from 'react-redux';
import { createSelector } from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { createCategory, setSelectedCategory, deleteCategory, setCategories, updateCategory } from '../../store/categoriesSlice';
import { updateCategoryNameOfTasksByCategory, deleteTasksByCategory } from '../../store/tasksSlice';
import { deleteEventsByCategory, updateCategoryNameOfEventsByCategory } from '../../store/eventsSlice';
import { deleteRecurringTasksByCategory, updateCategoryNameOfRecurringTasksByCategory } from '../../store/recurringTaskSlice';

interface LayoutMenuProps {
  onClickCallback?: () => void;
}

// selector to get the currently selected category from the state
const selectCategoriesStore = (state: any) => state.categories;

const selectSelectedCategoryId = () => createSelector(
  [selectCategoriesStore],
  (categories) => categories.selectedCategoryId
);

const selectCategories = () => createSelector(
  [selectCategoriesStore],
  (categories) => categories.categories
);

export default function LayoutMenu(props: LayoutMenuProps) {
  const onClickCallback = props.onClickCallback;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();

  // redux
  const dispatch = useDispatch<AppDispatch>();
  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());
  const localCategories: Category[] = useSelector(selectCategories());

  const [ categoriesDropdownOpen, setCategoriesDropdownOpen ] = React.useState(false);
  const [ categoryMenuAnchorEl, setCategoryMenuAnchorEl ] = React.useState<null | HTMLElement>(null);

  const [ showAddCategoryDialog, setShowAddCategoryDialog ] = React.useState<boolean>(false);
  const [ addCategoryName, setAddCategoryName ] = React.useState<string>('');
  const [ addLoading, setAddLoading ] = React.useState<boolean>(false);

  const [ showRenameCategoryDialog, setShowRenameCategoryDialog ] = React.useState<boolean>(false);
  const [ renameCategoryName, setRenameCategoryName ] = React.useState<string>('');
  const [ renameLoading, setRenameLoading ] = React.useState<boolean>(false);

  const [ showConfirmDeleteDialog, setShowConfirmDeleteDialog ] = React.useState<boolean>(false);
  const [ confirmDeleteLoading, setConfirmDeleteLoading ] = React.useState<boolean>(false);
  
  // focused category is the category the user is clicking on (not the selected category)
  const [ focusedCategory, setFocusedCategory ] = React.useState<Category | null>(null);

  const linkToToDo = () => {
    if (onClickCallback) { onClickCallback(); }
    navigate('/app/todo');
  }
  const linkToDashboard = () => {
    if (onClickCallback) { onClickCallback(); }
    navigate('/app/dashboard');
  }

  const linkToBugReport = () => {
    if (onClickCallback) { onClickCallback(); }
    navigate('/app/bugreport');
  }

  const linkToFeedback = () => {
    if (onClickCallback) { onClickCallback(); }
    navigate('/app/feedback');
  }

  const linkToTaskByCategory = (categoryId: number | null) => {
    dispatch(setSelectedCategory(categoryId));

    // if the user is not on the tasks page, navigate there
    if (!window.location.href.includes('tasks')) {
      navigate('/app/tasks');
    }

    if (onClickCallback) { onClickCallback(); } // for mobile this callback allows for the drawer to hide
  }

  const handleCategoryMenuClick = (event: React.MouseEvent<HTMLButtonElement>, category: Category) => {
    event.stopPropagation();
    setCategoryMenuAnchorEl(event.currentTarget);
    setFocusedCategory(category);
  };

  const handleAddCategory = () => {
    setAddLoading(true);
    api.post(`/categories/create`, {
      name: addCategoryName
    })
      .then((res) => {
        const createdCategory = res.data;
        dispatch(createCategory(createdCategory));
        linkToTaskByCategory(createdCategory.id);
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setAddLoading(false);
        setShowAddCategoryDialog(false);
        setAddCategoryName('');
      })
  }

  const handleDeleteCategory = () => {
    setConfirmDeleteLoading(true);

    if (focusedCategory !== null) {
      api.delete(`/categories/delete/${focusedCategory.id}`)
        .then((res) => {
          console.log(res);

          dispatch(deleteCategory(focusedCategory.id));
          dispatch(deleteTasksByCategory(focusedCategory.id));
          dispatch(deleteEventsByCategory(focusedCategory.id));
          dispatch(deleteRecurringTasksByCategory(focusedCategory.id));
          setShowConfirmDeleteDialog(false);

          if (focusedCategory.id === localSelectedCategoryId) { // if the user was viewing the category being deleted
            linkToTaskByCategory(null);
          } else if (localSelectedCategoryId === null) {
            linkToTaskByCategory(localSelectedCategoryId);
          }
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setConfirmDeleteLoading(false);
        });
    } else {
      console.error('Cannot delete category with id NULL!');
      setConfirmDeleteLoading(false);
    }
  }

  const handleRenameCategory = () => {
    setRenameLoading(true);

    if (focusedCategory !== null) {
      api.put(`/categories/update/${focusedCategory.id}`, {
        name: renameCategoryName
      })
        .then((res) => {
          console.log(res);
          const updatedCategory: Category = res.data;
          dispatch(updateCategory(updatedCategory));
          dispatch(updateCategoryNameOfTasksByCategory(updatedCategory));
          dispatch(updateCategoryNameOfEventsByCategory(updatedCategory));
          dispatch(updateCategoryNameOfRecurringTasksByCategory(updatedCategory));
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setRenameLoading(false);
          setShowRenameCategoryDialog(false);
          setRenameCategoryName('');
        });
    }
  }

  React.useEffect(() => {
    api.get('/categories/get')
      .then((res) => {
        console.log(res);
        const { data } = res;
        dispatch(setCategories(data));
        dispatch(setSelectedCategory(null));
        
        if (localSelectedCategoryId) {
          setCategoriesDropdownOpen(true);
        }
      })
      .catch((err) => {
        console.log(err);
      })
  }, []);

  return (
    <Box sx={{ overflow: 'auto' }}>
      <List
        sx={{ background: isMobile ? theme.palette.background.default : '' }}
        subheader={
          <ListSubheader sx={{ background: isMobile ? theme.palette.background.default : '' }} component="div">
            Pages
          </ListSubheader>
        }
      >
        <ListItem disablePadding>
          <ListItemButton
            selected={window.location.href.includes('tasks') && localSelectedCategoryId === null}
            onClick={() => linkToTaskByCategory(null)}
            sx={{ pl: 2 }}
          >
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <FormatListBulletedIcon />
            </ListItemIcon>
            <ListItemText primary="Tasks" />

            <IconButton onClick={(e) => { e.stopPropagation(); setCategoriesDropdownOpen(!categoriesDropdownOpen); }}>
              {categoriesDropdownOpen ?
                <ExpandLess sx={{ minWidth: '24px' }}/>
              : <ExpandMore sx={{ minWidth: '24px' }}/>}
            </IconButton>
          </ListItemButton>
        </ListItem>
        <Collapse in={categoriesDropdownOpen} timeout="auto" unmountOnExit>
          <List
            component="div"
            disablePadding
          >
            {localCategories.map((category: Category) => (
              <ListItemButton
                key={category.id}
                onClick={() => linkToTaskByCategory(category.id)}
                sx={{ pl: 4 }}
                selected={window.location.href.includes('tasks') && localSelectedCategoryId === category.id}
              >
                <ListItemText sx={{ color: 'text.secondary' }} secondary={category.name} />
                <ListItemIcon sx={{ minWidth: '24px' }}>
                  <IconButton onClick={(e) => { handleCategoryMenuClick(e, category) }}>
                    <MoreVertIcon />
                  </IconButton>
                </ListItemIcon>
              </ListItemButton>
            ))}
            <ListItemButton
              sx={{ pl: 4 }}
              onClick={() => { setShowAddCategoryDialog(true); }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <AddIcon />
              </ListItemIcon>
              <ListItemText sx={{ color: 'text.secondary' }} secondary={`Add Category`} />
            </ListItemButton>
          </List>
          <Menu
            anchorEl={categoryMenuAnchorEl}
            open={Boolean(categoryMenuAnchorEl)}
            onClose={() => { setCategoryMenuAnchorEl(null); }}
          >
            <MenuItem onClick={() => { setCategoryMenuAnchorEl(null); setShowRenameCategoryDialog(true); setRenameCategoryName(focusedCategory?.name || '') }}>Rename</MenuItem>
            <MenuItem onClick={() => { setCategoryMenuAnchorEl(null); setShowConfirmDeleteDialog(true); }}>Delete</MenuItem>
          </Menu>
        </Collapse>

        <ListItem disablePadding>
          <ListItemButton
            selected={window.location.href.includes('todo')}
            onClick={linkToToDo}
            sx={{ pl: 2 }}
          >
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <ArrowForwardIcon />
            </ListItemIcon>
            <ListItemText primary="To Do" />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton
            selected={window.location.href.includes('dashboard')}
            onClick={linkToDashboard}
            sx={{ pl: 2 }}
          >
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <ShowChartIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>
        </ListItem>

        <ListSubheader component="div">
          Alpha Testers
        </ListSubheader>

        <ListItem disablePadding>
          <ListItemButton
            selected={window.location.href.includes('bugreport')}
            onClick={linkToBugReport}
            sx={{ pl: 2 }}
          >
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <BugReportIcon />
            </ListItemIcon>
            <ListItemText primary="Report Bug" />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton
            selected={window.location.href.includes('feedback')}
            onClick={linkToFeedback}
            sx={{ pl: 2 }}
          >
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <AddCommentIcon />
            </ListItemIcon>
            <ListItemText primary="Feedback" />
          </ListItemButton>
        </ListItem>
      </List>

      <Dialog
        open={showConfirmDeleteDialog}
        onClose={() => setShowConfirmDeleteDialog(false)}
      >
        <DialogTitle>
          Delete Category "{focusedCategory?.name}"?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deleting this category will delete all of it's tasks and their respective subtasks. This action cannot be undone!
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowConfirmDeleteDialog(false)}>Cancel</Button>
          <Button loading={confirmDeleteLoading} onClick={() => { handleDeleteCategory(); }} autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={showAddCategoryDialog}
        onClose={() => { setShowAddCategoryDialog(false); setAddCategoryName(''); }}
        slotProps={{
          paper: {
            component: 'form',
            onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
              event.preventDefault();
            },
          },
        }}
      >
        <DialogTitle>
          Add Category
        </DialogTitle>
        <DialogContent>
          <TextField
            sx={{ minWidth: 300 }}
            label="Category Name"
            value={addCategoryName}
            onChange={(e) => { setAddCategoryName(e.target.value); }}
            autoFocus
            required
            id="name"
            variant="standard"
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' onClick={() => { setShowAddCategoryDialog(false); setAddCategoryName(''); }}>Cancel</Button>
          <Button
            type='submit'
            variant='contained'
            loading={addLoading}
            onClick={() => { handleAddCategory(); }}
            disabled={addCategoryName.length < 1}
          >Add</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={showRenameCategoryDialog}
        onClose={() => { setShowRenameCategoryDialog(false); }}
        slotProps={{
          paper: {
            component: 'form',
            onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
              event.preventDefault();
            },
          },
        }}
      >
        <DialogTitle>
          Rename Category
        </DialogTitle>
        <DialogContent>
          <TextField
            sx={{ minWidth: 300 }}
            label="Category Name"
            value={renameCategoryName}
            onChange={(e) => { setRenameCategoryName(e.target.value); }}
            autoFocus
            required
            id="name"
            variant="standard"
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button variant='outlined' onClick={() => { setShowRenameCategoryDialog(false); }}>Cancel</Button>
          <Button
            variant='contained'
            type='submit'
            loading={renameLoading}
            disabled={renameCategoryName.length < 1}
            onClick={() => { handleRenameCategory(); }}
          >Rename</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

