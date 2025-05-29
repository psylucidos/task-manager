import * as React from 'react';
// mui
import { Card, CardHeader } from '@mui/material';
// redux
import { useSelector } from 'react-redux';
import { selectAllEvents, selectUncompleteEvents } from '../../store/selectors/eventSelectors';
// types
import Event from '../../interfaces/Event.interface';

export default function TotalEvents() {
  const localEvents: Event[] = useSelector(selectAllEvents());
  const localUncompleteEvents: Event[] = useSelector(selectUncompleteEvents());

  const percentageCompleted = Math.round((localUncompleteEvents.length / localEvents.length) * 1000) / 10;

  return (
    <Card sx={{ p: 2 }} variant="outlined">
      <CardHeader
        title={`Total Tasks: ${localEvents.length}`}
        subheader={`Of which ${localUncompleteEvents.length} (${percentageCompleted}%) uncomplete`}
      />
    </Card>
  );
}