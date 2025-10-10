import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
// types
import EditTask from '@/components/projects/items/edit/EditTask';

export default function TaskScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { taskId, projectId } = useLocalSearchParams();
  const localTaskId: number | null = Number(taskId);
  const localProjectId: number | null = Number(projectId);

  if (localTaskId === null || localProjectId === null) {
    return <Text>Component error, task id or project id not provided!</Text>;
  }

  return (
    <ScrollView>
      <Text>Task {localTaskId} in project {projectId} Screen</Text>
      <EditTask taskId={localTaskId} projectId={localProjectId} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({

});
