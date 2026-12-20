import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { crearChat } from "../../service/chat";
import EnviarMensaje from "./EnviarMensajeComponent";

export default function CrearChatComponent({ userId, esAdmin_otro, soyAdmin, onCreado }) {
  const navigate = useNavigate();
  
  // El chat se crea recién al enviar el primer mensaje
  const enviar = async (texto) => {
    try {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return false;
      }

      await crearChat(userId, texto);
      toast.success("Chat creado");
      onCreado?.();            // la página recarga la lista y pasa a mostrar el chat
      return true;
    } catch (error) {
      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return false;
      }
      const data = error?.response?.data;
      const e = data?.error ?? data?.mensaje ?? data?.[0];
      toast.error(Array.isArray(e) ? e.join(", ") : e || "No se pudo crear el chat");
      return false;
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 flex justify-center items-center">
        <p className="font-bold text-sm opacity-70 px-4 text-center">
          Todavía no hay mensajes. Escribí el primero para crear el chat.
        </p>
      </div>

      <EnviarMensaje
        onEnviar={enviar}
        esAdmin={Boolean(esAdmin_otro)}
        deshabilitado={false}
        motivo=""
        soyAdmin={soyAdmin}
      />
    </div>
  );
}
