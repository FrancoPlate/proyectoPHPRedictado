import { useRef, useEffect } from 'react';
import Chat from './MostrarChatComponent.jsx';
import CrearChat from './CrearChatComponent.jsx';
import {claseDeTexto} from "../../utils/colores"
const COLOR_POR_DEFECTO = "#FFE77A";

function ChatComponent({
  cargando,
  chatExiste,
  userId,
  nombre,
  esAdmin_otro,
  soyAdmin,
  miId,
  chatActivo,
  onCreado,
  onModificado,
}) {
  let contenido;
  const contenedorRef = useRef(null);
  const fondo = chatActivo?.color || COLOR_POR_DEFECTO;

  useEffect(() => {
    if (contenedorRef.current) {
      contenedorRef.current.style.backgroundColor = fondo;
    }
  }, [fondo]);

  if (!userId) {
    contenido = (
      <div className="flex-1 flex items-center justify-center">
        <p className="font-bold text-sm opacity-70 px-4 text-center">
          Elegí un chat de la lista o un usuario para empezar a escribir.
        </p>
      </div>
    );
  } else if (cargando) {
    // evita mostrar "crear chat" mientras todavía no sabemos si ya existe
    contenido = (
      <div className="flex-1 flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-amber-400" role="status" aria-label="Cargando" />
      </div>
    );
  } else if (chatExiste) {
    
    //ver esto ->
    contenido = (
      <Chat
        key={userId}   // al cambiar de chat se reinicia el componente completo
        userId={userId}
        miId={miId}
        chatInfo={chatActivo}
        colorPorDefecto={COLOR_POR_DEFECTO}
        esAdmin_otro={esAdmin_otro}
        soyAdmin={soyAdmin}
        onModificado={onModificado}
      />
    );
  } else {
    contenido = (
      <CrearChat
        key={userId}
        userId={userId}
        nombre={nombre}
        esAdmin_otro={esAdmin_otro}
        soyAdmin={soyAdmin}
        onCreado={onCreado}
      />
    );
  }
  
  

  return (
    <div
      className={`w-2/3  flex flex-col border-l second-border-color overflow-hidden second-text-color`}
      ref={contenedorRef}
    >
      <div className="px-5 py-4 border-b border-black/10">
        <h1 className={`text-xl font-bold ${claseDeTexto(fondo)}`}>{nombre ?? "Chat"}</h1>
      </div>
      {contenido}
    </div>
  );
}

export default ChatComponent;
