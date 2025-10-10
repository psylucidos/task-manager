import api from '@/axios';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  View, 
} from 'react-native';
import { useDispatch } from 'react-redux';
// dayjs
import dayjs, { locale } from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// redux
import { useSelector } from 'react-redux';
import { selectTaskById, selectTasksByParentId } from '../../../redux/selectors/taskSelectors';
import { selectRecurringTasksByParentId } from '../../../redux/selectors/recuringTaskSelectors';
import { selectEventById, selectEventsByParentId } from '../../../redux/selectors/eventSelectors';
// types
import Task from '../../../types/Task.interface';
import Event from '../../../types/Event.interface';
import RecurringTask from '../../../types/RecurringTask.interface';
import ItemsList from '../ItemList';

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
  const selectParentTask = parentTaskId
    ? selectTaskById(parentTaskId)
    : () => null;
  const parentTaskRaw = useSelector(selectParentTask);
  const localParentTask: Task | null = parentTaskRaw ?? null;

  // state
  const [ deleteVisible, setDeleteVisible ] = React.useState<boolean>(false);

  const confirmEventDelete = () => {
    api.delete(`/events/delete/${eventId}`)
      .then((res) => {
        console.log(res);

        if (res.data.affected) {
          // TODO: implement loading feedback
        } else {
          console.error('Something went wrong with deleting an event!');
        }
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setDeleteVisible(false);
      })
  }

  const removeEventExcuse = () => {
    api.delete(`/events/excuses/remove/event/${eventId}`)
      .then((res) => {
        console.log(res);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const completeEvent = () => {
    api.put(`/events/update/${localEvent.id}`, {
      completed: !localEvent.completed,
    })
      .then((res) => {
        console.log(res);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  return (
    <View style={styles.container}>
      {/* <List.Item
        style={{
          paddingLeft: inheritedPadding*5
        }}
        onPress={() => { router.navigate(`/projects/${localEvent.projectId}/event/${localEvent.id}`); }}
        title={localEvent.title}
        left={props => <List.Icon {...props} icon="calendar" />}
        right={(props) => (
          <>
            { (!localEvent.completed && localEvent.excused) &&
              <IconButton
                {...props}
                icon={"remove"}
                onPress={removeEventExcuse}
              />
            }
            { !localParentTask?.completed &&
              <IconButton
                {...props}
                onPress={completeEvent}
                icon={localEvent.completed ? 'replay' : 'check'}
              />
            }
            <IconButton
              {...props}
              icon={"delete"}
              onPress={() => setDeleteVisible(true)}
            />
          </>
        )}
      />

      <Portal>
        <Dialog visible={deleteVisible} onDismiss={() => setDeleteVisible(false)}>
          <Dialog.Title>Delete Event</Dialog.Title>
          <Dialog.Content>
            <Text>
              Are you sure you want to delete "{localEvent.title}"?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteVisible(false)}>Cancel</Button>
            <Button onPress={confirmEventDelete}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {}
});
