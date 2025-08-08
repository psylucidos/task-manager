import * as React from 'react';
// mui
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  MenuItem,
  Select,
  TextField,
  Typography
} from '@mui/material';
// icons
import CheckIcon from '@mui/icons-material/Check';
// axios
import api from '../../axios';

const timezones: string[] = Intl.supportedValuesOf("timeZone");

export default function SettingsPage() {
  const [ timezone, setTimezone ] = React.useState('Australia/Sydney');
  const [ email, setEmail ] = React.useState('');

  const updateTimezone = () => {
    api
      .post('/users/timezone', { timezone })
      .then((res) => {
        console.log(res);
      })
      .catch(console.error);
  }

  const resetPassword = () => {
    api
      .post('/users/resetpw', { email })
      .then((res) => {
        console.log(res);
      })
      .catch(console.error);
  }

  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="calc(100vh - 112px)"
    >
      <Card sx={{ width: '100%', m: 0, p: 2 }} variant="outlined">
        <CardHeader 
          title="Settings"
        />
        <Divider />
        <CardContent>
          <Typography variant="subtitle1">Reset Password</Typography>
          <Grid sx={{ width: '100%' }} container spacing={2}>
            <Grid size={8}>
              <TextField
                label="Email"
                variant="standard"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); }}
                fullWidth
                sx={{ paddingBottom: 2 }}
              />
            </Grid>
            <Grid size={4}>
              <Button
                fullWidth
                sx={{ mt: 1 }}
                variant="outlined"
                onClick={resetPassword}
              >
                Reset
              </Button>
            </Grid>
          </Grid>

          <Typography variant="subtitle1">Timezone</Typography>
          <Grid sx={{ width: '100%' }} container spacing={2}>
            <Grid size={8}>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={timezone}
                label="Timezone"
                variant="standard"
                sx={{ p: 1 }}
                fullWidth
                onChange={(newTimezone) => { setTimezone(newTimezone.target.value); }}
              >
                { timezones.map((currentTimezone, i) => (
                  <MenuItem key={i} value={currentTimezone}>{currentTimezone}</MenuItem>
                ))}
              </Select>
            </Grid>
            <Grid size={4}>
              <Button
                fullWidth
                sx={{ mt: 1 }}
                onClick={updateTimezone}
                variant="outlined"
              >
                Update
              </Button>
            </Grid>
          </Grid>

          <Typography sx={{ mt: 2, mb: 1 }} variant="subtitle1">Subscription</Typography>
          <Card variant="outlined">
            <CardHeader
              avatar={<CheckIcon color="primary" />}
              title="Alpha Tester Subscription"
              subheader="$0/Month"
              action={<Button sx={{ m: 1 }} variant="outlined" disabled>End Subscription</Button>}
            />
          </Card>
        </CardContent>
      </Card>
    </Box>
  );
}
