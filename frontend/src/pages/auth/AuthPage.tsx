import * as React from 'react';
import Box from '@mui/material/Box';
import { Card, CardContent, CardHeader, Grid, Typography } from '@mui/material';

import AuthCard from '../../components/AuthPage/AuthCard';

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
              title="Welcome to the Task Manager Alpha"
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
