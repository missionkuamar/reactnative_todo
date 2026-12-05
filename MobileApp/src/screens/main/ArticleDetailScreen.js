import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, TextInput, Alert, Share } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useRoute } from '@react-navigation/native';
import Markdown from 'react-native-markdown-display';
import { Ionicons } from '@expo/vector-icons';
import client from '../../api/client';
import { toggleLike } from '../../features/article/articleSlice';

export default function ArticleDetailScreen() {
  const route = useRoute();
  const { slug } = route.params;
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { isDark } = useSelector(s => s.theme);
  
  const [article, setArticle] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => { fetchArticleAndComments(); }, []);

  const fetchArticleAndComments = async () => {
    try {
      const res = await client.get(`/articles/${slug}`);
      setArticle(res.data);
      const commentRes = await client.get(`/comments/article/${res.data._id}`);
      setComments(commentRes.data);
    } catch (err) { Alert.alert('Error', 'Failed to load'); }
  };

  const handleLike = async () => {
    const res = await dispatch(toggleLike(article._id)).unwrap();
    setArticle(prev => ({ ...prev, likes: res.likes }));
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this article: ${article.title}\n\nhttps://devto-clone.com/${article.slug}`,
      });
    } catch (error) { console.log(error); }
  };

  const postComment = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await client.post(`/comments/article/${article._id}`, { content: newComment });
      setComments([res.data, ...comments]);
      setNewComment('');
    } catch (err) { Alert.alert('Error', 'Could not post comment'); }
  };

  if (!article) return null;

  return (
    <ScrollView className={`flex-1 ${isDark ? 'bg-darkBg' : 'bg-lightBg'}`}>
      {/* Cover Image */}
      {article.coverImage && <Image source={{ uri: article.coverImage }} className="w-full h-64" />}
      
      <View className="p-4">
        {/* Title & Meta */}
        <Text className={`text-2xl font-bold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>{article.title}</Text>
        
        <View className="flex-row items-center mb-4">
          <Image source={{ uri: article.author.avatar || 'https://via.placeholder.com/40' }} className="w-8 h-8 rounded-full mr-2" />
          <Text className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{article.author.name}</Text>
          <Text className={`text-xs mx-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>• {article.readTime} min read</Text>
        </View>

        {/* Action Buttons (Like, Share, Bookmark) */}
        <View className={`flex-row justify-around py-3 border-y ${isDark ? 'border-gray-800' : 'border-gray-200'} mb-4`}>
          <TouchableOpacity className="flex-row items-center" onPress={handleLike}>
            <Ionicons name={article.likes.includes(user?._id) ? 'heart' : 'heart-outline'} size={22} color={article.likes.includes(user?._id) ? '#EF4444' : '#888'} />
            <Text className="ml-1 text-gray-500">{article.likes.length}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={handleShare}>
            <Ionicons name="share-social-outline" size={22} color="#888" />
          </TouchableOpacity>
          
          <Ionicons name="bookmark-outline" size={22} color="#888" />
        </View>

        {/* Markdown Content */}
        <Markdown
          style={{
            body: { color: isDark ? '#E0E0E0' : '#1F2937', fontSize: 16, lineHeight: 24 },
            heading1: { color: isDark ? '#FFFFFF' : '#111827' },
            code_inline: { backgroundColor: isDark ? '#333' : '#F3F4F6', color: isDark ? '#FFF' : '#111' },
          }}
        >
          {article.content}
        </Markdown>

        {/* Comments Section */}
        <Text className={`text-lg font-bold mt-8 mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Comments ({comments.length})</Text>
        
        <View className="flex-row mb-6">
          <TextInput
            className={`flex-1 p-3 rounded-xl mr-2 ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
            placeholder="Add a comment..."
            placeholderTextColor="#888"
            value={newComment}
            onChangeText={setNewComment}
          />
          <TouchableOpacity className="bg-primary p-3 rounded-xl justify-center" onPress={postComment}>
            <Ionicons name="send" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {comments.map(comment => (
          <View key={comment._id} className={`p-3 rounded-xl mb-2 ${isDark ? 'bg-darkCard' : 'bg-white'}`}>
            <Text className={`text-xs font-bold mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{comment.user.name}</Text>
            <Text className={isDark ? 'text-gray-200' : 'text-gray-800'}>{comment.content}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}