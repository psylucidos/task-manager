import React from "react";
import { View, StyleSheet } from "react-native";
import { Button, Text } from '@rneui/themed';
import { useDispatch } from "react-redux";
import { setToken } from "@/redux/slices/authSlice";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Index() {
  const dispatch = useDispatch();
  const router = useRouter();

  const logout = () => {
    dispatch(setToken(''));
    AsyncStorage.setItem('jwtToken', '');
    router.navigate('/auth');
  }

  return (
    <View style={styles.container}>
      <Text h3 style={styles.title}>Home</Text>
      <Button 
        title="Logout" 
        onPress={logout}
        buttonStyle={styles.logoutButton}
        color="error"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    marginBottom: 20,
    textAlign: 'center',
  },
  logoutButton: {
    borderRadius: 8,
  }
});