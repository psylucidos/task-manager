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
  Icon,
  Portal,
  Dialog,
  Button
} from 'react-native-paper';
import { useDispatch } from 'react-redux';
// dayjs
import dayjs, { locale } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// redux
import { useSelector } from 'react-redux';
import { selectTaskById, selectTasksByParentId } from '../../../redux/selectors/taskSelectors';
import { selectRecurringTaskById, selectRecurringTasksByParentId } from '../../../redux/selectors/recuringTaskSelectors';
import { selectEventById, selectEventsByParentId } from '../../../redux/selectors/eventSelectors';
// types
import Task from '../../../types/Task.interface';
import Event from '../../../types/Event.interface';
import RecurringTask from '../../../types/RecurringTask.interface';
import ItemsList from '../ItemList';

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

  // state
  const [ deleteVisible, setDeleteVisible ] = React.useState<boolean>(false);

  const confirmRecurringTaskDelete = () => {
    api.delete(`/recurring/delete/${recurringTaskId}`)
      .then((res) => {
        console.log(res);

        if (res.data.affected) {
          // TODO: implement loading feedback
        } else {
          console.error('something went wrong with deleting a task!');
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setDeleteVisible(false);
      });
  }

  return (
    <View style={styles.container}>
      <List.Item
        style={{
          paddingLeft: inheritedPadding*5
        }}
        onPress={() => { router.navigate(`/projects/${localRecurringTask.projectId}/recurring/${localRecurringTask.id}`); }}
        title={localRecurringTask.title}
        left={props => <List.Icon {...props} icon="repeat" />}
        right={(props) => (
          <>
            <IconButton
              {...props}
              icon={"delete"}
              onPress={() => setDeleteVisible(true)}
            />
          </>
        )}
      />

      {/* Delete Confirmation Dialog */}
      <Portal>
        <Dialog visible={deleteVisible} onDismiss={() => setDeleteVisible(false)}>
          <Dialog.Title>Delete Recurring Task</Dialog.Title>
          <Dialog.Content>
            <Text>
              Are you sure you want to delete "{localRecurringTask.title}"?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteVisible(false)}>Cancel</Button>
            <Button onPress={confirmRecurringTaskDelete}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {}
});
