import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { register, clearError } from '../features/auth/authSlice';

export default function RegisterScreen() {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((s) => s.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 1. Redux se aane wale error aur loading state ko track karne ke liye
  useEffect(() => {
    console.log('🔄 Register State -> isLoading:', isLoading, '| error:', error);
    if (error) {
      console.error('❌ Register Error from Redux:', error);
      // debugger; // Error aate hi pause karne ke liye uncomment karein
    }
  }, [isLoading, error]);

  const handleRegister = async () => {
    console.log('🚀 Register Button Pressed with:', {
      name,
      email,
      passwordLength: password.length,
    });

    if (!name || !email || !password) {
      console.warn('⚠️ Validation Failed: Koi field khali hai', {
        name: !name,
        email: !email,
        password: !password,
      });
      return;
    }

    if (password.length < 6) {
      console.warn('⚠️ Password 6 characters se chhota hai:', password.length);
    }

    // Breakpoint: Debugger on hone par code yahan pause hoga
    debugger;

    try {
      // .unwrap() se exact API response ya error catch hoga
      const response = await dispatch(register({ name, email, password })).unwrap();
      console.log('✅ Register Success Response:', response);
    } catch (err) {
      console.error('🔥 Register Failed (Catch Block):', err);
      debugger; // Error details inspect karne ke liye
    }
  };

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="Name"
        value={name}
        onChangeText={(t) => {
          setName(t);
          if (error) {
            console.log('🧹 Clearing previous register error');
            dispatch(clearError());
          }
        }}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          if (error) dispatch(clearError());
        }}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password (min 6)"
        value={password}
        onChangeText={(t) => {
          setPassword(t);
          if (error) dispatch(clearError());
        }}
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.btn, isLoading && { opacity: 0.6 }]}
        onPress={handleRegister}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>Register</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 15,
  },
  btn: {
    backgroundColor: '#4CAF50',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { color: '#e53935', textAlign: 'center', marginBottom: 12 },
});