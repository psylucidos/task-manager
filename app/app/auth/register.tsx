import api from '@/axios';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  View
} from 'react-native';
import {
  Text,
  Button,
  TextInput,
  Snackbar,
  useTheme,
  Checkbox,
} from 'react-native-paper';
import { useDispatch } from 'react-redux';

interface AuthDto {
  email: string;
  password: string;
}

export default function RegisterScreen() {
  const dispatch = useDispatch();
  const router = useRouter();
  const theme = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [TOSChecked, setTOSChecked] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = React.useState<string>('');

  const handleLogin = () => {
    const postData: AuthDto = {
      email,
      password
    };

    api.post(`auth/register`, postData)
      .then((res) => {
        const { data } = res;
        console.log(data);

        setEmail('');
        setPassword('');
        router.navigate('/auth/pleaseConfirmEmail');
      })
      .catch((err) => {
        if (err.response?.data?.message === 'Email already registered!') {
          setSnackbarMessage(err.response?.data?.message);
        } else if (err.response?.data?.message === 'User Email Not Confirmed!') {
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
    <View style={styles.container}>
      <Text>Register Screen</Text>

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

      <Checkbox.Item
        label="I agree to the terms of service"
        status={TOSChecked ? 'checked' : 'unchecked'}
        onPress={() => {
          setTOSChecked(!TOSChecked);
        }}
      />

      <Text>Already have an account? <Link href="/auth/">Login</Link></Text>

      <Button
        loading={isLoading}
        disabled={!password || !email || !TOSChecked}
        onPress={handleLogin}
      >Register</Button>

      <Snackbar
        style={{ backgroundColor: theme.colors.error }}
        visible={!!snackbarMessage}
        onDismiss={() => { setSnackbarMessage(''); }}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: '100%',
  }
});
