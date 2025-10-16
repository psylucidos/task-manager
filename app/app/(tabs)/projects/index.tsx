import React from 'react';
import { useRouter } from "expo-router";
import { View, StyleSheet } from "react-native";
import ProjectsList from '@/components/projects/ProjectsList';

export default function ProjectsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ProjectsList />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  }
});