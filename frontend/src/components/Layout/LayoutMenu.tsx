import * as React from 'react';
// mui
import {
  Box,
  Collapse,
  IconButton,
  List,
  ListSubheader,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme
} from '@mui/material';
// icons
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import BugReportIcon from '@mui/icons-material/BugReport';
import AddCommentIcon from '@mui/icons-material/AddComment';
// router
import { useNavigate } from 'react-router';
// redux
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { selectSelectedCategoryId, selectAllCategories } from '../../store/selectors/categorySelectors';
import { setSelectedCategory, setCategories } from '../../store/slices/categoriesSlice';
// types
import Category from '../../interfaces/Category.interface';
// axios
import api from '../../axios';
// components
import RenameCategoryDialog from './RenameCategoryDialog';
import AddCategoryDialog from './AddCategoryDialog';
import DeleteCategoryDialog from './DeleteCategoryDialog';

interface LayoutMenuProps {
  onClickCallback?: () => void; // for mobile to close the drawer
}

export default function LayoutMenu(props: LayoutMenuProps) {
  // props
  const onClickCallback = props.onClickCallback;

  // hooks
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();

  // redux
  const dispatch = useDispatch<AppDispatch>();
  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());
  const localCategories: Category[] = useSelector(selectAllCategories());

  // local state
  const [ categoriesDropdownOpen, setCategoriesDropdownOpen ] = React.useState(false);
  const [ categoryMenuAnchorEl, setCategoryMenuAnchorEl ] = React.useState<null | HTMLElement>(null);

  // dialog states
  const [ showAddCategoryDialog, setShowAddCategoryDialog ] = React.useState<boolean>(false);
  const [ showRenameCategoryDialog, setShowRenameCategoryDialog ] = React.useState<boolean>(false);
  const [ showConfirmCategoryDeleteDialog, setShowConfirmCategoryDeleteDialog ] = React.useState<boolean>(false);
  
  // focused category is the category the user is clicking on (not the selected category)
  const [ focusedCategory, setFocusedCategory ] = React.useState<Category | null>(null);

  // navigate functions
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
  const linkToTasksByCategory = (categoryId: number | null) => {
    dispatch(setSelectedCategory(categoryId));

    // if the user is not on the tasks page, navigate there
    if (!window.location.href.includes('tasks')) {
      navigate('/app/tasks');
    }

    if (onClickCallback) { onClickCallback(); }
  }
  // when the user clicks on a task category
  const handleCategoryDropdownButtonClick = (event: React.MouseEvent<HTMLButtonElement>, category: Category) => {
    event.stopPropagation();
    setCategoryMenuAnchorEl(event.currentTarget);
    setFocusedCategory(category);
  };

  React.useEffect(() => {
    // fetch categories when mounted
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
            onClick={() => linkToTasksByCategory(null)}
            sx={{ pl: 2 }}
          >
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <FormatListBulletedIcon />
            </ListItemIcon>
            <ListItemText primary="Tasks" />

            <IconButton onClick={(e) => { e.stopPropagation(); setCategoriesDropdownOpen(!categoriesDropdownOpen); }}>
              {categoriesDropdownOpen ?
                <ExpandLessIcon sx={{ minWidth: '24px' }}/>
              : <ExpandMoreIcon sx={{ minWidth: '24px' }}/>}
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
                onClick={() => linkToTasksByCategory(category.id)}
                sx={{ pl: 4 }}
                selected={window.location.href.includes('tasks') && localSelectedCategoryId === category.id}
              >
                <ListItemText sx={{ color: 'text.secondary' }} secondary={category.name} />
                <ListItemIcon sx={{ minWidth: '24px' }}>
                  <IconButton onClick={(e) => { handleCategoryDropdownButtonClick(e, category) }}>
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
            <MenuItem onClick={() => { setCategoryMenuAnchorEl(null); setShowRenameCategoryDialog(true); }}>Rename</MenuItem>
            <MenuItem onClick={() => { setCategoryMenuAnchorEl(null); setShowConfirmCategoryDeleteDialog(true); }}>Delete</MenuItem>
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

      { showConfirmCategoryDeleteDialog && (
        <DeleteCategoryDialog
          focusedCategory={focusedCategory}
          onClose={() => { setShowConfirmCategoryDeleteDialog(false); }}
          onDelete={(id) => { linkToTasksByCategory(id); }}
        />
      )}

      { showAddCategoryDialog && (
        <AddCategoryDialog
          onClose={() => { setShowAddCategoryDialog(false); }}
          onSave={(id) => { setShowAddCategoryDialog(false); linkToTasksByCategory(id); }}
        />
      )}

      { showRenameCategoryDialog && (
        <RenameCategoryDialog
          focusedCategory={focusedCategory}
          onClose={() => { setShowRenameCategoryDialog(false); }}
        />
      )}
    </Box>
  )
}

