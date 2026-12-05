import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../../features/auth/authSlice';

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector(s => s.auth);
  const { isDark } = useSelector(s => s.theme);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View className={`flex-1 justify-center px-6 ${isDark ? 'bg-darkBg' : 'bg-lightBg'}`}>
      <Text className={`text-3xl font-bold mb-8 ${isDark ? 'text-white' : 'text-gray-900'}`}>Welcome Back 👋</Text>
      
      {error && <Text className="text-red-500 mb-4">{error}</Text>}

      <TextInput
        className={`w-full p-4 rounded-xl mb-4 ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Email"
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        className={`w-full p-4 rounded-xl mb-6 ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        className="bg-primary p-4 rounded-xl items-center"
        onPress={() => dispatch(login({ email, password }))}
        disabled={isLoading}
      >
        <Text className="text-white font-bold text-lg">{isLoading ? 'Loading...' : 'Login'}</Text>
      </TouchableOpacity>

      <TouchableOpacity className="mt-6" onPress={() => navigation.navigate('Register')}>
        <Text className="text-primary text-center">Don't have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
}