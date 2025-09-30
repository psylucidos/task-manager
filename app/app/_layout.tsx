import React from "react";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import RootNavigator from "@/components/RootNavigator";

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootNavigator />
    </Provider>
  );
}