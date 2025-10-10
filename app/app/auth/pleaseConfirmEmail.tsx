import React from 'react';
import {
  StyleSheet,
  View,
  Text
} from 'react-native';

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
