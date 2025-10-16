import React from "react";
import { Provider, useDispatch } from "react-redux";
import { store } from "@/redux/store";
import { useSelector } from "react-redux";
import { Stack } from "expo-router";
import { Text, View } from 'react-native';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setToken } from "@/redux/slices/authSlice";
import { ThemeProvider, Header, createTheme } from '@rneui/themed';
// dayjs
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
dayjs.extend(customParseFormat);
import 'dayjs/locale/en-gb';
import { SafeAreaProvider } from "react-native-safe-area-context";

// Custom theme for RNEUI
const theme = createTheme({
  lightColors: {
    primary: '#3182CE',
    secondary: '#718096',
    error: '#EF4444',
    warning: '#F59E0B',
    success: '#10B981',
  },
  darkColors: {
    primary: '#60A5FA',
    secondary: '#9CA3AF',
  },
  mode: 'light',
});

function CustomHeader() {
  return (
    <Header
      centerComponent={{ 
        text: 'Task Manager', 
        style: { 
          color: '#fff', 
          fontSize: 18, 
          fontWeight: 'bold' 
        } 
      }}
      backgroundColor="#3182CE"
    />
  )
}

export default function RootLayout() {
  const NavigationStack = () => {
    const dispatch = useDispatch();
    const token = useSelector((state: any) => state.auth.token);

    const [isReady, setIsReady] = React.useState<boolean>(false);

    const fetchToken = async () => {
      const fetchedToken = await AsyncStorage.getItem('jwtToken');

      if (fetchedToken) {
        dispatch(setToken(String(fetchedToken)));
      }

      setIsReady(true);
    }

    // fetch local storage token
    React.useEffect(() => {
      // if token not found
      if (!token) {
        fetchToken(); // fetch from local storage
      } else {
        // has a token
        setIsReady(true);
      }
    }, [])

    // while loading
    if (!isReady) {
      return (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <Text>Loading...</Text>
        </View>
      );
    }

    return (
      <Stack screenOptions={{ header: () => <CustomHeader /> }}>
        {/* if not logged in */}
        <Stack.Protected guard={!token}>
          <Stack.Screen name="auth/index" />
        </Stack.Protected>

        {/* if logged in */}
        <Stack.Protected guard={!!token}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
      </Stack>
    );
  }

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider theme={theme}>
          <NavigationStack />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}