
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';

type RootStackParamList = {
  Home: undefined;
  Signup: undefined;
};

export default function LoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing Details', 'Enter your email and password.');
      return;
    }

    try {
      setLoading(true);

      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      Alert.alert('Welcome Back!', 'Login successful.');

      navigation.replace('Home');

    } catch (error: any) {
      console.log('Login error:', error);

      Alert.alert(
        'Login Failed',
        error.code === 'auth/invalid-credential'
          ? 'Incorrect email or password.'
          : error.code === 'auth/invalid-email'
          ? 'Enter a valid email address.'
          : error.message || 'Something went wrong.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>🎓 CampusConnect</Text>

      <Text style={styles.heading}>Welcome Back!</Text>
      <Text style={styles.subtitle}>
        Sign in to continue exploring your campus.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email Address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Login →</Text>
        )}
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          New to CampusConnect?
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Signup')}
        >
          <Text style={styles.link}> Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    backgroundColor: '#F7F8FC'
  },
  logo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#333B82',
    textAlign: 'center',
    marginBottom: 40
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#252B55'
  },
  subtitle: {
    color: '#888',
    marginTop: 8,
    marginBottom: 30,
    lineHeight: 22
  },
  input: {
    backgroundColor: 'white',
    padding: 17,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E5E7F0'
  },
  button: {
    backgroundColor: '#333B82',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30
  },
  footerText: {
    color: '#777'
  },
  link: {
    color: '#333B82',
    fontWeight: 'bold'
  }
});