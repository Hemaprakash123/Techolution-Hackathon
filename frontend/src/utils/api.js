// src/utils/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api', // backend base
  // You can set timeout, headers defaults etc. here
});

// Attach Authorization header if token exists in localStorage
API.interceptors.request.use(config => {
  const token = localStorage.getItem('token'); // set at login
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, error => Promise.reject(error));

export default API;
