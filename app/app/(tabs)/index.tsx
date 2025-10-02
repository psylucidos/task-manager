import React from "react";
import { View, StyleSheet } from "react-native";

import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../redux/store";
import ProjectList from "@/components/ProjectList";
import { Button } from "react-native-paper";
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
      <ProjectList />
    </View>
  );
}

const styles = StyleSheet.create({

});