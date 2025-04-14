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
import { Collapse, IconButton, ListSubheader, Menu, MenuItem } from '@mui/material';
import { useNavigate } from 'react-router';
import { Delete, ExpandLess, ExpandMore } from '@mui/icons-material';

export default function LayoutMenu() {
  const navigate = useNavigate();

  const [ taskCategoriesOpen, setTaskCategoriesOpen ] = React.useState(false);

  const categories = [ 'Personal', 'Work', 'Shopping and stuff' ];

  const linkToTasks = () => navigate('/app/');
  const linkToToDo = () => navigate('/app/todo');
  const linkToDashboard = () => navigate('/app/dashboard');

  const linkToTaskByCategory = (category: string) => {
    if (window.location.pathname === '/app/') {
      window.location.hash = category;
    } else {
      navigate(`/app/#${category}`);
    }
  }

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleCategoryMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  return (
    <Box sx={{ overflow: 'auto' }}>
      <List
        subheader={
          <ListSubheader component="div">
            Pages
          </ListSubheader>
        }
      >
        <ListItem disablePadding>
          <ListItemButton onClick={linkToTasks} sx={{ pl: 2 }}>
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
            {categories.map((name: string) => (
              <ListItemButton key={name} onClick={() => linkToTaskByCategory(name)} sx={{ pl: 4 }}>
                <ListItemText sx={{ color: 'text.secondary' }} secondary={name} />
                <ListItemIcon sx={{ minWidth: '24px' }}>
                  <IconButton onClick={handleCategoryMenuClick}>
                    <MoreVertIcon />
                  </IconButton>
                </ListItemIcon>
              </ListItemButton>
            ))}
            <ListItemButton
              sx={{ pl: 4 }}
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
            <MenuItem onClick={() => { setAnchorEl(null); }}>Rename</MenuItem>
            <MenuItem onClick={() => { setAnchorEl(null); }}>Delete</MenuItem>
          </Menu>
        </Collapse>

        <ListItem disablePadding>
          <ListItemButton onClick={linkToToDo} sx={{ pl: 2 }}>
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <ArrowForwardIcon />
            </ListItemIcon>
            <ListItemText primary="To Do" />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton onClick={linkToDashboard} sx={{ pl: 2 }}>
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <ShowChartIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  )
}

