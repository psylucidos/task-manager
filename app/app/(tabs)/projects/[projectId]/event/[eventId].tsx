import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
// types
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
