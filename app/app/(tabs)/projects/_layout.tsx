import React from 'react';
import { Stack } from "expo-router";
import { ScrollView } from 'react-native';

export default function ProjectsLayout() {
  return (
    <ScrollView>
      <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="index"
            options={{ title: "Projects" }}
          />
          <Stack.Screen
            name="[projectId]/index"
            options={{ title: "Project" }}
          />
      </Stack>
    </ScrollView>
  );
}