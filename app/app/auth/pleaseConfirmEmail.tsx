import api from '@/axios';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  View, 
} from 'react-native';
import {
  Text,
} from 'react-native-paper';
import { useDispatch } from 'react-redux';

export default function PleaseConfirmEmailScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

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
