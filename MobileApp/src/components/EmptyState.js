// src/components/EmptyState.js
import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';

export default function EmptyState({ icon = 'document-text-outline', title = 'No Data Found', message = 'There is nothing to show here.' }) {
  const { isDark } = useSelector((s) => s.theme);

  return (
    <View className="flex-1 items-center justify-center py-20 px-4">
      <Ionicons name={icon} size={60} color={isDark ? '#444' : '#ccc'} />
      <Text className={`text-xl font-bold mt-4 ${isDark ? 'text-white' : 'text-gray-800'}`}>
        {title}
      </Text>
      <Text className={`text-center mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
        {message}
      </Text>
    </View>
  );
}