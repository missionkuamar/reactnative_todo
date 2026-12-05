import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTodos,
  deleteTodo,
  updateTodo,
} from '../features/todo/todoSlice';
import { logout } from '../features/auth/authSlice';

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { items, isLoading } = useSelector((s) => s.todos);
  const { user } = useSelector((s) => s.auth);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      dispatch(fetchTodos());
    }, [dispatch])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchTodos());
    setRefreshing(false);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete', 'Pakka delete karna hai?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => dispatch(deleteTodo(id)),
      },
    ]);
  };

  const toggleComplete = (todo) => {
    dispatch(updateTodo({ id: todo._id, updates: { completed: !todo.completed } }));
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Logout karna hai?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => dispatch(logout()) },
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleComplete(item)}>
        <Text
          style={[
            styles.title,
            item.completed && { textDecorationLine: 'line-through', color: '#999' },
          ]}
        >
          {item.title}
        </Text>
        {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.editBtn}
        onPress={() => navigation.navigate('TodoForm', { todo: item })}
      >
        <Text style={styles.btnText}>Edit</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => handleDelete(item._id)}
      >
        <Text style={styles.btnText}>Del</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.hello}>Hi, {user?.name || 'User'} 👋</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      {isLoading && items.length === 0 ? (
        <ActivityIndicator size="large" color="#2196F3" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>Koi todo nahi hai. Add karo!</Text>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('TodoForm', { todo: null })}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 12 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  hello: { fontSize: 16, fontWeight: '600' },
  logout: { color: '#e53935', fontWeight: '600' },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
  },
  title: { fontSize: 16, fontWeight: '600' },
  desc: { fontSize: 13, color: '#666', marginTop: 4 },
  editBtn: { backgroundColor: '#4CAF50', padding: 8, borderRadius: 6, marginLeft: 6 },
  deleteBtn: { backgroundColor: '#e53935', padding: 8, borderRadius: 6, marginLeft: 6 },
  btnText: { color: '#fff', fontSize: 12 },
  empty: { textAlign: 'center', marginTop: 50, color: '#999' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#2196F3',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  fabText: { color: '#fff', fontSize: 30, lineHeight: 34 },
});