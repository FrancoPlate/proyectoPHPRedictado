import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import {estaBloqueado} from '../../utils/chat.js'
import {
  getHistoria,
  actualizarChat,
  eliminarMensaje,
  crearChat,
} from "../../service/chat";

import MensajesLista from "./MensajesListaComponent";
import EnviarMensaje from "./EnviarMensajeComponent";
import ChatOpciones from "./ChatOpcionesComponent";
import { EliminarUsuario } from "../../service/usuarios";

const PRIMERA_PAGINA = 5;
const PAGINA = 5;

// Saca un texto de error sin importar el formato que mande el backend
const extraerError = (error) => {
  const data = error?.response?.data;
  const e = data?.error ?? data?.mensaje ?? data?.[0];
  return Array.isArray(e) ? e.join(", ") : e;
};

const mostrarError = (error, porDefecto) => {
  toast.error(extraerError(error) || porDefecto);
};

export default function MostrarChat({
  userId,
  miId,
  chatInfo,          // datos del chat que vienen de la lista (descripcion, color, esta_bloqueado, creado_por...)
  colorPorDefecto,
  esAdmin_otro,
  soyAdmin,
  onModificado,
}) {
  const navigate = useNavigate();

  const [mensajes, setMensajes] = useState([]);
  const [hayMas, setHayMas] = useState(false);
  const [cargandoMas, setCargandoMas] = useState(false);
  const sesionExpirada = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // CARGA INICIAL
  useEffect(() => {
    let cancelado = false;

    const cargar = async () => {
      try {
        if (!localStorage.getItem("token")) {
          navigate("/login");
          return;
        }
        const historia = await getHistoria(userId, PRIMERA_PAGINA);
        if (cancelado) return;
        setMensajes([...historia].reverse());
        setHayMas(historia.length === PRIMERA_PAGINA);
      } catch (error) {
        if (cancelado) return;
        if (error.response?.status === 401) return sesionExpirada();
        mostrarError(error, "No se pudo cargar el chat");
      }
    };

    cargar();
    return () => { cancelado = true; };
  }, [userId, navigate]);

  // MENSAJES ANTERIORES
  const cargarAnteriores = async () => {
    try {
      setCargandoMas(true);
      const anteriores = await getHistoria(userId, PAGINA, mensajes.length);
      setMensajes((prev) => [...[...anteriores].reverse(), ...prev]);
      setHayMas(anteriores.length === PAGINA);
    } catch (error) {
      if (error.response?.status === 401) return sesionExpirada();
      mostrarError(error, "No se pudieron cargar más mensajes");
    } finally {
      setCargandoMas(false);
    }
  };

  // ENVIAR MENSAJE
  const enviar = async (texto) => {
    try {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return false;
      }
      const nuevo = await crearChat(userId, texto);

      if (nuevo?.id) {
        setMensajes((prev) => [...prev, nuevo]);
      } else {
        const ultimo = await getHistoria(userId, 1);
        setMensajes((prev) => [...prev, ...ultimo]);
      }

      toast.success("Mensaje enviado correctamente");
      return true;
    } catch (error) {
      if (error.response?.status === 401) {
        sesionExpirada();
        return false;
      }
      mostrarError(error, "No se pudo enviar el mensaje");
      return false;
    }
  };

  // ELIMINAR MENSAJE PROPIO
  const eliminar = async (idMensaje) => {
    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "Esta acción no se puede deshacer. Se eliminará el mensaje.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
    });
    if (!result.isConfirmed) return;

    try {
      await eliminarMensaje(idMensaje);
      setMensajes((prev) => prev.filter((m) => Number(m.id) !== Number(idMensaje)));
      toast.success("Mensaje eliminado correctamente");
    } catch (error) {
      if (error.response?.status === 401) return sesionExpirada();
      mostrarError(error, "No se pudo eliminar el mensaje");
    }
  };

  // BLOQUEAR / EDITAR DESCRIPCIÓN Y COLOR
  const modificarChat = async (datos, mensajeOk) => {
    try {
      await actualizarChat(userId, datos);
      onModificado?.(datos);   // la página actualiza la lista, y de ahí baja el nuevo estado
      toast.success(mensajeOk);
    } catch (error) {
      if (error.response?.status === 401) return sesionExpirada();
      mostrarError(error, "No se pudo modificar el chat");
    }
  };

  // ELIMINAR USUARIO (solo admin)
  const eliminarUsuario = async () => {
    try {
      await EliminarUsuario(Number(userId));
      toast.success("Usuario eliminado correctamente");
      navigate("/misChats");
      window.location.reload();
    } catch (error) {
      if (error.response?.status === 401) return sesionExpirada();
      mostrarError(error, "No se pudo eliminar el usuario");
    }
  };

  const editarContrasena = () => {
    navigate("/editarUsuario", { state: { userId } });
  };

  const bloqueado = estaBloqueado(chatInfo);
  const esperandoRespuesta =
    mensajes.length === 1 && Number(mensajes[0].enviado_por) === miId;

  let motivoDeshabilitado = "";
  if (bloqueado) motivoDeshabilitado = "Este chat está bloqueado.";
  else if (esperandoRespuesta) motivoDeshabilitado = "Esperá la respuesta para seguir escribiendo.";

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {chatInfo && (
        <div className="flex justify-end px-5 py-2 border-b border-black/10">
          <ChatOpciones
            key={chatInfo.id}
            chat={chatInfo}
            esCreador={chatInfo.creado_por === miId}
            colorPorDefecto={colorPorDefecto}
            onBloquear={() => modificarChat({ esta_bloqueado: true }, "Chat bloqueado")}
            onGuardar={(datos) => modificarChat(datos, "Chat actualizado correctamente")}
          />
        </div>
      )}

      <MensajesLista
        mensajes={mensajes}
        miId={miId}
        hayMas={hayMas}
        color={chatInfo.color}
        cargandoMas={cargandoMas}
        onCargarMas={cargarAnteriores}
        onEliminar={eliminar}
      />

      <EnviarMensaje
        onEnviar={enviar}
        color={chatInfo.color}
        esAdmin={Boolean(esAdmin_otro)}
        deshabilitado={Boolean(motivoDeshabilitado)}
        motivo={motivoDeshabilitado}
        soyAdmin={soyAdmin}
        onEliminarUsuario={eliminarUsuario}
        onEditarContrasena={editarContrasena}
        idChat={chatInfo.id??null}
      />
    </div>
  );
}