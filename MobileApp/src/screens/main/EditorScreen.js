import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import client from '../../api/client';
import { Ionicons } from '@expo/vector-icons';

export default function EditorScreen({ navigation }) {
  const { user } = useSelector(s => s.auth);
  const { isDark } = useSelector(s => s.theme);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Tech');
  const [tags, setTags] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.7 });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const handleSave = async (status) => {
    if (!title || !content) return Alert.alert('Error', 'Title and content required');
    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('category', category);
    formData.append('tags', tags);
    formData.append('status', status); // 'draft' or 'published'
    
    if (image) {
      const filename = image.uri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      formData.append('coverImage', { uri: image.uri, name: filename, type });
    }

    try {
      await client.post('/articles', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      Alert.alert('Success', `Article ${status === 'draft' ? 'saved to drafts' : 'published'}!`);
      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className={`flex-1 p-4 pt-12 ${isDark ? 'bg-darkBg' : 'bg-lightBg'}`}>
      <Text className={`text-xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Write Article</Text>
      
      {image && (
        <View className="mb-4 relative">
          <Image source={{ uri: image.uri }} className="w-full h-48 rounded-xl" />
          <TouchableOpacity className="absolute top-2 right-2 bg-red-500 p-1 rounded-full" onPress={() => setImage(null)}>
            <Ionicons name="close" size={16} color="white" />
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity className="bg-gray-200 p-3 rounded-xl mb-4 items-center" onPress={pickImage}>
        <Text className="text-gray-700 font-medium">Upload Cover Image</Text>
      </TouchableOpacity>

      <TextInput
        className={`p-3 rounded-xl mb-3 font-bold text-lg ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Article Title"
        placeholderTextColor="#888"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        className={`p-3 rounded-xl mb-3 ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Category (e.g. React)"
        placeholderTextColor="#888"
        value={category}
        onChangeText={setCategory}
      />

      <TextInput
        className={`p-3 rounded-xl mb-3 ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Tags (comma separated)"
        placeholderTextColor="#888"
        value={tags}
        onChangeText={setTags}
      />

      <TextInput
        className={`p-3 rounded-xl mb-4 min-h-[200px] ${isDark ? 'bg-darkCard text-white' : 'bg-white text-black'}`}
        placeholder="Write your content in Markdown..."
        placeholderTextColor="#888"
        multiline
        textAlignVertical="top"
        value={content}
        onChangeText={setContent}
      />

      <View className="flex-row justify-between mb-8">
        <TouchableOpacity 
          className={`flex-1 p-3 rounded-xl mr-2 items-center ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`}
          onPress={() => handleSave('draft')} disabled={loading}
        >
          <Text className={`font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>Save Draft</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="flex-1 bg-primary p-3 rounded-xl ml-2 items-center"
          onPress={() => handleSave('published')} disabled={loading}
        >
          <Text className="text-white font-bold">{loading ? 'Publishing...' : 'Publish'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}