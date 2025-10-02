import React from "react";
import { Text, View, StyleSheet, Button } from "react-native";
import { Link } from 'expo-router';

import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../redux/store";

export default function Index() {
  const token = useSelector((state: RootState) => state.auth.token);

  return (
    <View>
      <Text>Home screen</Text>
      <Text>token: {token}</Text>
      <Link href="/about">
        Go to About screen
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({

});