import axios from 'axios';
const API_URL = import.meta.env.VITE_API_URL;
const api = axios.create({
  // Reemplaza con la URL exacta donde esté corriendo tu servidor backend
  baseURL: `${API_URL}`, 
  timeout: 5000, // Si el backend tarda más de 5 segundos, cancela la petición
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;