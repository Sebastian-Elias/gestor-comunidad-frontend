//App.tsx
import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Box } from "@mui/material";
import RoleProtectedRoute from "./components/ProtectedRoute";

// API y Clientes
import apiClient from "./api/client";
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "./features/users/api";

// Contextos
import { AuthProvider, useAuth } from "./context/AuthContext";

// Componentes de Páginas
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ProtectedRoute from "./components/ProtectedRoute";
import SidebarApp, { drawerWidth, miniDrawerWidth } from "./components/Sidebar";
import UsersManagementModal from "./components/UsersManagementModal";
import Footer from "./components/Footer";
import SetPasswordPage from "./pages/SetPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

// Features
import DashboardPage from "./features/dashboard/DashboardPage";
import MemberPage from "./features/members/MemberPage";
import BirthdaysCalendar from "./components/BirthdaysCalendar";
import { FinanceModule } from "./features/finance/FinanceModule";
import { BlogModule } from "./features/blog/BlogModule";
import { EventModule } from "./features/events/EventModule";

// Tipos
import type { User, Role } from "./features/users/types";
import type { Member } from "./features/members/types";

function AppContent() {
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { user, isAuthenticated, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const toggleDrawer = () => {
    setDrawerOpen((prev) => !prev);
  };

  // Poblar la lista de usuarios
  useEffect(() => {
    async function fetchUsers() {
      try {
        const usersFromApi = await getUsers();
        setUsers(usersFromApi);
      } catch (error) {
        console.error("Error al cargar usuarios:", error);
        setErrorMessage("No se pudieron cargar los usuarios.");
      }
    }

    if (isAuthenticated) {
      fetchUsers();
    }
  }, [isAuthenticated]);

  // Mostrar mensajes de error o éxito
  useEffect(() => {
    if (errorMessage || successMessage) {
      const timer = setTimeout(() => {
        setErrorMessage(null);
        setSuccessMessage(null);
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [errorMessage, successMessage]);

  const handleCreateUser = async (user: Omit<User, "id">) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);
    try {
      const createdUser = await createUser(user);
      setUsers((prev) => [...prev, createdUser]);
      setSuccessMessage("Usuario creado exitosamente");
    } catch (error: any) {
      console.error(
        "Detalles del error al crear usuario:",
        error.response?.data || error
      );
      if (error.response?.status === 409) {
        setErrorMessage(
          error.response.data.message || "El email ya está registrado"
        );
      } else {
        setErrorMessage("Error al crear usuario");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (id: number, updates: Partial<User>) => {
    try {
      console.log("Updating user id:", id);
      const url = `/users/${id}`;
      console.log("URL:", url);

      //const { createdAt, ...updatesToSend } = updates;
      const response = await apiClient.patch(`/users/${id}`, updates);

      setUsers(users.map((user) => (user.id === id ? response.data : user)));
      setSuccessMessage("Usuario actualizado exitosamente");
      setErrorMessage(null);
    } catch (error) {
      console.error("Error actualizando usuario:", error);
      setErrorMessage("No se pudo actualizar el usuario");
    }
  };

  const handleToggleStatus = (id: number) => {
    setUsers(users.map((user) => (user.id === id ? { ...user } : user)));
  };

  const handleDeleteUser = async (id: number) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((user) => user.id !== id));
      setSuccessMessage("Usuario eliminado exitosamente");
    } catch (error) {
      console.error(error);
      setErrorMessage("No se pudo eliminar el usuario");
    } finally {
      setLoading(false);
    }
  };

  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    async function fetchMembers() {
      try {
        const res = await apiClient.get<Member[]>("/members");
        setMembers(res.data);
      } catch (error) {
        console.error("Error al cargar miembros", error);
      }
    }
    if (isAuthenticated) {
      fetchMembers();
    }
  }, [isAuthenticated]);

  return (
    <>
      {isAuthenticated && (
        <SidebarApp
          user={user!}
          onOpenUserManagement={() => setIsUserModalOpen(true)}
          onLogout={logout}
          drawerOpen={drawerOpen}
          toggleDrawer={toggleDrawer}
        />
      )}

      {/* Contenido principal con márgenes condicionales */}
      <Box
        component="main"
        sx={(theme) => ({
          flexGrow: 1,
          // Márgenes SOLO cuando está autenticado
          ...(isAuthenticated && {
            mt: 8,
            ml: drawerOpen ? `${drawerWidth}px` : `${miniDrawerWidth}px`,
            width: drawerOpen
              ? `calc(100% - ${drawerWidth}px)`
              : `calc(100% - ${miniDrawerWidth}px)`,
            transition: theme.transitions.create(["width", "margin"], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
            [theme.breakpoints.down("sm")]: {
              ml: 0,
              width: "100%",
            },
          }),
          // Sin márgenes cuando no está autenticado
          ...(!isAuthenticated && {
            height: "100vh",
            width: "100%",
          }),
        })}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/set-password" element={<SetPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Navigate to="/dashboard" />} />

            {/* 👇 Acceso general (todos los autenticados) */}
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/cumpleanos" element={<BirthdaysCalendar />} />

            {/* 👇  miembros */}
            <Route
              element={
                <RoleProtectedRoute
                  allowedRoles={[
                    "ADMIN",
                    "LIDER",
                    "PASTOR",
                    "PASTORA",
                    "FINANZAS",
                  ]}
                />
              }
            >
              <Route path="/miembros" element={<MemberPage />} />
            </Route>

            {/* 👇 finanzas */}
            <Route
              element={
                <RoleProtectedRoute
                  allowedRoles={["FINANZAS", "ADMIN", "PASTOR", "PASTORA"]}
                />
              }
            >
              <Route path="/financial" element={<FinanceModule />} />
            </Route>

            {/* 👇 blog */}
            <Route
              element={
                <RoleProtectedRoute
                  allowedRoles={[
                    "MULTIMEDIA",
                    "ADMIN",
                    "LIDER",
                    "PASTOR",
                    "PASTORA",
                  ]}
                />
              }
            >
              <Route path="/blog" element={<BlogModule />} />
            </Route>

            {/* 👇 eventos */}
            <Route
              element={
                <RoleProtectedRoute
                  allowedRoles={[
                    "MULTIMEDIA",
                    "ADMIN",
                    "LIDER",
                    "PASTOR",
                    "PASTORA",
                  ]}
                />
              }
            >
              <Route path="/eventos" element={<EventModule />} />
            </Route>
          </Route>
        </Routes>
      </Box>

      {isAuthenticated && <Footer />}

      {isAuthenticated && (
        <UsersManagementModal
          isOpen={isUserModalOpen}
          onClose={() => setIsUserModalOpen(false)}
          users={users}
          onUserCreate={handleCreateUser}
          onUserUpdate={handleUpdateUser}
          onUserToggleStatus={handleToggleStatus}
          onUserDelete={handleDeleteUser}
          errorMessage={errorMessage ?? undefined}
          successMessage={successMessage ?? undefined}
          loading={loading}
        />
      )}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
