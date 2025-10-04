import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  Text
} from 'react-native-paper';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedProject } from '@/redux/slices/projectsSlice';
import { clearExcuse as clearTaskExcuse, setTasks } from '../../../../../redux/slices/tasksSlice';
import { clearExcuse as clearEventExcuse, setEvents } from '../../../../../redux/slices/eventsSlice';
import { clearExcuse as clearRecurringTaskExcuse, setRecurringTasks } from '../../../../../redux/slices/recurringTaskSlice';
// types
import Task from '../../../../../types/Task.interface';
import Event from '../../../../../types/Event.interface';
import RecurringTask from '../../../../../types/RecurringTask.interface';
import { RootState } from '@/redux/store';
import api from '@/axios';
import ItemsList from '@/components/projects/ItemList';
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
