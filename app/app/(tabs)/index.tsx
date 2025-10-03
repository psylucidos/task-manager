import React from "react";
import { View, StyleSheet } from "react-native";
import { useDispatch } from "react-redux";
import { Button, Text } from "react-native-paper";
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
    <View>
      <Button onPress={logout}>Logout</Button>
      <Text>Home</Text>
    </View>
  );
}

const styles = StyleSheet.create({

});