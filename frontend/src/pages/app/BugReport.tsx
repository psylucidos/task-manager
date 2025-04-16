import { Box, Button, Card, CardContent, CardHeader, Divider, TextField, Typography } from '@mui/material';
import * as React from 'react';

export default function BugReportPage() {
  const [ textContent, setTextContent ] = React.useState<string>('');
  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="calc(100vh - 112px)"
    >
      <Card sx={{ width: '100%', m: 0, p: 2 }} variant="outlined">
        <CardHeader 
          title="Bug Report"
          subheader="Helps fix issues by letting us know what happend."
        />
        <Divider />
        <CardContent>
          <TextField
            label="Please Describe What Happened"
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            sx={{ paddingBottom: 2 }}
            multiline
            rows={6}
            fullWidth
          />
          <Button
            fullWidth
            variant='contained'
          >
            Submit
          </Button>
          <Typography sx={{ mt: 2}} variant="body2">By reporting bugs and issues you encounter, it allows us to know where we need to make improvements. We do our best to resolve all reported issues as quickly as possible. This app is still in the early stages of testing, issues are anticipated. We appreciate your feedback!</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
