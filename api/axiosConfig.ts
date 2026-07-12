import axios from 'axios';
import { Alert } from 'react-native';

const port = '3000';

// IMPORTANT: Palitan ito ng IPv4 address ng PC mo.
// Run "ipconfig" sa terminal -> hanapin ang "IPv4 Address" (e.g. 192.168.1.10).
// Dapat magkapareho ng Wi-Fi network ang phone at PC.
const myIP = '192.168.1.105';

const baseURL = `http://${myIP}:${port}`;

// axios create
const api = axios.create({
  baseURL: baseURL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.response.use(
  (response: any) => response,
  (error: any) => {
    if (!error.response) {
      Alert.alert(
        'Network Error',
        "Can't connect to the server. Please check your network connection or ensure the server is running."
      );
    }
    return Promise.reject(error);
  }
);

export default api;
