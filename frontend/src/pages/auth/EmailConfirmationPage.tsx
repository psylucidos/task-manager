import * as React from 'react';
import Box from '@mui/material/Box';
import { useNavigate, useSearchParams } from 'react-router'; // <-- NOTE: use 'react-router-dom', not 'react-router'
import { Alert, Button, Card, CardContent, CardHeader, Checkbox, Container, FormControlLabel, Grid, Snackbar, Tab, Tabs, TextField, Typography } from '@mui/material';
import { useAppDispatch } from '../../store/hooks';
import { setToken } from '../../store/authSlice';
import api from '../../axios';

export default function EmailConfirmationPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  
  const [searchParams] = useSearchParams();
  const [ isLoading, setIsLoading ] = React.useState(false);
  const token = searchParams.get('token');

  const handleContinueButtonClick = (e: any) => {
    e.preventDefault();
    setIsLoading(true);
    if (token) {
      api.get(`/auth/confirm?token=${token}`)
        .then((res) => {
          console.log(res);
          setIsLoading(false);
          navigate('/auth');
        })
        .catch(console.log)
        .finally();
    }
  }

  return (
    <Grid container sx={{ p: 4 }} spacing={4}>
      <Grid size={12}>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="calc(100vh - 64px)"
        >
          <Card sx={{ width: 500, p: 3 }}>
            <Typography variant='h6'>Thank you for Verifying your Email!</Typography>
            <Typography>Please click the button below to be taken to the login.</Typography>
            <br />
            <Button loading={isLoading} fullWidth variant='contained' onClick={handleContinueButtonClick}>Continue</Button>
          </Card>
        </Box>
      </Grid>
    </Grid>
  )
}
