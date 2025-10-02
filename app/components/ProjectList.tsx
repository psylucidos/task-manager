import React from 'react';
import { StyleSheet } from 'react-native';
import { List } from 'react-native-paper';

export default function ProjectList() {
  return (
    <List.Section style={styles.container}>
      <List.Subheader>Projects</List.Subheader>
      <List.Item
        title="First Item"
        left={() => <List.Icon icon="folder" />}
      />
      <List.Item
        title="Second Item"
        left={() => <List.Icon icon="folder" />}
      />
    </List.Section>
  )
}

const styles = StyleSheet.create({
  container: {
    margin: 20
  },
});
