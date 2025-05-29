import * as React from 'react';
import { LineChart } from '@mui/x-charts/LineChart';
import { Card, CardHeader } from '@mui/material';

export default function BasicLineChart() {
  return (
    <Card sx={{ p: 1 }} variant="outlined">
      <CardHeader
        subheader={"Open Items over Time"}
      />
      <LineChart
        xAxis={[{ data: [1, 2, 3, 5, 8, 10] }]}
        series={[
          {
            data: [2, 5.5, 2, 8.5, 1.5, 5],
          },
        ]}
        height={300}
      />
    </Card>
  );
}