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
