import React, { useState, useEffect,useCallback  } from 'react'
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ChatsPage from './pages/misChatsPage.jsx'
import StartPage from './pages/StartPage.jsx'
import Register from './pages/RegistroPage.jsx'
import EditarPage from './pages/EditUserPage.jsx'
import Login from './pages/LoginPage.jsx'
import MainLayout from './layout/MainLayout.jsx'
import api from './service/api.js';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [name, setName] = useState('');
  const [miId, setMiId] = useState(null);
  const token = localStorage.getItem('token');
  

  const limpiarSesion = useCallback(() => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setIsAdmin(false);
    setName('');
  }, []);

  const cargarUsuario = useCallback(async (signal) => {
    const token = localStorage.getItem('token');
    if (!token) {
      limpiarSesion();
      return;
    }
    try {
      const response = await api.get('/usuario', {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      setName(response.data.nombre);
      setIsAdmin(!!response.data.isAdmin);
      setMiId(response.data.id);
      setIsLoggedIn(true);
    } catch (error) {
      if (axios.isCancel(error)) return;
      if (error.response) {
        limpiarSesion();
        toast.error(`Sesión expirada o inválida (Error ${error.response.status})`);
      }
    }
  }, [limpiarSesion]);

  
  useEffect(() => {
    const controller = new AbortController();
    cargarUsuario(controller.signal);
    return () => controller.abort();
  }, [cargarUsuario]);

  
  useEffect(() => {
    const id = api.interceptors.response.use(
      (res) => res,
      (error) => {
        const esLogin = error.config?.url?.includes('/login');
        if (error.response?.status === 401 && !esLogin && localStorage.getItem('token')) {
          limpiarSesion();
          toast.error('Tu sesión expiró. Inicia sesión nuevamente.');
        }
        return Promise.reject(error);
      }
    );
    return () => api.interceptors.response.eject(id);
  }, [limpiarSesion]);

  //Función para cerrar sesión (Log out)
  const handleLogout = () => {
    const token = localStorage.getItem('token'); 
    api.post('/logout',{}, {
          headers: {
            'Authorization': `Bearer ${token}`
          },
    })
    .then(response => {
        toast.success(`Sesión cerrada correctamente.`);
    })
    .catch(error => {
        toast.error(`Error: ${error.status}. Hubo un problema al intentar cerrar sesión.`);
        console.error(`Error: ${error.status}. Hubo un problema al intentar cerrar sesión:, ${error}`);
    }).finally( e => {
        localStorage.removeItem('token');
        setIsLoggedIn(false);
        setIsAdmin(false);
        setName('');
    })
  };
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route element={<MainLayout datos={name} isLoggedIn={isLoggedIn} onLogout={handleLogout}/>}>
          <Route path="/" element={<StartPage logueado={isLoggedIn} isAdmin={isAdmin}/>} />
          <Route path="/misChats" element={<ChatsPage miId={miId} isAdmin={isAdmin}/>} />
          <Route path="/misChats/:usuarioId" element={<ChatsPage miId={miId} isAdmin={isAdmin}/>} />
          <Route path="/editarUsuario" element={<EditarPage onLogin={cargarUsuario}/>} />
        </Route>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login onLogin={cargarUsuario}/>} />

        
      </Routes>
    </Router>
  )
}

export default App
