import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { toggleLike } from '../features/article/articleSlice';
import { Ionicons } from '@expo/vector-icons';

export default function ArticleCard({ article, onPress }) {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { isDark } = useSelector(s => s.theme);
  const isLiked = article.likes.includes(user?._id);

  return (
    <TouchableOpacity 
      className={`mb-4 rounded-xl overflow-hidden ${isDark ? 'bg-darkCard' : 'bg-white'}`}
      onPress={onPress}
    >
      {article.coverImage ? (
        <Image source={{ uri: article.coverImage }} className="w-full h-40" />
      ) : null}
      
      <View className="p-4">
        <View className="flex-row items-center mb-2">
          <Image source={{ uri: article.author.avatar || 'https://via.placeholder.com/40' }} className="w-6 h-6 rounded-full mr-2" />
          <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{article.author.name}</Text>
        </View>
        
        <Text className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{article.title}</Text>
        <Text className={`text-xs mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{article.readTime} min read • {article.category}</Text>
        
        <View className="flex-row justify-between items-center mt-2">
          <TouchableOpacity className="flex-row items-center" onPress={() => dispatch(toggleLike(article._id))}>
            <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={20} color={isLiked ? '#EF4444' : '#888'} />
            <Text className="ml-1 text-gray-500">{article.likes.length}</Text>
          </TouchableOpacity>
          <Ionicons name="bookmark-outline" size={20} color="#888" />
        </View>
      </View>
    </TouchableOpacity>
  );
}