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
import AddTask from '@/components/projects/items/add/AddTask';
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
