import React from "react";
import { Text, View, StyleSheet, Button } from "react-native";
import { Link } from 'expo-router';

import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../redux/store";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setToken } from "@/redux/slices/authSlice";

export default function Index() {
  const token = useSelector((state: RootState) => state.auth.token);
  const dispatch = useDispatch<AppDispatch>();

  // fetch local storage token
  React.useEffect(() => {
    const fetchToken = async () => {
      const token = await AsyncStorage.getItem('jwtToken');
      console.log('fetched token to be', token);
      dispatch(setToken(token ? token : ''));
    }

    fetchToken();
  }, [])

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Home screen</Text>
      <Text style={{ fontSize: 24 }}>token: {token}</Text>
      <Link href="/about" style={styles.button}>
        Go to About screen
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#25292e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
  },
  button: {
    fontSize: 20,
    textDecorationLine: 'underline',
    color: '#fff',
  },
});