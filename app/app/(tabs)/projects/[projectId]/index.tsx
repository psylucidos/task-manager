import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Header } from '@rneui/themed';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch } from 'react-redux';
import { setSelectedProject } from '@/redux/slices/projectsSlice';
import ItemsList from '@/components/projects/ItemList';
import { useProjectData } from '@/hooks/useProjectData';
import { useExcuseTimeouts } from '@/hooks/useExcuseTimeouts';

export default function ProjectScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { projectId } = useLocalSearchParams();
  const localProjectId: number | null = Number(projectId);
  
  const { isReady, fetchAllData } = useProjectData(localProjectId);
  const { setExcuseTimeout } = useExcuseTimeouts();

  useEffect(() => {
    if (!projectId || Number.isNaN(localProjectId)) {
      router.navigate('/projects');
    } else {
      dispatch(setSelectedProject(localProjectId));
    }
  }, [projectId, localProjectId, dispatch, router]);

  useEffect(() => {
    if (localProjectId) {
      fetchAllData(localProjectId).then(({ tasks, events, recurring }) => {
        tasks.forEach(task => setExcuseTimeout(task, 'task'));
        events.forEach(event => setExcuseTimeout(event, 'event'));
        recurring.forEach(item => setExcuseTimeout(item, 'recurring'));
      });
    }
  }, [localProjectId]);

  return (
    <View style={styles.container}>
      <ScrollView>
        <Text h3 style={styles.title}>Project {localProjectId}</Text>
        {isReady && projectId ? (
          <ItemsList parentTaskId={null} padding={0} />
        ) : (
          <View style={styles.loadingContainer}>
            <Text>Loading...</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    padding: 20,
    paddingBottom: 10,
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
});