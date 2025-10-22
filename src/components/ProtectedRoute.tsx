//src/components/ProtectedrOUTE.TSX
import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Snackbar, Alert } from "@mui/material";

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();
  const [showError, setShowError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) return;

    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
      setShowError(true);

      // Redirigir después de 1.5s
      const timer = setTimeout(() => {
        navigate("/dashboard", { replace: true });
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, user, allowedRoles, navigate]);

  if (!isAuthenticated) {
    navigate("/login", { replace: true });
    return null;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <Snackbar
        open={showError}
        autoHideDuration={2000}
        onClose={() => setShowError(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert severity="error" onClose={() => setShowError(false)}>
          No tienes permisos para acceder a este módulo
        </Alert>
      </Snackbar>
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
