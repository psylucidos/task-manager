import { setToken } from '@/redux/slices/authSlice';
import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View, StyleSheet, Button } from 'react-native';
import { useDispatch } from 'react-redux';

export default function AuthScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const setThin = () => {
    dispatch(setToken('test'));
    router.navigate('/');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text}>login screen</Text>
      <Button title="tet" onPress={setThin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#25292e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#fff',
  },
});
