// src/pages/SetPasswordPage.tsx
import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  TextField,
  Button,
  Alert,
  LinearProgress,
  InputAdornment,
  IconButton,
  Card,
  CardContent,
} from "@mui/material";
import { Visibility, VisibilityOff, Lock } from "@mui/icons-material";
import apiClient from "../api/client";

const SetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!token) {
      setErrorMessage(
        "Enlace inválido. Por favor, solicita una nueva invitación."
      );
      return;
    }

    if (password.length < 6) {
      setErrorMessage("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      // Limpiar el token si viene con URL completa
      let cleanToken = token;
      if (token.includes("token=")) {
        try {
          const url = new URL(token);
          cleanToken = url.searchParams.get("token") || token;
        } catch (e) {
          // Fallback simple
          const match = token.match(/token=([^&]+)/);
          cleanToken = match ? match[1] : token;
        }
      }

      console.log("🔍 Frontend - Token a enviar:", cleanToken);

      // 🔧 CORRECCIÓN: Enviar el token como query parameter, no en el body
      await apiClient.post(
        `/auth/set-password?token=${encodeURIComponent(cleanToken)}`,
        {
          password,
        }
      );

      setSuccessMessage(
        "¡Contraseña creada exitosamente! Serás redirigido al login..."
      );
      setTimeout(() => navigate("/login"), 3000);
    } catch (error: any) {
      console.error("Error al crear contraseña:", error);
      setErrorMessage(
        error.response?.data?.message ||
          "El enlace ha expirado o es inválido. Por favor, solicita una nueva invitación."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        py: 4,
        px: 2, // Agregar padding en móviles
      }}
    >
      <Card
        elevation={8}
        sx={{
          width: "100%",
          maxWidth: 450,
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
            color: "white",
            textAlign: "center",
            py: 3,
            px: 2,
          }}
        >
          <Lock sx={{ fontSize: 48, mb: 2 }} />
          <Typography
            variant="h4"
            component="h1"
            fontWeight="bold"
            gutterBottom
          >
            Crear Contraseña
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.9 }}>
            Establece tu contraseña para activar tu cuenta
          </Typography>
        </Box>

        <CardContent sx={{ p: 4 }}>
          {errorMessage && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {errorMessage}
            </Alert>
          )}

          {successMessage && (
            <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
              {successMessage}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              label="Nueva contraseña"
              type={showPassword ? "text" : "password"}
              fullWidth
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              helperText="Mínimo 6 caracteres"
            />

            <TextField
              label="Confirmar contraseña"
              type={showConfirmPassword ? "text" : "password"}
              fullWidth
              margin="normal"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                fontSize: "1.1rem",
                background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                "&:hover": {
                  background:
                    "linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)",
                  transform: "translateY(-1px)",
                },
                transition: "all 0.2s",
              }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <LinearProgress
                    sx={{
                      width: 20,
                      height: 2,
                      mr: 2,
                      backgroundColor: "rgba(255,255,255,0.3)",
                      "& .MuiLinearProgress-bar": {
                        backgroundColor: "white",
                      },
                    }}
                  />
                  Creando contraseña...
                </>
              ) : (
                "Crear Contraseña"
              )}
            </Button>

            <Typography
              variant="body2"
              color="text.secondary"
              align="center"
              sx={{ mt: 2 }}
            ></Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SetPasswordPage;
