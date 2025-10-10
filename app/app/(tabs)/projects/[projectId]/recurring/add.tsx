import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
// types
import AddRecurringTask from '@/components/projects/items/add/AddRecurringTask';

export default function AddRecurringTaskScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { projectId } = useLocalSearchParams();
  const localProjectId: number | null = Number(projectId);

  if (localProjectId === null) {
    return <Text>Component error, task id or project id not provided!</Text>;
  }

  // TODO handle when a subtask is created as parentaskid will need to be supplied
  return (
    <ScrollView>
      <Text>Recurring task to add in project {projectId} Screen</Text>
      <AddRecurringTask projectId={localProjectId} parentTaskId={null} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({

});
