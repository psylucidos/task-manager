import React from 'react';
import { useRouter } from "expo-router";
import { View } from "react-native";
import { Text } from 'react-native-paper';
import ProjectsList from '@/components/projects/ProjectsList';

export default function ProjectsScreen() {
  const router = useRouter();

  return (
    <View>
      <ProjectsList />
    </View>
  );
}