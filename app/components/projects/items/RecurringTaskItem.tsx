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
import { selectRecurringTaskById, selectRecurringTasksByParentId } from '../../../redux/selectors/recuringTaskSelectors';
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

const dayNameMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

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
  const selectParentTask = parentTaskId
    ? selectTaskById(parentTaskId)
    : () => null;
  const parentTaskRaw = useSelector(selectParentTask);
  const localParentTask: Task | null = parentTaskRaw ?? null;

  let isLocalRecurringTaskInactive: boolean = false;
  if (localRecurringTask.interval === 'daily') {
    isLocalRecurringTaskInactive = !localRecurringTask.selectedDays?.includes(dayNameMap[dayjs().day()]) || false;
  }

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

  const removeRecurringTaskExcuse = (): void => {
    api.delete(`/recurring/excuses/remove/recurring/${recurringTaskId}`)
      .then((res) => {
        console.log(res);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const toggleRecurringTaskCompletion = () => {
    if (localRecurringTask.completed) {
      api.put(`/recurring/uncomplete/${localRecurringTask.id}`)
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      api.put(`/recurring/complete/${localRecurringTask.id}`, {
        date: dayjs().startOf('day').utc().toISOString()
      })
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);
        });
    }
  }

  const toggleRecurringTaskPermCompletion = () => {
    if (localRecurringTask.permanentlyCompleted) {
      api.put(`/recurring/permuncomplete/${localRecurringTask.id}`)
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      api.put(`/recurring/permcomplete/${localRecurringTask.id}`, {
        date: dayjs().startOf('day').utc().toISOString()
      })
        .then((res) => {
          console.log(res);
        })
        .catch((err) => {
          console.log(err);
        });
    }
  }

  return (
    <View style={styles.container}>
      {/* <List.Item
        style={{
          paddingLeft: inheritedPadding*5
        }}
        onPress={() => { router.navigate(`/projects/${localRecurringTask.projectId}/recurring/${localRecurringTask.id}`); }}
        title={localRecurringTask.title}
        left={props => <List.Icon {...props} icon="repeat" />}
        right={(props) => (
          <>
            { (!localRecurringTask.completed && localRecurringTask.excused) && 
              <IconButton
                {...props}
                icon={"remove"}
                onPress={removeRecurringTaskExcuse}
              />
            }
            
            { (!localParentTask?.completed && !localRecurringTask.permanentlyCompleted && !isLocalRecurringTaskInactive) &&
              <IconButton
                {...props}
                onPress={toggleRecurringTaskCompletion}
                icon={localRecurringTask.completed ? 'replay' : 'check'}
              />
            }

            { !localParentTask?.completed &&
              <IconButton
                {...props}
                onPress={toggleRecurringTaskPermCompletion}
                icon={localRecurringTask.permanentlyCompleted ? 'replay' : 'checkbox-marked-circle-outline'}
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
      </Portal> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {}
});
