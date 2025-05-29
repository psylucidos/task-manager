import * as React from 'react';
// mui
import { Box, Card, CardHeader, Grid, Stack, Tooltip } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
import { selectAllTasks } from '../../store/selectors/taskSelectors';
// types
import Task from '../../interfaces/Task.interface';
import Event from '../../interfaces/Event.interface';
import { selectAllEvents } from '../../store/selectors/eventSelectors';
import RecurringTask from '../../interfaces/RecurringTask.interface';
import { selectAllRecurringTasks } from '../../store/selectors/recuringTaskSelectors';
import { Masonry } from '@mui/lab';

export default function CompletionsHeatmap() {
  const localTasks: Task[] = useSelector(selectAllTasks());
  const localEvents: Event[] = useSelector(selectAllEvents());
  const localRecurringTasks: RecurringTask[] = useSelector(selectAllRecurringTasks());

  const [ values, setValues ] = React.useState<number[][]>([]);

  React.useEffect(() => {
    let tempValues: number[][] = [];
    for (let i = 0; i < 52; i += 1) {
      tempValues.push([]);
      for (let n = 0; n < 7; n += 1) {
        tempValues[i].push(Math.round((0.1 + Math.random()*0.9) * 100) / 100);
      }
    }
    console.log(tempValues);
    setValues(tempValues);
  }, [])

  return (
    <Card sx={{ p: 1, height: '200px' }} variant="outlined">
      <CardHeader
        subheader={"Completions"}
      />
      <Box sx={{ width: '80%', minHeight: 300, px: 2 }}>
        <Grid container columns={52} spacing={0.5}>
          {values.map((valueArr, i) => (
            <Grid key={i} size={1}>
              <Stack spacing={0.5}>
                {valueArr.map((value, n) => (
                  <Box key={n} sx={{ m: 0, p: 0 }}>
                    <Tooltip
                      title={value}
                    >
                      <Box sx={{
                        backgroundColor: `rgb(85,108,214,${value})`,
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
        </Grid>
      </Box>
    </Card>
  );
}