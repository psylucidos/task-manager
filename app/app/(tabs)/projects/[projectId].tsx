import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Text
} from 'react-native-paper';
import { useLocalSearchParams } from "expo-router";

export default function ProjectsScreen() {
  const { projectId } = useLocalSearchParams();

  return (
    <View>
      <Text>Project {projectId} Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({

});
