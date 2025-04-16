import * as React from 'react';
import Box from '@mui/material/Box';
import { useNavigate } from 'react-router';
import { Alert, Button, Card, CardContent, CardHeader, Checkbox, Container, FormControlLabel, Grid, Snackbar, Tab, Tabs, TextField, Typography } from '@mui/material';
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

interface AuthDto {
  username: string;
  password: string;
  key?: string;
}

function AuthCard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [tab, setTab] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [showSnackbar, setShowSnackbar] = React.useState(false);
  const [usernameError, setUsernameError] = React.useState<string>('');
  const [passwordError, setPasswordError] = React.useState<string>('');
  const [TOSCheck, setTOSCheck] = React.useState(false);

  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [key, setKey] = React.useState('');
  
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
  };

  const handleUsernameChange = (event: any) => {
    setUsername(event.target.value);
  };

  const handlePasswordChange = (event:any) => {
    setPassword(event.target.value);
  };

  const submitForm = (e: any) => {
    e.preventDefault();
    setIsLoading(true);

    let validationFail: boolean = false;

    if (username.length < 4) {
      setUsernameError('Username must be longer than 4 characters!');
      setIsLoading(false);
      validationFail = true;
    } else {
      setUsernameError('');
    }

    if (password.length < 4) {
      setPasswordError('Password must be longer than 4 characters!');
      setIsLoading(false);
      validationFail = true;
    } else {
      setPasswordError('');
    }

    if (validationFail) { return; } // dont post if validation fails

    const postData: AuthDto = {
      username,
      password
    };

    if (tab === 1) { // register
      postData.key = key;
    }

    api.post(`auth/${tab === 0 ? 'login' : 'register'}`, postData)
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
          setKey('');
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
          indicatorColor="primary"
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
            error={!!usernameError}
            helperText={usernameError}
            id="outlined-required"
            label="Username"
          />
          <TextField
            value={password}
            onChange={handlePasswordChange}
            required
            fullWidth
            error={!!passwordError}
            helperText={passwordError}
            id="outlined-password-input"
            label="Password"
            type="password"
          />
          {tab === 1 && (
            <TextField
              value={key}
              onChange={(e) => setKey(e.target.value)}
              required
              fullWidth
              label="Alpha Tester Key"
            />
          )}
          {tab === 1 && (
            <FormControlLabel value={TOSCheck} onChange={(e, checked) => setTOSCheck(checked)} required control={<Checkbox />} label="I agree to the terms of service" />
          )}
          <Button
            type="submit"
            disabled={tab === 0 ? (!username || !password) : (!username || !password || !key || !TOSCheck)}
            fullWidth
            loading={isLoading}
            onClick={submitForm}
            variant="contained"
          >{tab === 0 ? 'Login' : 'Signup'}</Button>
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
    <Grid container sx={{ p: 4 }} spacing={4}>
      <Grid size={6}>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="calc(100vh - 64px)"
        >
          <AuthCard />
        </Box>
      </Grid>
      <Grid size={6}>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="calc(100vh - 64px)"
        >
          <Card sx={{ width: 500, p: 2 }}>
            <CardHeader
              title="Welcome to the Task Manager Alpha Test"
              subheader="Please register with your alpha test key, or login to continue."
            />
            <CardContent>
              <Typography>If you encounter any <span style={{ color: '#556cd6' }}>bugs</span>, please report them using the button located at the bottom right of your screen in the app.</Typography>
              <br />
              <Typography>Any and all <span style={{ color: '#556cd6' }}>suggestions, recommendations or ideas</span> are greatly apreciated. You can submit easily using the suggestion button found next to the bug report button.</Typography>
            </CardContent>
          </Card>
        </Box>
      </Grid>
    </Grid>
  )
}
