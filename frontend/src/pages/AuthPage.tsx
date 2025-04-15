import * as React from 'react';
import Box from '@mui/material/Box';
import { useNavigate } from 'react-router';
import { Alert, Button, Card, Checkbox, Container, FormControlLabel, Snackbar, Tab, Tabs, TextField } from '@mui/material';
import AppBar from '@mui/material/AppBar';

import { useAppDispatch } from '../store/hooks';
import { setToken } from '../store/authSlice';

import api from '../axios';

function a11yProps(index: number) {
  return {
    id: `full-width-tab-${index}`,
    'aria-controls': `full-width-tabpanel-${index}`,
  };
}

function FullWidthTabs() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [tab, setTab] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [showSnackbar, setShowSnackbar] = React.useState(false);

  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
  };

  const handleUsernameChange = (event: any) => {
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event:any) => {
    setPassword(event.target.value);
  };

  const submitForm = () => {
    setIsLoading(true);

    api.post(`auth/${tab === 0 ? 'login' : 'register'}`, {
      username,
      password
    })
      .then((res) => {
        const { data } = res;
        if (tab === 0) { // login
          // TODO: put checks in place for unexpected cases
          navigate('/app/#all');
          localStorage.setItem('jwtToken', data.access_token);
          dispatch(setToken(data.access_token));
        } else { // register
          setUsername('');
          setPassword('');
          setTab(0);
        }
      })
      .catch((err) => {
        setShowSnackbar(true);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  return (
    <Card sx={{ width: 500 }}>
      <AppBar position="static">
        <Tabs
          value={tab}
          onChange={handleTabChange}
          indicatorColor="secondary"
          textColor="inherit"
          variant="fullWidth"
          aria-label="full width tabs example"
        >
          <Tab label="Login" {...a11yProps(0)} />
          <Tab label="Signup" {...a11yProps(1)} />
        </Tabs>
      </AppBar>

      <Container sx={{ marginY: 3 }}>
        <Box
          component="form"
          noValidate
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            gap: 2,
          }}
          onSubmit={submitForm}
          autoComplete="off"
        >
          <TextField
            value={username}
            onChange={handleUsernameChange}
            required
            fullWidth
            id="outlined-required"
            label="Username"
          />
          <TextField
            value={password}
            onChange={handlePasswordChange}
            required
            fullWidth
            id="outlined-password-input"
            label="Password"
            type="password"
          />
          {tab === 1 && (
            <FormControlLabel required control={<Checkbox />} label="I agree to the terms of service" />
          )}
          <Button type="submit" disabled={!username || !password} fullWidth loading={isLoading} onClick={submitForm} variant="contained">{tab === 0 ? 'Login' : 'Signup'}</Button>
        </Box>

        <Snackbar
          open={showSnackbar}
          autoHideDuration={6000}
          onClose={() => { setShowSnackbar(false); }}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'center'
          }}
        >
          <Alert
            onClose={() => { setShowSnackbar(false); }}
            severity="error"
            variant="filled"
            sx={{ width: '100%' }}
          >
            Invalid Credentials!
          </Alert>
        </Snackbar>
      </Container>
    </Card>
  );
}

export default function AuthPage() {
  return (
   <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
    >
      <FullWidthTabs />
    </Box>
  )
}
