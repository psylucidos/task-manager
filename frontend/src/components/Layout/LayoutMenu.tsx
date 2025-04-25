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
import { useLocation, useNavigate } from 'react-router';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { createCategory, deleteCategory, setCategories, updateCategory } from '../../store/categoriesSlice';
import Category from '../../interfaces/Category.interface';
import api from '../../axios';

function useHashAwareLocation() {
  const location = useLocation();
  const [ hash, setHash ] = React.useState(() => window.location.hash);

  React.useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash);
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return { ...location, hash };
}

interface LayoutMenuProps {
  onClickCallback?: () => void;
}

export default function LayoutMenu(props: LayoutMenuProps) {
  const onClickCallback = props.onClickCallback;

  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();

  const { pathname, hash } = useHashAwareLocation();
  const [ highlightedCategoryId, setHighlightedCategoryId] = React.useState<number | null>(null);

  const [ taskCategoriesOpen, setTaskCategoriesOpen ] = React.useState(false);
  const [ anchorEl, setAnchorEl ] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const [ showAddCategoryDialog, setShowAddCategoryDialog ] = React.useState<boolean>(false);
  const [ showRenameCategoryDialog, setShowRenameCategoryDialog ] = React.useState<boolean>(false);
  const [ showConfirmDeleteDialog, setShowConfirmDeleteDialog ] = React.useState<boolean>(false);
  const [ confirmDeleteLoading, setConfirmDeleteLoading ] = React.useState<boolean>(false);
  const [ addLoading, setAddLoading ] = React.useState<boolean>(false);
  const [ renameLoading, setRenameLoading ] = React.useState<boolean>(false);
  const [ focusedCategory, setFocusedCategory ] = React.useState<Category | null>(null);
  const [ addCategoryName, setAddCategoryName ] = React.useState<string>('');
  const [ renameCategoryName, setRenameCategoryName ] = React.useState<string>('');

  const [ localCategories, setLocalCategories ] = React.useState<Category[]>([]);

  const linkToToDo = () => {
    setHighlightedCategoryId(null);
    if (onClickCallback) { onClickCallback(); }
    navigate('/app/todo');
  }
  const linkToDashboard = () => {
    setHighlightedCategoryId(null);
    if (onClickCallback) { onClickCallback(); }
    navigate('/app/dashboard');
  }

  const linkToBugReport = () => {
    setHighlightedCategoryId(null);
    if (onClickCallback) { onClickCallback(); }
    navigate('/app/bugreport');
  }

  const linkToFeedback = () => {
    setHighlightedCategoryId(null);
    if (onClickCallback) { onClickCallback(); }
    navigate('/app/feedback');
  }

  const linkToTaskByCategory = (categoryId: number | null | string) => {
    if (onClickCallback) { onClickCallback(); }
    if (categoryId === 'refresh') {
      window.location.hash = 'refresh';
    } else {
      setHighlightedCategoryId(categoryId as number | null);
      if (window.location.pathname.includes('/tasks')) {
        window.location.hash = categoryId === null ? 'all' : String(categoryId);
      } else {
        navigate(`/app/tasks#${categoryId === null ? 'all' : categoryId}`);
      }
    }
  }

  const handleCategoryMenuClick = (event: React.MouseEvent<HTMLButtonElement>, category: Category) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setFocusedCategory(category);
  };

  const handleAddCategory = () => {
    setAddLoading(true);
    api.post(`/categories/create`, {
      name: addCategoryName
    })
      .then((res) => {
        const createdCategory = res.data;
        setLocalCategories([...localCategories, createdCategory]);
        dispatch(createCategory(createdCategory));

        // sometimes the categories have no yet been set when the list changes, causing freezing, timeout prevents this
        setTimeout(() => {
          linkToTaskByCategory(createdCategory.id);
        }, 100);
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
          setLocalCategories(localCategories.filter((category: Category) => category.id !== focusedCategory.id));
          dispatch(deleteCategory(focusedCategory.id));
          setShowConfirmDeleteDialog(false);
          const currentlySelectedCategoryId: number | null = Number(hash.split('#')[1]) || null;

          if (focusedCategory.id === currentlySelectedCategoryId) {
            // sometimes the categories have no yet been set when the list changes, causing freezing, timeout prevents this
            setTimeout(() => {
              linkToTaskByCategory(null);
            }, 100);
          } else if (currentlySelectedCategoryId === null) {
            // force a reload if viewing all tasks page to ensure tasks of the category are deleted
            setTimeout(() => {
              linkToTaskByCategory('refresh');
            }, 100);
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
          const updatedCategory = res.data;
          setLocalCategories(localCategories.map((category: Category) => {
            if (category.id === focusedCategory.id) {
              return updatedCategory;
            } else {
              return category;
            }
          }));
          dispatch(updateCategory(updatedCategory));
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
        setLocalCategories(data);
        dispatch(setCategories(data));
        
        const currentlySelectedCategoryId: number | null = Number(hash.split('#')[1]) || null;
        setHighlightedCategoryId(currentlySelectedCategoryId);
        if (currentlySelectedCategoryId) {
          setTaskCategoriesOpen(true);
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
            selected={pathname.includes('tasks') && highlightedCategoryId === null}
            onClick={() => linkToTaskByCategory(null)}
            sx={{ pl: 2 }}
          >
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <FormatListBulletedIcon />
            </ListItemIcon>
            <ListItemText primary="Tasks" />

            <IconButton onClick={(e) => { e.stopPropagation(); setTaskCategoriesOpen(!taskCategoriesOpen); }}>
              {taskCategoriesOpen ?
                <ExpandLess sx={{ minWidth: '24px' }}/>
              : <ExpandMore sx={{ minWidth: '24px' }}/>}
            </IconButton>
          </ListItemButton>
        </ListItem>
        <Collapse in={taskCategoriesOpen} timeout="auto" unmountOnExit>
          <List
            component="div"
            disablePadding
          >
            {localCategories.map((category: Category) => (
              <ListItemButton
                key={category.id}
                onClick={() => linkToTaskByCategory(category.id)}
                sx={{ pl: 4 }}
                selected={highlightedCategoryId === category.id}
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
            anchorEl={anchorEl}
            open={open}
            onClose={() => { setAnchorEl(null); }}
          >
            <MenuItem onClick={() => { setAnchorEl(null); setShowRenameCategoryDialog(true); setRenameCategoryName(focusedCategory?.name || '') }}>Rename</MenuItem>
            <MenuItem onClick={() => { setAnchorEl(null); setShowConfirmDeleteDialog(true); }}>Delete</MenuItem>
          </Menu>
        </Collapse>

        <ListItem disablePadding>
          <ListItemButton
            selected={pathname.includes('todo')}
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
            selected={pathname.includes('dashboard')}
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
            selected={pathname.includes('bugreport')}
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
            selected={pathname.includes('feedback')}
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

