import axios from 'axios';
import { Platform } from 'react-native';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || Platform.select({
  android: 'http://10.0.2.2:5000',
  default: 'http://localhost:5000',
});

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export const elderApi = {
  getProfile: () => api.get('/api/elder/profile'),
  getDietPlan: () => api.get('/api/elder/adaptive-recommendations'),
  logMeal: (mealData) => api.post('/api/meals', mealData),
  analyzeMealText: (text) => api.post('/api/analyze-food-text', { text }),
  getLoggedMeals: (params) => api.get('/api/meals', { params }),
  triggerEmergencySos: (data) => api.post('/api/elder/emergency-sos', data),
  getCareCode: () => api.get('/api/elder/care-code'),
};

export default api;
