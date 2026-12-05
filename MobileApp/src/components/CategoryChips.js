// src/components/CategoryChips.js
import React from 'react';
import { FlatList, TouchableOpacity, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setCategory } from '../features/article/articleSlice';

const categories = ['All', 'Tech', 'React', 'AI', 'Design', 'Career', 'Lifestyle'];

export default function CategoryChips() {
  const dispatch = useDispatch();
  const { category } = useSelector((s) => s.articles);
  const { isDark } = useSelector((s) => s.theme);

  return (
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={categories}
      keyExtractor={(item) => item}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
      renderItem={({ item }) => {
        const isActive = category === item;
        return (
          <TouchableOpacity
            onPress={() => dispatch(setCategory(item))}
            className={`mr-2 px-4 py-2 rounded-full ${
              isActive ? 'bg-primary' : isDark ? 'bg-darkCard' : 'bg-gray-200'
            }`}
          >
            <Text
              className={`font-medium ${
                isActive ? 'text-white' : isDark ? 'text-gray-300' : 'text-gray-700'
              }`}
            >
              {item}
            </Text>
          </TouchableOpacity>
        );
      }}
    />
  );
}