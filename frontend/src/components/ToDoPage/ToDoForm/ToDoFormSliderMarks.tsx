import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { Mark } from '@mui/material/Slider/useSlider.types';

export const toDoFormEnergyMarks: Mark[] = [
  {
    value: 1,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">None</Typography>
        <Typography variant="caption" color="text.secondary">Can barely think</Typography>
      </Box>
    ),
  },
  {
    value: 2,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Low Energy</Typography>
        <Typography variant="caption" color="text.secondary">Low focus available</Typography>
      </Box>
    ),
  },
  {
    value: 3,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Slightly Off</Typography>
        <Typography variant="caption" color="text.secondary">Not fully there</Typography>
      </Box>
    ),
  },
  {
    value: 4,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Normal</Typography>
        <Typography variant="caption" color="text.secondary">Feeling good!</Typography>
      </Box>
    ),
  },
  {
    value: 5,
    label: (
      <Box textAlign="center">
        <Typography variant="body2" fontWeight="bold">Energized</Typography>
        <Typography variant="caption" color="text.secondary">On a roll!</Typography>
      </Box>
    ),
  },
];

export const toDoFormMobileEnergyMarks: Mark[] = [
  { value: 1, label: 'None' },
  { value: 2, label: 'Low' },
  { value: 3, label: 'Some' },
  { value: 4, label: 'Normal' },
  { value: 5, label: 'High' },
];

export const toDoFormTimeMarks: Mark[] = [
  { value: 1, label: '5m' },
  { value: 2, label: '15m' },
  { value: 3, label: '30m' },
  { value: 4, label: '1h' },
  { value: 5, label: '2h+' },
];