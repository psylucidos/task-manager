import api from '@/axios';
import { setTimezone, setToken } from '@/redux/slices/authSlice';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text, Button, TextInput, Snackbar, useTheme } from 'react-native-paper';
import { useDispatch } from 'react-redux';

interface AuthDto {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const theme = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = React.useState<string>('');

  const handleLogin = () => {
    const postData: AuthDto = {
      email,
      password
    };

    api.post(`auth/login`, postData)
      .then((res) => {
        const { data } = res;

        AsyncStorage.setItem('jwtToken', data.access_token);
        AsyncStorage.setItem('refreshToken', data.refresh_token);
        AsyncStorage.setItem('timezone', data.timezone);
        dispatch(setToken(data.access_token));
        dispatch(setTimezone(data.timezone));
        router.navigate('/');
      })
      .catch((err) => {
        if (err.response?.data?.message === 'Email already registered!') {
          setSnackbarMessage(err.response?.data?.message);
        } if (err.response?.data?.message === 'User Email Not Confirmed!') {
          setSnackbarMessage(err.response?.data?.message);
        } else {
          console.error(err);
          setSnackbarMessage('Invalid Credentials!');
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text>Login Screen</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor="#aaa"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          placeholder="Password"
          placeholderTextColor="#aaa"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text>Dont have an account? <Link href="/auth/register">Register</Link></Text>

        <Button
          loading={isLoading}
          disabled={!password || !email}
          onPress={handleLogin}
        >Login</Button>

        <Snackbar
          style={{ backgroundColor: theme.colors.error }}
          visible={!!snackbarMessage}
          onDismiss={() => { setSnackbarMessage(''); }}
          duration={3000}
        >
          {snackbarMessage}
        </Snackbar>
    
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    height: '100%'
  },
});
