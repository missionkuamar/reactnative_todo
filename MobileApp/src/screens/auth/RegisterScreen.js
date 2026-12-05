// src/screens/auth/RegisterScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../../features/auth/authSlice';

export default function RegisterScreen({ navigation }) {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((s) => s.auth);
  const { isDark } = useSelector((s) => s.theme);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = () => {
    if (!name || !email || !password) return Alert.alert('Error', 'All fields are required');
    dispatch(register({ name, email, password }));
  };

  return (
    <View className={`flex-1 justify-center px-6 ${isDark ? 'bg-darkBg' : 'bg-lightBg'}`}>
      <Text className={`text-3xl font-bold mb-8 ${isDark ? 'text-white' : 'text-gray-900'}`}>
        Create Account 🚀
      </Text>

      {error && <Text className="text-red-500 mb-4">{error}</Text>}

      <TextInput
        className={`w-full p-4 rounded-xl mb-4 ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Full Name"
        placeholderTextColor="#888"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        className={`w-full p-4 rounded-xl mb-4 ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Email"
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        className={`w-full p-4 rounded-xl mb-6 ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Password (min 6 chars)"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        className="bg-primary p-4 rounded-xl items-center"
        onPress={handleRegister}
        disabled={isLoading}
      >
        <Text className="text-white font-bold text-lg">{isLoading ? 'Creating...' : 'Register'}</Text>
      </TouchableOpacity>

      <TouchableOpacity className="mt-6" onPress={() => navigation.goBack()}>
        <Text className="text-primary text-center">Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}