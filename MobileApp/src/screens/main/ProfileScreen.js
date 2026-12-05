// src/screens/main/ProfileScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, Alert, Switch, TextInput } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import { toggleTheme } from '../../features/theme/themeSlice';
import client from '../../api/client';
import { Ionicons } from '@expo/vector-icons';
import ArticleCard from '../../components/ArticleCard';
import EmptyState from '../../components/EmptyState';

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { isDark } = useSelector((s) => s.theme);
  
  const [myArticles, setMyArticles] = useState([]);
  const [activeTab, setActiveTab] = useState('published'); // 'published' | 'drafts'
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio || '');

  useEffect(() => {
    fetchMyArticles();
  }, []);

  const fetchMyArticles = async () => {
    try {
      const res = await client.get('/articles/my-articles');
      setMyArticles(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => dispatch(logout()) },
    ]);
  };

  const handleUpdateBio = async () => {
    try {
      await client.put('/auth/profile', { bio });
      setIsEditing(false);
      Alert.alert('Success', 'Bio updated!');
      // Note: actual user state update needs a fetch, but we keep it simple here
    } catch (error) {
      Alert.alert('Error', 'Failed to update bio');
    }
  };

  const filteredArticles = myArticles.filter((a) => a.status === activeTab);

  return (
    <View className={`flex-1 ${isDark ? 'bg-darkBg' : 'bg-lightBg'}`}>
      {/* Header Profile Info */}
      <View className={`p-6 pt-12 items-center ${isDark ? 'bg-darkCard' : 'bg-white'}`}>
        <Image
          source={{ uri: user?.avatar || 'https://via.placeholder.com/100' }}
          className="w-24 h-24 rounded-full mb-4 border-2 border-primary"
        />
        <Text className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
          {user?.name}
        </Text>
        <Text className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          {user?.email}
        </Text>

        {/* Bio Section */}
        {isEditing ? (
          <View className="w-full mt-4">
            <TextInput
              className={`w-full p-3 rounded-xl mb-2 ${isDark ? 'bg-darkBg text-white' : 'bg-gray-100 text-black'}`}
              value={bio}
              onChangeText={setBio}
              placeholder="Write your bio..."
              multiline
            />
            <TouchableOpacity className="bg-primary p-2 rounded-lg items-center" onPress={handleUpdateBio}>
              <Text className="text-white font-bold">Save Bio</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={() => setIsEditing(true)} className="mt-3 flex-row items-center">
            <Text className={`text-center ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              {user?.bio || 'Tap to add bio...'}
            </Text>
            <Ionicons name="pencil" size={14} color="#888" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        )}

        {/* Dark Mode & Logout */}
        <View className="flex-row justify-between w-full mt-6 px-4">
          <View className="flex-row items-center">
            <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color={isDark ? '#fff' : '#000'} />
            <Text className={`ml-2 ${isDark ? 'text-white' : 'text-black'}`}>Dark Mode</Text>
            <Switch
              value={isDark}
              onValueChange={() => dispatch(toggleTheme())}
              className="ml-2"
            />
          </View>
          <TouchableOpacity onPress={handleLogout} className="flex-row items-center">
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text className="text-red-500 ml-1 font-medium">Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs (Published / Drafts) */}
      <View className={`flex-row border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
        {['published', 'draft'].map((tab) => (
          <TouchableOpacity
            key={tab}
            className={`flex-1 py-3 items-center ${
              activeTab === tab ? 'border-b-2 border-primary' : ''
            }`}
            onPress={() => setActiveTab(tab)}
          >
            <Text
              className={`font-bold capitalize ${
                activeTab === tab ? 'text-primary' : isDark ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              {tab === 'draft' ? 'Drafts' : 'Published'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* My Articles List */}
      <FlatList
        data={filteredArticles}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <ArticleCard
            article={item}
            onPress={() => navigation.navigate('ArticleDetail', { slug: item.slug })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="document-outline"
            title={`No ${activeTab} articles`}
            message={`You haven't ${activeTab === 'draft' ? 'saved any drafts' : 'published anything'} yet.`}
          />
        }
      />
    </View>
  );
}