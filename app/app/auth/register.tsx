import api from '@/axios';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import {
  Text,
  Button,
  TextInput,
} from 'react-native-paper';
import { useDispatch } from 'react-redux';

interface AuthDto {
  email: string;
  password: string;
}

export default function RegisterScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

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
        router.navigate('/auth/email');
      })
      .catch((err) => {
        if (err.response?.data?.message === 'Email already registered!') {
          // handle
        } if (err.response?.data?.message === 'User Email Not Confirmed!') {
          // handle
        } else {
          console.error(err);
          // handle
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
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

      <Text>Already have an account? <Link href="/auth/">Login</Link></Text>

      <Button disabled={!password || !email} onPress={handleLogin}>Register</Button>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({

});
