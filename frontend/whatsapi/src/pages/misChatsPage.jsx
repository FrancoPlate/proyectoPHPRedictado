import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { toast } from "react-toastify";

import Contact from '../components/ContactComponent.jsx';
import ChatComponent from '../components/componentsChat/ChatComponent.jsx';
import api from '../service/api.js';

function MisChats({ isAdmin, miId }) {
  const { state } = useLocation();
  const { usuarioId } = useParams();// id del OTRO usuario / id de la url
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  const [cargando, setCargando] = useState(true);   // arranca en true: aún no llegaron los chats
  const [chats, setChats] = useState([]);

  // Dado un chat, devuelve el id del otro usuario
  const interlocutorDe = useCallback(
    (chat) => chat.creado_por === miId ? chat.usuario_id : chat.creado_por,
  );

  const cargarChats = useCallback(async (signal) => {
    try {
      const response = await api.get('/chats', {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      const data = response.data;
      setChats(Array.isArray(data) ? data : (data?.chats ?? []));
    } catch (error) {
      if (axios.isCancel(error)) return;
      setChats([]);
      if (error.response?.status !== 404) {
        console.error('Error al traer los chats:', error);
        toast.error(`Error al traer los chats: ${error.response?.status ?? 'sin conexión'}`);
      }
    } finally {
      if (!signal?.aborted) setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      navigate('/');
      return;
    }
    const controller = new AbortController();
    cargarChats(controller.signal);
    return () => controller.abort();
  }, [token, navigate, cargarChats]);

  // El chat activo se deriva de la URL y de la lista
  const chatActivo = useMemo(() => {
    if (!usuarioId) return null;
    const id = Number(usuarioId);
    return chats.find((c) => interlocutorDe(c) === id) ?? null;
  }, [usuarioId, chats, interlocutorDe]);

  const chatExiste = chatActivo !== null;

  const nombre = chatActivo?.nombre_interlocutor ?? state?.nombre;
  const esAdminOtro =
    chatActivo?.interlocutor_es_admin !== undefined
      ? Boolean(chatActivo.interlocutor_es_admin)
      : Boolean(state?.isAdmin);

  const seleccionarChat = (chat) => {
    if (chat.esta_bloqueado) return;
    navigate(`/misChats/${interlocutorDe(chat)}`);
  };

  // Después de crear el chat (primer mensaje) se vuelve a pedir la lista
  const onCreado = () => cargarChats();

  // Cuando se bloquea o edita un chat, se refleja en la lista
  const onModificado = (datos) => {
    if (!chatActivo) return;
    setChats((prev) => prev.map((c) => (c.id === chatActivo.id ? { ...c, ...datos } : c)));
  };

  return (
    <div className="flex h-[59vh] w-full bg-gray-100 overflow-hidden font-sans">
      <Contact chats={chats} chatActivo={chatActivo} onSeleccionarChat={seleccionarChat} />
      <ChatComponent
        cargando={cargando}
        chatExiste={chatExiste}
        userId={usuarioId}
        miId={miId}
        nombre={nombre}
        esAdmin_otro={esAdminOtro}
        soyAdmin={isAdmin}
        chatActivo={chatActivo}
        onCreado={onCreado}
        onModificado={onModificado}
      />
    </div>
  );
}

export default MisChats;
