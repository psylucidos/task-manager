import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '@rneui/themed';
import { useSelector } from 'react-redux';
import { selectTaskById } from '../../redux/selectors/taskSelectors';
import Task from '../../types/Task.interface';
import TaskItem from './items/TaskItem';
import EventItem from './items/EventItem';
import RecurringTaskItem from './items/RecurringTaskItem';
import { useProjectItems } from '@/hooks/useProjectItems';

interface ItemsListProps {
  padding: number;
  parentTaskId: number | null;
}

export default function ItemsList(props: ItemsListProps) {
  const { padding: inheritedPadding, parentTaskId: localParentTaskId } = props;
  
  const selectParentTask = localParentTaskId
    ? selectTaskById(localParentTaskId)
    : () => null;
  const parentTaskRaw = useSelector(selectParentTask);
  const localParentTask: Task | null = parentTaskRaw ?? null;

  const { uncompleteItems, completeItems } = useProjectItems(localParentTaskId);
  const [showCompletedSubtasks, setShowCompletedSubtasks] = React.useState<boolean>(
    localParentTask ? localParentTask.completed : false
  );

  return (
    <View style={styles.container}>
      {uncompleteItems.map((item, index) => {
        const key = `${item.type}-${item.data.id}`;
        
        switch (item.type) {
          case 'task':
            return (
              <TaskItem
                key={key}
                taskId={item.data.id}
                padding={inheritedPadding}
                parentTaskId={localParentTaskId}
              />
            );
          case 'event':
            return (
              <EventItem
                key={key}
                eventId={item.data.id}
                padding={inheritedPadding}
                parentTaskId={localParentTaskId}
              />
            );
          case 'recurring':
            return (
              <RecurringTaskItem
                key={key}
                recurringTaskId={item.data.id}
                padding={inheritedPadding}
                parentTaskId={localParentTaskId}
              />
            );
        }
      })}
      
      {showCompletedSubtasks && completeItems.length > 0 && (
        <>
          <Text style={styles.completedHeader}>Completed</Text>
          {completeItems.map((item, index) => {
            const key = `completed-${item.type}-${item.data.id}`;
            
            switch (item.type) {
              case 'task':
                return (
                  <TaskItem
                    key={key}
                    taskId={item.data.id}
                    padding={inheritedPadding}
                    parentTaskId={localParentTaskId}
                  />
                );
              case 'event':
                return (
                  <EventItem
                    key={key}
                    eventId={item.data.id}
                    padding={inheritedPadding}
                    parentTaskId={localParentTaskId}
                  />
                );
              case 'recurring':
                return (
                  <RecurringTaskItem
                    key={key}
                    recurringTaskId={item.data.id}
                    padding={inheritedPadding}
                    parentTaskId={localParentTaskId}
                  />
                );
            }
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  completedHeader: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#718096',
  },
});