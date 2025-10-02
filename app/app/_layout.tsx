import React from "react";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { DefaultTheme, PaperProvider } from 'react-native-paper';
import RootNavigator from "@/components/RootNavigator";

const theme = {
  ...DefaultTheme,
};

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PaperProvider theme={theme}>
        <RootNavigator />
      </PaperProvider>
    </Provider>
  );
}