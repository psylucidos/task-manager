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
import EditEvent from '@/components/projects/items/edit/EditEvent';

export default function EventScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { eventId, projectId } = useLocalSearchParams();
  const localEventId: number | null = Number(eventId);
  const localProjectId: number | null = Number(projectId);

  return (
    <ScrollView>
      <Text>Event {localEventId} in project {projectId} Screen</Text>
      <EditEvent eventId={localEventId} projectId={localProjectId} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({

});
