import React from 'react';
import { useRouter } from "expo-router";
import { View } from "react-native";
import ProjectsList from '@/components/projects/ProjectsList';

export default function ProjectsScreen() {
  const router = useRouter();

  return (
    <View style={{ flex: 1 }}>
      <ProjectsList />
    </View>
  );
}