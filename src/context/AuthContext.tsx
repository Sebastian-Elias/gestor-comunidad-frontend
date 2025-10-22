//context/AuthContenxt.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register, getProfile } from "../features/auth/api";
import type { AuthResponse, UserProfile } from "../features/auth/types";
import { toast } from "react-toastify";

interface AuthContextType {
  user: UserProfile | null; //expone la propiedad user para usarla en otros contextos
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          console.log(token);
          const profile = await getProfile(token);
          setUser(profile);
        } catch (error) {
          console.error("Error loading user profile", error);
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token]);

  const handleLogin = async (email: string, password: string) => {
    try {
      const { access_token } = await login({ email, password });
      localStorage.setItem("token", access_token);
      setToken(access_token);
      const profile = await getProfile(access_token);
      setUser(profile);
      toast.success("Inicio de sesión exitoso");
      navigate("/");
    } catch (error) {
      toast.error("Credenciales incorrectas");
      throw error;
    }
  };

  const handleRegister = async (data: any) => {
    try {
      const { access_token } = await register(data);
      localStorage.setItem("token", access_token);
      setToken(access_token);
      const profile = await getProfile(access_token);
      setUser(profile);
      toast.success("Registro exitoso");
      navigate("/");
    } catch (error) {
      toast.error("Error en el registro");
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login: handleLogin,
        register: handleRegister,
        logout,
        isAuthenticated: !!token,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export { AuthContext };
