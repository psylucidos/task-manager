import api from '@/axios';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  StyleSheet, 
} from 'react-native';
import {
  Text,
} from 'react-native-paper';
import { useDispatch } from 'react-redux';

export default function EmailScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  return (
    <Text>Email confirmed! <Link href="/auth/">Login</Link></Text>
  );
}

const styles = StyleSheet.create({

});
