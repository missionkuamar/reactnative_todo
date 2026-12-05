import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { login, clearError } from '../features/auth/authSlice';

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // 1. Redux se aane wale error aur loading state ko track karne ke liye
  useEffect(() => {
    console.log('🔄 Auth State Changed -> isLoading:', isLoading, '| error:', error);
    if (error) {
      console.error('❌ Login Error from Redux:', error);
      // debugger; // Agar error aate hi code pause karna ho to is line ko uncomment karein
    }
  }, [isLoading, error]);

  const handleLogin = async () => {
    console.log('🚀 Login Button Pressed with:', { email, password: password ? '***' : 'EMPTY' });

    if (!email || !password) {
      console.warn('⚠️ Validation Failed: Email ya Password khali hai');
      return;
    }

    // Breakpoint: Jab Chrome/Flipper debugger on hoga to code yahan ruk jayega
    debugger; 

    try {
      // .unwrap() use karne se Redux thunk ka exact success ya error yahan catch hoga
      const response = await dispatch(login({ email, password })).unwrap();
      console.log('✅ Login Success Response:', response);
    } catch (err) {
      console.error('🔥 Login Failed (Catch Block):', err);
      debugger; // Error aane par exact reason inspect karne ke liye
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.heading}>Welcome Back 👋</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={(t) => {
          setEmail(t);
          if (error) {
            console.log('🧹 Clearing previous error');
            dispatch(clearError());
          }
        }}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.btn, isLoading && { opacity: 0.6 }]}
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>Login</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>New here? Create account</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  heading: { fontSize: 26, fontWeight: '700', marginBottom: 24, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 15,
  },
  btn: {
    backgroundColor: '#2196F3',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  link: { color: '#2196F3', textAlign: 'center', marginTop: 16 },
  error: { color: '#e53935', textAlign: 'center', marginBottom: 12 },
});