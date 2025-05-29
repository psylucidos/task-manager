import * as React from 'react';
// mui
import { Box, Card, CardHeader, Grid, Skeleton, Stack, Tooltip } from '@mui/material';
// dayjs
import dayjs from 'dayjs';
// components
import api from '../../axios';

interface HeatmapCompletionObject {
  date: string;
  opacity: number;
}

interface APICompletionObject {
  date: string;
  completions: number;
}

export default function CompletionsHeatmap() {
  const [ heatmapValues, setHeatmapValues ] = React.useState<HeatmapCompletionObject[][]>([]);

  React.useEffect(() => {
    const startDate = dayjs().startOf('day').subtract(1, 'year').startOf('week');
    const endDate = dayjs().startOf('day');

    api.post('/dashboard/completions', {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    })
      .then((res) => {
        console.log(res);
        const completionData = res.data;

        let highestCompletionsInDay = completionData.reduce((prevHighest: number, day: APICompletionObject) => {
          if (day.completions > prevHighest) {
            return day.completions;
          } else {
            return prevHighest;
          }
        }, 0);

        let tempValues: HeatmapCompletionObject[][] = [];

        for (let i = 0; i < completionData.length; i += 1) {
          const week = Math.floor(i / 7);
          const day = i % 7;
          if (day === 0) {
            tempValues.push([]);
          }
          tempValues[week][day] = {
            date: completionData[i].date,
            opacity: ((completionData[i].completions / highestCompletionsInDay) * 0.9) + 0.1
          }
        }
        
        setHeatmapValues(tempValues);
      })
  }, [])

  return (
    <Card sx={{ p: 1, height: '200px' }} variant="outlined">
      <CardHeader
        subheader={"Completions"}
      />
      <Box sx={{ width: '80%', minHeight: 300, px: 2 }}>
        <Grid container columns={53} spacing={0.5}>
          {(heatmapValues.length > 0) ? (
            <React.Fragment>
              {heatmapValues.map((valueArr, i) => (
                <Grid key={i} size={1}>
                  <Stack spacing={0.5}>
                    {valueArr.map((day: HeatmapCompletionObject, n) => (
                      <Box key={n} sx={{ m: 0, p: 0 }}>
                        <Tooltip
                          title={day.date}
                        >
                          <Box sx={{
                            backgroundColor: `rgb(85,108,214,${day.opacity})`,
                            minWidth: '100%',
                            width: '100%',
                            height: '0',
                            p: 0,
                            pb: '100%',
                            m: 0
                          }}></Box>
                        </Tooltip>
                      </Box>
                    ))}
                  </Stack>
                </Grid>
              ))}
            </React.Fragment>
          ) : (
            <React.Fragment>
              {Array.from({ length: 52 }).map((_, i) => (
                <Grid key={i} size={1}>
                  <Stack spacing={0.5}>
                    {Array.from({ length: 7 }).map((_, n) => (
                      <Skeleton
                        key={n}
                        variant='rectangular'
                        sx={{
                          minWidth: '100%',
                          width: '100%',
                          height: '0',
                          p: 0,
                          pb: '100%',
                          m: 0
                        }} 
                      ></Skeleton>
                    ))}
                  </Stack>
                </Grid>
              ))}
            </React.Fragment>
          )}
        </Grid>
      </Box>
    </Card>
  );
}