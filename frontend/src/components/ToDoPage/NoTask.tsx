import * as React from 'react';
import {
  Card,
  Box,
  Typography,
  Slider,
  Button,
  Container,
  Divider
} from '@mui/material';
import api from '../../axios';
import Task from '../../interfaces/Task.interface';

import LiquorIcon from '@mui/icons-material/Liquor';

export default function NoTask() {
  return (
    <Box
      display="flex"
      justifyContent="center"
      minHeight="calc(100vh - 112px)"
    >
      <Container
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <Box width="100%">
          <Typography textAlign="center"><LiquorIcon color="primary" fontSize="large"/></Typography>
          <Typography variant="h6" textAlign="center">No Task To Do!</Typography>
        </Box>
      </Container>
    </Box>
  );
}
