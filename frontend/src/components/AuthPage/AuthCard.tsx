import * as React from 'react';
import Box from '@mui/material/Box';
import { useNavigate } from 'react-router';
import { Alert, Button, Card, Checkbox, Container, FormControlLabel, Snackbar, Tab, Tabs, TextField, Typography } from '@mui/material';
import AppBar from '@mui/material/AppBar';

import { useAppDispatch } from '../../store/hooks';
import { setToken } from '../../store/authSlice';

import api from '../../axios';

function a11yProps(index: number) {
  return {
    id: `full-width-tab-${index}`,
    'aria-controls': `full-width-tabpanel-${index}`,
  };
}

interface AuthDto {
  email: string;
  password: string;
  key?: string;
}

export default function AuthCard() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [tab, setTab] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [showSnackbar, setShowSnackbar] = React.useState(false);
  const [showEmailConfirmationNotice, setShowEmailConfirmationNotice] = React.useState(false);

  // form state
  const [email, setEmail] = React.useState('');
  const [emailError, setEmailError] = React.useState<string>('');

  const [password, setPassword] = React.useState('');
  const [passwordError, setPasswordError] = React.useState<string>('');

  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [confirmPasswordError, setConfirmPasswordError] = React.useState<string>('');

  const [TOSCheck, setTOSCheck] = React.useState(false);
  const [key, setKey] = React.useState('');
  
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
  };

  const handleEmailChange = (event: any) => {
    setEmail(event.target.value);
  };

  const handlePasswordChange = (event:any) => {
    setPassword(event.target.value);
  };

  const handleConfirmPasswordChange = (event:any) => {
    setConfirmPassword(event.target.value);
  };

  const submitForm = (e: any) => {
    e.preventDefault();
    setIsLoading(true);

    let validationFail: boolean = false;

    if (!email.includes('@') && !email.includes('.') && email.length < 6) {
      setEmailError('Must be a valid email!');
      setIsLoading(false);
      validationFail = true;
    } else {
      setEmailError('');
    }

    if (password.length < 4) {
      setPasswordError('Password must be longer than 4 characters!');
      setIsLoading(false);
      validationFail = true;
    } else {
      setPasswordError('');
    }

    if (tab === 1 && confirmPassword !== password) {
      setConfirmPasswordError('Passwords must match!');
      setIsLoading(false);
      validationFail = true;
    } else {
      setConfirmPasswordError('');
    }

    if (validationFail) { return; } // dont post if validation fails

    const postData: AuthDto = {
      email,
      password
    };

    if (tab === 1) { // register
      postData.key = key;
    }

    api.post(`auth/${tab === 0 ? 'login' : 'register'}`, postData)
      .then((res) => {
        const { data } = res;
        if (tab === 0) { // login
          localStorage.setItem('jwtToken', data.access_token);
          dispatch(setToken(data.access_token));
          navigate('/app/');
        } else { // register
          setEmail('');
          setPassword('');
          setKey('');
          setShowEmailConfirmationNotice(true);
        }
      })
      .catch((err) => {
        if (err.response?.data?.message === 'Email already registered!') {
          setEmailError('Email already in use!');
        } else {
          setShowSnackbar(true);
        }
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
          <Tab
            disabled={showEmailConfirmationNotice}
            label="Login"
            {...a11yProps(0)}
          />
          <Tab
            disabled={showEmailConfirmationNotice}
            label="Signup"
            {...a11yProps(1)}
          />
        </Tabs>
      </AppBar>

      <Container sx={{ marginY: 3 }}>
        { showEmailConfirmationNotice ?
          <React.Fragment>
            <Typography variant="h6">Thank You for Signing Up!</Typography>
            <Typography>Please check your inbox to verify your email.</Typography>
          </React.Fragment>
        :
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
              value={email}
              onChange={handleEmailChange}
              required
              fullWidth
              error={!!emailError}
              helperText={emailError}
              id="outlined-required"
              label="Email"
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
              <React.Fragment>
                <TextField
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  required
                  fullWidth
                  error={!!confirmPasswordError}
                  helperText={confirmPasswordError}
                  id="outlined-password-input"
                  label="Confirm Password"
                  type="password"
                />
                <TextField
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  required
                  fullWidth
                  label="Alpha Tester Key"
                />
                <FormControlLabel value={TOSCheck} onChange={(e, checked) => setTOSCheck(checked)} required control={<Checkbox />} label="I agree to the terms of service" />
              </React.Fragment>
            )}
            <Button
              type="submit"
              disabled={tab === 0 ? (!email || !password) : (!email || !password || !key || !TOSCheck)}
              fullWidth
              loading={isLoading}
              onClick={submitForm}
              variant="contained"
            >{tab === 0 ? 'Login' : 'Signup'}</Button>
          </Box>
        }
        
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