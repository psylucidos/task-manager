import * as React from 'react';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import { Collapse, ListSubheader } from '@mui/material';
import { useNavigate } from 'react-router';
import { ExpandLess, ExpandMore } from '@mui/icons-material';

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

  return (
    <Box sx={{ overflow: 'auto' }}>
      <List
        subheader={
          <ListSubheader component="div">
            Pages
          </ListSubheader>
        }
      >
        <ListItem dense disablePadding>
          <ListItemButton onClick={linkToTasks} sx={{ pl: 2 }}>
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <FormatListBulletedIcon />
            </ListItemIcon>
            <ListItemText primary="Tasks" />
            {taskCategoriesOpen ?
              <ExpandLess onClick={(e) => { e.stopPropagation(); setTaskCategoriesOpen(false); }}/>
            : <ExpandMore onClick={(e) => { e.stopPropagation(); setTaskCategoriesOpen(true); }}/>}
          </ListItemButton>
        </ListItem>
        <Collapse in={taskCategoriesOpen} timeout="auto" unmountOnExit>
          <List
            dense
            component="div"
            disablePadding
          >
            {categories.map((name: string) => (
              <ListItemButton key={name} onClick={() => linkToTaskByCategory(name)} sx={{ pl: 4 }}>
                <ListItemText primary={name} />
              </ListItemButton>
            ))}
          </List>
        </Collapse>

        <ListItem dense disablePadding>
          <ListItemButton onClick={linkToToDo} sx={{ pl: 2 }}>
            <ListItemIcon sx={{ minWidth: '40px' }}>
              <ArrowForwardIcon />
            </ListItemIcon>
            <ListItemText primary="To Do" />
          </ListItemButton>
        </ListItem>

        <ListItem dense disablePadding>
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

