import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
// types
import EditRecurringTask from '@/components/projects/items/edit/EditRecurringTask';

export default function RecurringTaskScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { recurringTaskId, projectId } = useLocalSearchParams();
  const localRecurringTaskId: number | null = Number(recurringTaskId);
  const localProjectId: number | null = Number(projectId);

  return (
    <ScrollView>
      <Text>Recurring {localRecurringTaskId} in project {projectId} Screen</Text>
      <EditRecurringTask recurringTaskId={localRecurringTaskId} projectId={localProjectId} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({

});
