import { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate, useLocation } from "react-router-dom";
import '../assets/styles/colors.css'
import {
  getUsuario,
  updateUsuario
} from "../service/usuarios";

export default function EditUser({ onLogin }) {
  const [nombre, setNombre] = useState("");
  const [publicCheck, setPublicCheck] = useState(0);
  const [contraseña, setContraseña] = useState("");
  const [repeContraseña, setRepeContraseña] = useState("");
  const [verContraseñas, setVerContraseñas] = useState(false);
  const [user, setUser] = useState({});
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Si recibe userId desde el chat, está editando otro usuario
  const userId = location.state?.userId;
  const editandoOtroUsuario = Boolean(userId);

  // CARGAR USUARIO
  useEffect(() => {
    const cargarUsuario = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          navigate("/login");
          return;
        }

        const payload = JSON.parse(atob(token.split(".")[1]));
        const idUsuario = userId ?? payload.usuario;

        const usuario = await getUsuario(idUsuario);

        setUser(usuario);
        setNombre(usuario.nombre ?? "");
        setPublicCheck(Number(usuario.es_publico));
      } catch (error) {
        console.error(error);

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }

        toast.error("No se pudo cargar el usuario");
      }
    };

    cargarUsuario();
  }, [userId, navigate]);

  // ACTUALIZAR DATOS
  const actualizardato = async (e) => {
    e.preventDefault();

    const nombreLimpio = nombre.trim();
    const nombreCambio =
      !editandoOtroUsuario && nombreLimpio !== (user.nombre ?? "").trim();

    // VALIDAR NOMBRE (solo si es el perfil propio y cambió)
    if (nombreCambio) {
      if (nombreLimpio.length === 0) {
        toast.error("El nombre no puede estar vacío");
        return;
      }

      if (nombreLimpio.length < 2 || nombreLimpio.length > 50) {
        toast.error("El nombre debe tener entre 2 y 50 caracteres");
        return;
      }

      if (!/^[\p{L}\s]+$/u.test(nombreLimpio)) {
        toast.error("El nombre solo puede contener letras y espacios");
        return;
      }
    }

    // VALIDAR CONTRASEÑA
    if (contraseña !== "" || repeContraseña !== "") {
      const passwordValida =
        contraseña.length >= 8 &&
        contraseña.length <= 15 &&
        /[a-z]/.test(contraseña) &&
        /[A-Z]/.test(contraseña) &&
        /[0-9]/.test(contraseña) &&
        /[^a-zA-Z0-9\s]/.test(contraseña); // especial: no letra, no número, no espacio

      if (!passwordValida) {
        toast.error(
          "La contraseña debe tener entre 8 y 15 caracteres, al menos una minúscula, una mayúscula, un número y un carácter especial."
        );
        return;
      }

      if (contraseña !== repeContraseña) {
        toast.error("Las contraseñas no coinciden");
        return;
      }
    }

    // ARMAR SOLO LO NECESARIO
    const datos = {};

    if (editandoOtroUsuario) {
      // Si edita a otro usuario, solamente modifica la contraseña
      if (contraseña !== "") datos.password = contraseña;
    } else {
      if (nombreCambio) datos.nombre = nombreLimpio;

      if (Number(publicCheck) !== Number(user.es_publico)) {
        datos.is_public = Number(publicCheck);
      }

      if (contraseña !== "") datos.password = contraseña;
    }

    // COMPROBAR SI HUBO CAMBIOS
    if (Object.keys(datos).length === 0) {
      toast.info("No modificaste ningún dato");
      return;
    }

    // ENVIAR PETICIÓN
    try {
      setCargando(true);

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const payload = JSON.parse(atob(token.split(".")[1]));
      const idUsuario = userId ?? payload.usuario;

      const respuesta = await updateUsuario(idUsuario, datos);

      // ACTUALIZAR ESTADO (sin password y mapeando is_public -> es_publico)
      const { password, is_public, ...resto } = datos;
      const usuarioActualizado = {
        ...user,
        ...resto,
        ...(is_public !== undefined && { es_publico: is_public }),
        ...(respuesta?.usuario ?? {})
      };
      await onLogin();  
      setUser(usuarioActualizado);
      setNombre(usuarioActualizado.nombre ?? "");
      setPublicCheck(Number(usuarioActualizado.es_publico));

      setContraseña("");
      setRepeContraseña("");

      toast.success(
        editandoOtroUsuario
          ? "Contraseña modificada correctamente"
          : "Usuario actualizado correctamente"
      );
    } catch (error) {
      console.error(error);

      if (error.response?.status === 401) {
        toast.error("Sesión vencida");
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      toast.error(
        error.response?.data?.error?.[0] ||
          error.response?.data?.[0] ||
          "Error al actualizar el usuario"
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="w-full max-w-md second-bg-color p-8 rounded-2xl shadow-xl space-y-6">
        {/* ENCABEZADO */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-center primary-text-color">
            {editandoOtroUsuario ? "Modificar contraseña" : "Mi perfil"}
          </h1>

          <p className=" text-center primary-text-color mt-2">
            {editandoOtroUsuario
              ? "Modificá la contraseña del usuario que solicitó el cambio"
              : "Administrá tu información personal"}
          </p>
        </div>

        <form onSubmit={actualizardato} className="space-y-6">
          {/* NOMBRE */}
          <div>
            <label className="text-sm font-medium primary-text-color">
              Nombre
            </label>

            <input
              type="text"
              value={nombre}
              maxLength={50}
              disabled={editandoOtroUsuario}
              placeholder="Ingresá tu nuevo nombre"
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-4 py-3 border primary-text-color third-border-color rounded-lg outline-none focus:ring-2 focus:third-border-color"
            />
          </div>

          {/* PERFIL PUBLICO */}
          <div className="flex items-center justify-between bg-transparent rounded-xl p-4 border third-border-color">
            <div>
              <p className="text-sm font-medium primary-text-color">Perfil público</p>

              <p className="text-sm font-medium primary-text-color">
                Permitir que otros vean tu perfil
              </p>
            </div>

            <input
              type="checkbox"
              checked={publicCheck === 1}
              disabled={editandoOtroUsuario}
              onChange={(e) => setPublicCheck(e.target.checked ? 1 : 0)}
              className="w-4 h-4 third-accent-color cursor-pointer"
              
            />
          </div>

          {/* NUEVA CONTRASEÑA */}
          <div>
            <label className="text-sm font-medium primary-text-color">
              Nueva contraseña
            </label>

            <input
              type={verContraseñas ? "text" : "password"}
              value={contraseña}
              maxLength={15}
              placeholder="Ingresá tu nueva contraseña"
              onChange={(e) => setContraseña(e.target.value)}
              className="w-full px-4 py-3 border primary-text-color third-border-color rounded-lg outline-none focus:ring-2 focus:third-border-color"
            />
          </div>

          {/* REPETIR CONTRASEÑA */}
          <div>
            <label className="text-sm font-medium primary-text-color">
              Repetir contraseña
            </label>

            <input
              type={verContraseñas ? "text" : "password"}
              value={repeContraseña}
              maxLength={15}
              placeholder="Repetí tu contraseña"
              onChange={(e) => setRepeContraseña(e.target.value)}
              className="w-full px-4 py-3 border primary-text-color third-border-color rounded-lg outline-none focus:ring-2 focus:third-border-color"
            />
          </div>

          {/* MOSTRAR CONTRASEÑAS */}
          <button
            type="button"
            onClick={() => setVerContraseñas(!verContraseñas)}
            className="font-bold text-center primary-text-color opacity-25 transition duration-300 hover:opacity-100"
          >
            {verContraseñas ? "Ocultar contraseñas" : "Mostrar contraseñas"}
          </button>

          {/* ACTUALIZAR */}
          <button
            type="submit"
            disabled={cargando}
            className="w-full third-bg-color border third-border-color second-text-color font-semibold py-3 rounded-lg transition duration-300 shadow-md cursor-pointer"
          >
            {cargando
              ? "Actualizando..."
              : editandoOtroUsuario
                ? "Modificar contraseña"
                : "Actualizar perfil"}
          </button>

          {/* VOLVER */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium py-3 rounded-xl transition"
          >
            Volver
          </button>
        </form>
      </div>
    </div>
  );
}