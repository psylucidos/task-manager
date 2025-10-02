import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";

import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setToken } from '@/redux/slices/authSlice';

export default function TabLayout() {
  const router = useRouter();

  const authToken = useSelector((state: RootState) => state.auth.token);
  const dispatch = useDispatch<AppDispatch>();

  const fetchToken = async () => {
    const fetchedToken = await AsyncStorage.getItem('jwtToken');

    if (fetchedToken) {
      dispatch(setToken(String(fetchedToken)));
    } else {
      router.navigate('/auth');
    }
  }

  // fetch local storage token
  React.useEffect(() => {
    // if token not found
    if (!authToken) {
      fetchToken(); // fetch from local storage
    } else {
      // has a token
    }
  }, [])

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} color={color} size={24} />
          ),
        }}
      />
      <Tabs.Screen
        name="todo"
        options={{
          title: 'To Do',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'arrow-forward-circle' : 'arrow-forward-circle-outline'} color={color} size={24}/>
          ),
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} color={color} size={24}/>
          ),
        }}
      />
    </Tabs>
  );
}

