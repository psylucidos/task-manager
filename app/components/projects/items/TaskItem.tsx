import api from '@/axios';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  View, 
} from 'react-native';
import { useDispatch } from 'react-redux';
// dayjs
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// redux
import { useSelector } from 'react-redux';
import { selectTaskById, selectTasksByParentId } from '../../../redux/selectors/taskSelectors';
import { selectRecurringTasksByParentId } from '../../../redux/selectors/recuringTaskSelectors';
import { selectEventsByParentId } from '../../../redux/selectors/eventSelectors';
// types
import Task from '../../../types/Task.interface';
import Event from '../../../types/Event.interface';
import RecurringTask from '../../../types/RecurringTask.interface';
import ItemsList from '../ItemList';

interface TaskItemProps {
  padding: number;
  parentTaskId: number | null;
  taskId: number;
  showProject?: boolean;
}

export default function TaskItem(props: TaskItemProps) {
  const dispatch = useDispatch();
  const router = useRouter();

  // props
  const taskId: number = props.taskId;
  const inheritedPadding: number = props.padding;
  const parentTaskId: number | null = props.parentTaskId;

  // redux
  const localTask: Task = useSelector(selectTaskById(taskId)) as Task;
  const localSubtasks: Task[] = useSelector(selectTasksByParentId(taskId));
  const localEvents: Event[] = useSelector(selectEventsByParentId(taskId));
  const localRecurringTasks: RecurringTask[] = useSelector(selectRecurringTasksByParentId(taskId));

  const hasSubtasks =
    localSubtasks.length
    + localEvents.length
    + localRecurringTasks.length
    + localTask.miniTasks.length !== 0;

  // local state
  const [ showSubtasks, setShowSubtasks ] = React.useState(false);
  const [ deleteVisible, setDeleteVisible ] = React.useState<boolean>(false);
 
  const handleLocalDropdownClick = (event: any) => {
    event.stopPropagation(); // prevent dialog from opening when button clicked
    setShowSubtasks(!showSubtasks);
  }

  React.useEffect(() => {
    if (!hasSubtasks) {
      setShowSubtasks(false);
    }
  }, [hasSubtasks]);

  const confirmTaskDelete = () => {
    api.delete(`/tasks/normalized/delete/${taskId}`)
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
      })
  }

  const toggleTaskCompletion = () => {
    const taskToUpdate: Task = { ...localTask, completed: !localTask.completed }; // do we need to include all this data?

    api.put(`/tasks/normalized/update/${taskToUpdate.id}`, taskToUpdate)
      .then((res) => {
        console.log(res);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const removeTaskExcuse = () => {
    api.delete(`/tasks/excuses/remove/task/${taskId}`)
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
        onPress={() => { router.navigate(`/projects/${localTask.projectId}/task/${localTask.id}`); }}
        title={localTask.title}
        right={(props) => (
          <>
            { (!localTask.completed && localTask.excused) &&
              <IconButton
                {...props}
                onPress={removeTaskExcuse}
                icon={"remove"}
              />
            }
            <IconButton
              {...props}
              onPress={toggleTaskCompletion}
              icon={localTask.completed ? 'replay' : 'check'}
            />
            <IconButton
              {...props}
              onPress={() => setDeleteVisible(true)}
              icon={"delete"}
            />
            { hasSubtasks && (
              <IconButton
                {...props}
                icon={showSubtasks ? "chevron-down" : "chevron-up"}
                onPress={() => setShowSubtasks(!showSubtasks)}
              />
            )}
          </>
        )}
      />
      { (hasSubtasks && showSubtasks) && (
        <ItemsList parentTaskId={localTask.id} padding={inheritedPadding+2} />
      )}

      <Portal>
        <Dialog visible={deleteVisible} onDismiss={() => setDeleteVisible(false)}>
          <Dialog.Title>Delete Task</Dialog.Title>
          <Dialog.Content>
            <Text>
              Are you sure you want to delete "{localTask.title}"?
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDeleteVisible(false)}>Cancel</Button>
            <Button onPress={confirmTaskDelete}>Delete</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {}
});
