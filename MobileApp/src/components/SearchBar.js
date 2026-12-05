// src/components/SearchBar.js
import React, { useState, useEffect } from 'react';
import { View, TextInput } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchQuery, resetArticles, fetchArticles } from '../features/article/articleSlice';
import { Ionicons } from '@expo/vector-icons';

export default function SearchBar() {
  const dispatch = useDispatch();
  const { searchQuery, category } = useSelector((s) => s.articles);
  const { isDark } = useSelector((s) => s.theme);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  // Debounce Effect
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== searchQuery) {
        dispatch(setSearchQuery(localSearch));
        dispatch(resetArticles());
        dispatch(fetchArticles({ page: 1, search: localSearch, category }));
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [localSearch, category, dispatch]);

  return (
    <View className={`flex-row items-center px-4 py-3 rounded-xl ${isDark ? 'bg-darkCard' : 'bg-gray-100'}`}>
      <Ionicons name="search" size={20} color="#888" />
      <TextInput
        className={`flex-1 ml-2 text-base ${isDark ? 'text-white' : 'text-black'}`}
        placeholder="Search articles by title or tags..."
        placeholderTextColor="#888"
        value={localSearch}
        onChangeText={setLocalSearch}
      />
    </View>
  );
}