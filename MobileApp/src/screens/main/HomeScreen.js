// src/screens/main/HomeScreen.js
import React, { useCallback } from 'react';
import { View, FlatList, ActivityIndicator, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { fetchArticles, resetArticles } from '../../features/article/articleSlice';
import ArticleCard from '../../components/ArticleCard';
import CategoryChips from '../../components/CategoryChips';
import SearchBar from '../../components/SearchBar';
import EmptyState from '../../components/EmptyState';

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { items, isLoading, page, totalPages, searchQuery, category } = useSelector(s => s.articles);
  const { isDark } = useSelector(s => s.theme);

  useFocusEffect(
    useCallback(() => {
      dispatch(resetArticles());
      dispatch(fetchArticles({ page: 1, search: searchQuery, category }));
    }, [category, dispatch])
  );

  const handleLoadMore = () => {
    if (!isLoading && page < totalPages) {
      dispatch(fetchArticles({ page: page + 1, search: searchQuery, category }));
    }
  };

  return (
    <View className={`flex-1 ${isDark ? 'bg-darkBg' : 'bg-lightBg'}`}>
      <View className={`p-4 pt-12 ${isDark ? 'bg-darkCard' : 'bg-white'}`}>
        <Text className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Dev.to Clone</Text>
        <SearchBar />
      </View>

      <CategoryChips />

      <FlatList
        data={items}
        keyExtractor={item => item._id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <ArticleCard article={item} onPress={() => navigation.navigate('ArticleDetail', { slug: item.slug })} />
        )}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={isLoading && <ActivityIndicator color="#3B82F6" className="my-4" />}
        ListEmptyComponent={
          !isLoading && <EmptyState icon="newspaper-outline" title="No Articles Found" message="Try changing search or category." />
        }
      />
    </View>
  );
}