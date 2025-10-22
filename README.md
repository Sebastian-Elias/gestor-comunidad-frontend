# 🙏 Iglesia Platform Frontend

### Interfaz Web para la Gestión Integral de Iglesias Cristianas

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,ts,vite,tailwind" alt="Tech Stack" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/react-18.3.1-61dafb?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/vite-5.4.2-646CFF?logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/typescript-5.6.2-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License" />
</p>

---

Aplicación web desarrollada con **React**, **Vite** y **TypeScript**, que funciona como el **frontend de la plataforma Iglesia Platform**.  
Permite gestionar **miembros, finanzas, eventos, usuarios y contenidos** dentro de un entorno moderno, seguro y responsivo.

> 🧩 **Backend del proyecto:** [gestor-comunidad-backend](https://github.com/Sebastian-Elias/gestor-comunidad-backend)

---

## ✨ Módulos Principales

### 🔐 Autenticación (`auth`)

- Inicio de sesión con JWT.
- Sistema de invitaciones por correo.
- Recuperación de contraseñas.
- Control de acceso por roles (Admin, Pastor, Líder, Miembro).

### 👥 Miembros (`members`)

- Registro y edición de miembros.
- Información espiritual y de contacto.
- Visualización de cumpleaños y aniversarios.

### 💰 Finanzas (`finance`)

- Control de ingresos y egresos.
- Categorización de transacciones.
- Gráficos e informes financieros.

### 📰 Blog (`blog`)

- Creación y edición de artículos.
- Soporte para imágenes y contenido enriquecido.
- Filtro por categorías y búsqueda.

### 🎉 Eventos (`events`)

- Creación y gestión de eventos.
- Integración con el calendario.
- Notificaciones y detalles.

### 📊 Dashboard (`dashboard`)

- Panel con métricas clave de miembros, finanzas y eventos.
- Gráficos dinámicos (Recharts).
- Indicadores visuales de estado.

### 👤 Usuarios (`users`)

- Creación, edición y eliminación de usuarios.
- Asignación de roles y permisos.

---

## 🛠️ Tecnologías Utilizadas

- ⚛️ **React 18+**
- ⚡ **Vite**
- 💙 **TypeScript**
- 🎨 **TailwindCSS**
- 🧭 **React Router DOM**
- 🔗 **Axios**
- 📈 **Recharts**
- 💬 **TanStack Query (React Query)**
- 🧱 **Shadcn/UI** y **Lucide Icons**

---

## 🚀 Comenzando

### 🔧 Prerrequisitos

- Node.js 18+
- npm o yarn
- Backend ejecutándose localmente → [Guía Backend](https://github.com/Sebastian-Elias/gestor-comunidad-backend)

---

### ⚙️ Instalación

```bash
# Clonar el repositorio
git clone https://github.com/Sebastian-Elias/gestor-comunidad-frontend.git
cd gestor-comunidad-frontend

# Instalar dependencias
npm install
⚙️ Configuración del entorno
Crea un archivo .env en la raíz del proyecto basado en el ejemplo:

bash
Copiar código
VITE_API_URL=http://localhost:3000
VITE_APP_NAME=Iglesia Platform
VITE_DEFAULT_ROLE=MEMBER
▶️ Ejecución
bash
Copiar código
# Modo desarrollo
npm run dev

# Compilar para producción
npm run build

# Vista previa del build
npm run preview
La aplicación se ejecutará en 👉 http://localhost:5173

🏗️ Estructura del Proyecto
bash
Copiar código
src/
├── api/             # Configuración de Axios y endpoints
├── components/      # Componentes UI reutilizables
├── context/         # Contextos globales (usuario, tema, autenticación, etc.)
├── pages/           # Páginas principales (rutas de alto nivel)
├── types/           # Tipos y definiciones TypeScript
├── utils/           # Funciones y helpers generales
├── features/        # Módulos funcionales (cada uno con su lógica propia)
│   ├── auth/        # Autenticación e invitaciones
│   ├── blog/        # Gestión de artículos y contenido
│   ├── dashboard/   # Panel de control y métricas
│   ├── events/      # Eventos y calendario
│   ├── finance/     # Finanzas e informes
│   ├── members/     # Gestión de miembros
│   └── users/       # Administración de usuarios
├── App.tsx          # Componente raíz
├── main.tsx         # Punto de entrada de la aplicación
└── App.css          # Estilos globales
📦 Scripts Disponibles
bash
Copiar código
npm run dev       # Inicia el entorno de desarrollo
npm run build     # Compila la app para producción
npm run preview   # Servir build localmente
npm run lint      # Linter de código
npm run format    # Formatear con Prettier
🔐 Roles del Sistema
Rol	Permisos
Admin	Acceso completo a todos los módulos
Pastor/Pastora	Gestión espiritual, eventos y finanzas
Líder	Gestión parcial de miembros y blog
Miembro	Acceso básico al dashboard y perfil personal

🤝 Contribución
¡Las contribuciones son bienvenidas! 🙌
Para colaborar:

Realiza un fork del proyecto

Crea una rama para tu cambio

bash
Copiar código
git checkout -b feature/nueva-funcionalidad
Haz tus commits y push

Abre un Pull Request

📄 Licencia
Este proyecto está bajo la Licencia MIT.
Consulta el archivo LICENSE para más detalles.

👨‍💻 Autor
Desarrollado por Sebastián Elías 🇨🇱
💼 Desarrollador Full Stack Junior
📧 Contacto: tuemail@gmail.com

Desarrollado con ❤️ para fortalecer la gestión y unidad de las comunidades cristianas.
```
