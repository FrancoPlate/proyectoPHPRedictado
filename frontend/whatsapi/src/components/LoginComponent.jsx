
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import authlogin from "../service/auth";

import '../assets/styles/colors.css'

export default function LoginComponent({ onLogin }) {
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const validarLogin = async (e) => {
        e.preventDefault();

        const ValidUsername = /^@[a-zA-Z0-9]{4,11}$/;

        if (!ValidUsername.test(username)) {
            toast.error(
                "El usuario debe comenzar con @ y tener entre 5 y 12 caracteres."
            );
            return;
        }

        const ValidPassoword =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,15}$/;

        if (!ValidPassoword.test(password)) {
            toast.error(
                "La contraseña debe tener entre 8 y 15 caracteres, una mayúscula, una minúscula, un número y un carácter especial."
            );
            return;
        }

        try {
            const response = await authlogin(username, password);
            localStorage.setItem("token", response['token']);
            await onLogin();  
            toast.success("Login Exitoso");
            navigate("/", { replace: true });

        } catch (error) {
            if (error.response?.status === 400 || error.response?.status === 401) {
                toast.error(error.response.data[0]);
            } else {
                toast.error("No se pudo verificar el usuario en el servidor.");
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">

            <ToastContainer position="top-right" autoClose={3000} />

            <form
                onSubmit={validarLogin}
                className="w-full max-w-md second-bg-color p-8 rounded-2xl shadow-xl space-y-6"
            >
                <h2 className="text-3xl font-bold text-center primary-text-color">
                    Iniciar sesión
                </h2>

                {/* USERNAME */}
                <div className="space-y-2">
                    <label className="text-sm font-medium primary-text-color">
                        Username
                    </label>

                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="@usuario123"
                        className="w-full px-4 py-3 border primary-text-color third-border-color rounded-lg outline-none focus:ring-2 focus:third-border-color"
                    />
                </div>

                {/* PASSWORD */}
                <div className="space-y-2">
                    <label className="text-sm font-medium primary-text-color">
                        Contraseña
                    </label>

                    <input
                        type={mostrarPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Ingresá tu contraseña"
                        className="w-full px-4 py-3 border primary-text-color third-border-color rounded-lg outline-none focus:ring-2 focus:third-border-color"
                    />

                    <label className="flex items-center gap-2 text-sm primary-text-color cursor-pointer">
                        <input
                            type="checkbox"
                            checked={mostrarPassword}
                            onChange={(e) => setMostrarPassword(e.target.checked)}
                            className="w-4 h-4  third-accent-color cursor-pointer"
                        />
                        Mostrar contraseña
                    </label>
                </div>

                {/* BUTTON */}
                <button
                    type="submit"
                    className="w-full third-bg-color border third-border-color second-text-color font-semibold py-3 rounded-lg transition duration-300 shadow-md cursor-pointer"
                >
                    Ingresar
                </button>

                {/* REGISTER */}
                <p className="text-center text-sm primary-text-color">
                    ¿No tenés cuenta?{" "}
                    <span
                        onClick={() => navigate("/register")}
                        className="third-text-color font-semibold cursor-pointer hover:underline"
                    >
                        Registrate
                    </span>
                </p>

            </form>
        </div>
    );
}