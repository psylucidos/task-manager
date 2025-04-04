import * as React from 'react';
import Box from '@mui/material/Box';
import { useNavigate } from 'react-router';
import { Button, Card, Checkbox, Container, FormControlLabel, Tab, Tabs, TextField } from '@mui/material';
import AppBar from '@mui/material/AppBar';

function a11yProps(index: number) {
  return {
    id: `full-width-tab-${index}`,
    'aria-controls': `full-width-tabpanel-${index}`,
  };
}

function FullWidthTabs() {
  const navigate = useNavigate();

  const [tab, setTab] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);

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
    console.log('login');
    console.log(username, password);
    // TODO: implement auth logic
    setIsLoading(true);
    navigate('/tasks');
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
          <Button fullWidth loading={isLoading} onClick={submitForm} variant="contained">{tab === 0 ? 'Login' : 'Signup'}</Button>
        </Box>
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
