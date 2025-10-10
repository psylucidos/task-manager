import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
// types
import AddTask from '@/components/projects/items/add/AddTask';

export default function AddTaskScreen() {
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
      <Text>Task to add in project {projectId} Screen</Text>
      <AddTask projectId={localProjectId} parentTaskId={null} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({

});
