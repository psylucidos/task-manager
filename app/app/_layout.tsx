import React from "react";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { DefaultTheme, PaperProvider, Appbar } from 'react-native-paper';
import { Stack } from "expo-router";

const theme = {
  ...DefaultTheme,
};

function CustomHeader() {
  return (
    <Appbar.Header>
      <Appbar.Content title="Task Manager" />
    </Appbar.Header>
  )
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PaperProvider theme={theme}>
        <Stack screenOptions={{ header: (props) => <CustomHeader /> }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="auth/index" />
        </Stack>
      </PaperProvider>
    </Provider>
  );
}