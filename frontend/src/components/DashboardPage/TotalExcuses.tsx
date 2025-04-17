import * as React from 'react';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import api from '../../axios';
import { Skeleton } from '@mui/material';

export default function TotalExcuses() {
  const [ loading, setLoading ] = React.useState<boolean>(true);
  const [ numberOfExcuses, setNumberOfExcuses ] = React.useState<number>(0);

  React.useEffect(() => {
    api.get('/excuses/get')
      .then((res) => {
        console.log(res);
        const excuses = res.data;
        setNumberOfExcuses(excuses.length);
        setLoading(false);
      })
      .catch(console.log);
  }, [])

  return (
    <Card sx={{ width: '100%', m: 0, p: 2 }} variant="outlined">
      <Typography variant='h6'>Total Excuses: <span style={{ color: '#556cd6' }}>
        { loading ? 
          <Skeleton variant="text" width="40" sx={{ fontSize: '1rem' }} />
        : numberOfExcuses}
      </span></Typography>
    </Card>
  );
}