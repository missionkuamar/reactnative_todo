import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ✅ Updated LAN IP (Metro logs ke hisab se 192.168.1.6)
export const API_BASE_URL = 'http://192.168.1.6:5000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 sec timeout taaki network issue turant pata chale
  headers: { 'Content-Type': 'application/json' },
});

// Request Interceptor (Token + Outgoing Request Log)
client.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request Setup Error:', error);
    return Promise.reject(error);
  }
);

// Response Interceptor (Success & Exact Network/Server Error Log)
client.interceptors.response.use(
  (response) => {
    console.log(`📥 API Response (${response.status}):`, response.data);
    return response;
  },
  (error) => {
    if (error.response) {
      console.error(`🔥 Server Error (${error.response.status}):`, error.response.data);
    } else if (error.request) {
      console.error('🌐 Network Error: Backend tak request nahi pahunchi! Check IP & Firewall:', API_BASE_URL);
    } else {
      console.error('⚠️ Axios Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export default client;