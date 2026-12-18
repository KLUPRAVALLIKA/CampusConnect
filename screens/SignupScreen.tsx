
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  createUserWithEmailAndPassword
} from 'firebase/auth';

import {
  doc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';

import { auth, db } from '../firebaseConfig';

type RootStackParamList = {
  Home: undefined;
  Login: undefined;
};

export default function SignupScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [department, setDepartment] = useState('CSE - AI & ML');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing Details', 'Please fill all required fields.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must contain at least 6 characters.');
      return;
    }

    try {
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const user = userCredential.user;

      await setDoc(doc(db, 'students', user.uid), {
        uid: user.uid,
        name: name.trim(),
        email: user.email,
        department: department.trim(),
        createdAt: serverTimestamp()
      });

      Alert.alert('Welcome!', 'Your CampusConnect account was created.');

      navigation.replace('Home');

    } catch (error: any) {
      console.log('Signup error:', error);

      Alert.alert(
        'Registration Failed',
        error.code === 'auth/email-already-in-use'
          ? 'This email is already registered. Please log in.'
          : error.code === 'auth/invalid-email'
          ? 'Please enter a valid email address.'
          : error.code === 'auth/weak-password'
          ? 'Please choose a stronger password.'
          : error.code === 'permission-denied'
          ? 'Firestore permission denied. Check your security rules.'
          : error.message || 'Something went wrong.'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.logo}>🎓 CampusConnect</Text>

      <Text style={styles.heading}>Create Account</Text>
      <Text style={styles.subtitle}>
        Join your campus community!
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        value={name}
        onChangeText={setName}
      />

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
        placeholder="Password (minimum 6 characters)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TextInput
        style={styles.input}
        placeholder="Department"
        value={department}
        onChangeText={setDepartment}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleSignup}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Create Account →</Text>
        )}
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Already have an account? 
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.link}> Login</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
    backgroundColor: '#F7F8FC'
  },
  logo: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#333B82',
    textAlign: 'center',
    marginBottom: 35
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#252B55'
  },
  subtitle: {
    color: '#888',
    marginTop: 8,
    marginBottom: 25,
    fontSize: 15
  },
  input: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 15,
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
    marginTop: 25
  },
  footerText: {
    color: '#777'
  },
  link: {
    color: '#333B82',
    fontWeight: 'bold'
  }
});