
# WhapsAjo 💬

Aplicación web de mensajería instantánea desarrollada con **React** y **Tailwind CSS**.

---

## 📋 Requisitos previos

Antes de comenzar, asegurate de tener instalado:
* [Node.js](https://nodejs.org/) (versión 18 o superior recomendada)
* `npm` (viene incluido con Node.js)

---

## 🚀 Instalación del proyecto

### 1. Clonar el repositorio (o ubicarse en la carpeta del proyecto)
Abrí una terminal en la carpeta raíz del proyecto (donde se encuentra el archivo `package.json`).

### 2. Instalar las dependencias existentes
Si ya contás con el `package.json` del proyecto, ejecutá el siguiente comando para generar la carpeta `node_modules` automáticamente:

```bash
npm install
```

---
### 3. Crear el archivo de variables de entorno

Crear un archivo llamado `.env` dentro de la carpeta `frontend/whatsapi`.

Agregar el siguiente contenido:

    VITE_API_URL=http://localhost:8000

**Importante:** Se debe reemplazar `http://localhost:8000` por la URL y el puerto donde se encuentre ejecutándose el backend. Es decir, hay que configurar la dirección correspondiente al backend para que el frontend pueda comunicarse correctamente con él.

---

### 4. Ejecutar el frontend

Desde una terminal, ubicarse dentro de la carpeta `frontend/whatsapi` y ejecutar:

    npm run dev

Una vez iniciado, la terminal mostrará la URL local desde la cual se podrá acceder al frontend.
## 📦 Instalación manual de librerías

Si estás configurando el proyecto desde cero y necesitás instalar cada librería individualmente, ejecutá los siguientes comandos en tu terminal:

### Instalación completa en un solo comando
```bash
npm install react react-dom@^19.3.1 react-router-dom@^7.18.5 axios@^1.21.1 react-toastify@^11.2.0 sweetalert2@^11.26.26 tailwindcss@^4.3.5 @tailwindcss/vite
```

### Instalación paso a paso por librería

1. **React y React DOM** (Núcleo de la interfaz):
   ```bash
   npm install react react-dom@^19.3.1
   ```

2. **Tailwind CSS v4** (Estilos y diseño responsivo):
   ```bash
   npm install tailwindcss@^4.3.5 @tailwindcss/vite
   ```

3. **React Router DOM** (Navegación y rutas entre vistas):
   ```bash
   npm install react-router-dom@^7.18.5
   ```

4. **Axios** (Peticiones HTTP al backend/API):
   ```bash
   npm install axios@^1.21.1
   ```

5. **React Toastify** (Notificaciones emergentes tipo *toast*):
   ```bash
   npm install react-toastify@^11.2.0
   ```

6. **SweetAlert2** (Alertas y ventanas modales de confirmación):
   ```bash
   npm install sweetalert2@^11.26.26
   ```

---

## ▶️ Ejecutar en entorno de desarrollo

Una vez instaladas todas las dependencias, iniciá el servidor local con:

```bash
npm run dev
```

Luego abrí en tu navegador la URL que te indique la terminal (por lo general `http://localhost:5173`).

---

## 🛠️ Stack Tecnológico

| Librería | Versión | Uso en el proyecto |
| :--- | :--- | :--- |
| `react-dom` | `^19.3.1` | Renderizado de componentes en el DOM |
| `tailwindcss` | `^4.3.5` | Estilizado y arquitectura visual |
| `react-router-dom` | `^7.18.5` | Enrutamiento entre pantallas |
| `axios` | `^1.21.1` | Comunicación con servicios externos |
| `react-toastify` | `^11.2.0` | Avisos rápidos no intrusivos |
| `sweetalert2` | `^11.26.26` | Modales de confirmación (bloqueos, acciones) |

## 🔌 Cambios en la API (Endpoints)

A continuación se detallan los nuevos endpoints agregados y las modificaciones realizadas sobre el backend para soportar la interfaz:

### ✨ Endpoints Agregados

* **`GET /usuario`** *(Requiere autenticación vía `IsLoggedMiddleware`)*
  * **Controlador:** `UserController::ObtenerUser`
  * **Descripción:** Obtiene los datos básicos del usuario actualmente logueado (`id`, `nombre` y su estado/rol de administrador `es_admin`) a partir del token de sesión.

---

### 🛠️ Endpoints Modificados

* **`listarChatsDeUsuario`**
  * **Cambio realizado:** Se actualizó la consulta a la base de datos para que, además de los datos habituales de cada conversación, devuelva el **color personalizado** asignado al chat y ademas devuelve el campo "is.admin" del otro usuario.

    
* **Edición de perfil de usuario**
  * **Corrección:** Se solucionó un bug por el cual, al actualizar los datos del perfil sin enviar una nueva contraseña, se sobrescribía/alteraba la contraseña actual del usuario en la base de datos.
* **`crearUsuario`**
  * **Corrección:** Se ajustaron y corrigieron validaciones y errores de tipado en los parámetros recibidos durante el registro de un nuevo usuario.
**
* **`newChat`**
  * **Cambio realizado:** se modifico el status code de 401 a 403 para evitar conflictos con el token invalido ect.

* **getChats y getHistory**
  * **Cambio realizado:** se modificaron para que devuelva un unico array, antes devolvia un array de array.
* **Login**
  * **Corrección** ahora devuele un array con el mensaje "usuario logueado" y el token.
* **editarUsuario**
  * **Corrección** se valido que el nombre solo contenga letras.
* **Modificaciones pedidas**
  * se agrego dos capas que fuerzan los tipos de datos, en el back fuerza antes de enviarlo al frontend, así no depende del entorno y en el frontend se agrego una funcion que fuerza el estado estaBloqueado a un int. 
