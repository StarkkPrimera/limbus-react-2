import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  timeout: 10000,
  withCredentials: true,
});

api.interceptors.request.use(config => {
  config.headers.Accept = 'application/json';
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (axios.isCancel(error)) return Promise.reject(error);

    const body = error.response?.data;
    const validationErrors = body?.errors;
    if (validationErrors) {
      error.userMessage = Object.values(validationErrors).join(' ');
    } else if (error.response?.status === 404) {
      error.userMessage = 'El producto solicitado ya no existe.';
    } else if (!error.response) {
      error.userMessage = 'No se pudo conectar con la API. Revisa que el backend esté iniciado.';
    } else {
      error.userMessage = body?.detail || 'No se pudo completar la operación.';
    }
    return Promise.reject(error);
  }
);

export default api;
