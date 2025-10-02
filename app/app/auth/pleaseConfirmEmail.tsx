import React from 'react';
import {
  StyleSheet,
  View, 
} from 'react-native';
import {
  Text,
} from 'react-native-paper';

export default function PleaseConfirmEmailScreen() {
  return (
    <View style={styles.container}>
      <Text>Please confirm your email!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: '100%'
  }
});
