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
import { selectRecurringTaskById, selectRecurringTasksByParentId } from '../../redux/selectors/recuringTaskSelectors';
import { selectEventById, selectEventsByParentId } from '../../redux/selectors/eventSelectors';
// types
import Task from '../../types/Task.interface';
import Event from '../../types/Event.interface';
import RecurringTask from '../../types/RecurringTask.interface';
import ItemsList from './ItemList';

interface RecurringTaskItemProps {
  padding: number;
  parentTaskId: number | null;
  recurringTaskId: number;
  showProject?: boolean;
}

export default function RecurringTaskItem(props: RecurringTaskItemProps) {
  const dispatch = useDispatch();
  const router = useRouter();

  // props
  const recurringTaskId: number = props.recurringTaskId;
  const inheritedPadding: number = props.padding;
  const parentTaskId: number | null = props.parentTaskId;
  const showProject = props.showProject || false;

  // redux
  const localRecurringTask: RecurringTask = useSelector(selectRecurringTaskById(recurringTaskId)) as RecurringTask;

  // local state
  const [ itemIsHovered, setItemIsHovered ] = React.useState<boolean>(false);

  // edit recurring task dialog
  const [ editRecurringTaskDialogStatus, setEditRecurringTaskDialogStatus ] = React.useState(false);
  
  const openEditDialog = () => setEditRecurringTaskDialogStatus(true);
  const closeEditDialog = () => setEditRecurringTaskDialogStatus(false);

  const handleEditDialogSave = () => {
    setEditRecurringTaskDialogStatus(false);
  }

  return (
    <View style={styles.container}>
      <List.Item
        style={{
          paddingLeft: inheritedPadding*5
        }}
        onPress={() => {}}
        title={localRecurringTask.title}
        left={props => <List.Icon {...props} icon="repeat" />}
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
