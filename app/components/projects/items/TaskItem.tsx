import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ListItem, Icon, Text, Button, Overlay } from '@rneui/themed';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import api from '@/axios';
import { selectTaskById, selectTasksByParentId } from '../../../redux/selectors/taskSelectors';
import { selectRecurringTasksByParentId } from '../../../redux/selectors/recuringTaskSelectors';
import { selectEventsByParentId } from '../../../redux/selectors/eventSelectors';
import Task from '../../../types/Task.interface';
import ItemsList from '../ItemList';

interface TaskItemProps {
  padding: number;
  parentTaskId: number | null;
  taskId: number;
  showProject?: boolean;
}

export default function TaskItem(props: TaskItemProps) {
  const { taskId, padding: inheritedPadding, parentTaskId } = props;
  const dispatch = useDispatch();
  const router = useRouter();

  // Redux state
  const localTask: Task = useSelector(selectTaskById(taskId)) as Task;
  const localSubtasks = useSelector(selectTasksByParentId(taskId));
  const localEvents = useSelector(selectEventsByParentId(taskId));
  const localRecurringTasks = useSelector(selectRecurringTasksByParentId(taskId));

  const hasSubtasks = localSubtasks.length + localEvents.length + 
    localRecurringTasks.length + localTask.miniTasks.length !== 0;

  // Local state
  const [showSubtasks, setShowSubtasks] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const handlePress = () => {
    router.navigate(`/projects/${localTask.projectId}/task/${localTask.id}`);
  };

  const toggleTaskCompletion = async () => {
    try {
      const taskToUpdate = { ...localTask, completed: !localTask.completed };
      await api.put(`/tasks/normalized/update/${taskToUpdate.id}`, taskToUpdate);
    } catch (error) {
      console.error(error);
    }
  };

  const removeTaskExcuse = async () => {
    try {
      await api.delete(`/tasks/excuses/remove/task/${taskId}`);
    } catch (error) {
      console.error(error);
    }
  };

  const confirmTaskDelete = async () => {
    setLoading(true);
    try {
      await api.delete(`/tasks/normalized/delete/${taskId}`);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setDeleteVisible(false);
    }
  };

  return (
    <>
      <ListItem
        onPress={handlePress}
        containerStyle={[
          styles.listItem,
          { paddingLeft: inheritedPadding * 5 + 16 }
        ]}
        bottomDivider
      >
        <ListItem.Content>
          <ListItem.Title 
            style={localTask.completed ? styles.completedText : styles.title}
          >
            {localTask.title}
          </ListItem.Title>
        </ListItem.Content>

        {(!localTask.completed && localTask.excused) && (
          <Icon
            name="close"
            type="material"
            size={20}
            onPress={removeTaskExcuse}
            containerStyle={styles.iconButton}
            color="#F59E0B"
          />
        )}

        <Icon
          name={localTask.completed ? "replay" : "check"}
          type="material"
          size={20}
          onPress={toggleTaskCompletion}
          containerStyle={styles.iconButton}
          color={localTask.completed ? "#718096" : "#10B981"}
        />

        <Icon
          name="delete"
          type="material"
          size={20}
          onPress={() => setDeleteVisible(true)}
          containerStyle={styles.iconButton}
          color="#EF4444"
        />

        {hasSubtasks && (
          <Icon
            name={showSubtasks ? "expand-less" : "expand-more"}
            type="material"
            size={24}
            onPress={() => setShowSubtasks(!showSubtasks)}
            containerStyle={styles.iconButton}
            color="#374151"
          />
        )}
      </ListItem>

      {hasSubtasks && showSubtasks && (
        <View style={styles.subtaskContainer}>
          <ItemsList parentTaskId={localTask.id} padding={inheritedPadding + 2} />
        </View>
      )}

      <Overlay
        isVisible={deleteVisible}
        onBackdropPress={() => !loading && setDeleteVisible(false)}
        overlayStyle={styles.overlay}
      >
        <>
          <Text h4 style={styles.dialogTitle}>Delete Task</Text>
          <Text style={styles.dialogContent}>
            Are you sure you want to delete "{localTask.title}"?
          </Text>
          <View style={styles.dialogActions}>
            <Button
              title="Cancel"
              type="outline"
              onPress={() => setDeleteVisible(false)}
              buttonStyle={styles.cancelButton}
              disabled={loading}
            />
            <Button
              title="Delete"
              onPress={confirmTaskDelete}
              buttonStyle={styles.deleteButton}
              loading={loading}
              disabled={loading}
              color="error"
            />
          </View>
        </>
      </Overlay>
    </>
  );
}

const styles = StyleSheet.create({
  listItem: {
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 16,
    color: '#1F2937',
  },
  completedText: {
    fontSize: 16,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  iconButton: {
    padding: 8,
  },
  subtaskContainer: {
    backgroundColor: '#F9FAFB',
  },
  overlay: {
    width: '90%',
    maxWidth: 400,
    padding: 20,
    borderRadius: 8,
  },
  dialogTitle: {
    marginBottom: 16,
    color: '#1F2937',
  },
  dialogContent: {
    fontSize: 16,
    marginBottom: 24,
    color: '#4B5563',
  },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    borderColor: '#9CA3AF',
    borderRadius: 6,
    paddingHorizontal: 20,
  },
  deleteButton: {
    borderRadius: 6,
    paddingHorizontal: 20,
  },
});