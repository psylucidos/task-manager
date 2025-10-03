import api from '@/axios';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  View, 
} from 'react-native';
import {
  Text,
  List,
  IconButton,
  Icon
} from 'react-native-paper';
import { useDispatch } from 'react-redux';
// dayjs
import dayjs, { locale } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// redux
import { useSelector } from 'react-redux';
import { selectTaskById, selectTasksByParentId } from '../../redux/selectors/taskSelectors';
import { selectRecurringTasksByParentId } from '../../redux/selectors/recuringTaskSelectors';
import { selectEventById, selectEventsByParentId } from '../../redux/selectors/eventSelectors';
// types
import Task from '../../types/Task.interface';
import Event from '../../types/Event.interface';
import RecurringTask from '../../types/RecurringTask.interface';
import ItemsList from './ItemList';

interface EventItemProps {
  padding: number;
  parentTaskId: number | null;
  eventId: number;
  showProject?: boolean;
}

export default function EventItem(props: EventItemProps) {
  const dispatch = useDispatch();
  const router = useRouter();

  // props
  const eventId: number = props.eventId;
  const inheritedPadding: number = props.padding;
  const parentTaskId: number | null = props.parentTaskId;
  const showProject = props.showProject || false;

  // redux
  const localEvent: Event = useSelector(selectEventById(eventId)) as Event;

  // local state
  const [ editEventDialogStatus, setEditEventDialogStatus ] = React.useState(false);
  const [ itemIsHovered, setItemIsHovered ] = React.useState<boolean>(false);

  const openEditDialog = () => setEditEventDialogStatus(true);
  const closeEditDialog = () => setEditEventDialogStatus(false);

  const handleEditDialogSave = () => {
    setEditEventDialogStatus(false);
  }

  return (
    <View style={styles.container}>
      <List.Item
        style={{
          paddingLeft: inheritedPadding*5
        }}
        onPress={() => {}}
        title={localEvent.title}
        left={props => <List.Icon {...props} icon="calendar" />}
        right={(props) => (
          <>
            <IconButton
              {...props}
              icon={"delete"}
            />
            <IconButton
              {...props}
              icon={"pencil"}
            />
          </>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {}
});
