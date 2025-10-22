// pages/LoginPage.tsx
import React from "react";
import {
  Box,
  Grid,
  Typography,
  Link,
  Card,
  CardContent,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import LoginForm from "../features/auth/components/LoginForm";
import logoICED from "../assets/logoICED.webp";

const LoginPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Grid
      container
      sx={{
        minHeight: "100vh",
        background: `
          radial-gradient(circle at 15% 25%, rgba(110, 193, 228, 0.15) 0%, transparent 50%),
          radial-gradient(circle at 85% 75%, rgba(30, 136, 229, 0.15) 0%, transparent 50%),
          linear-gradient(135deg, #f8fbff 0%, #e8f2ff 50%, #d9e9ff 100%)
        `,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundAttachment: "fixed",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.8) 0%, transparent 70%)",
          pointerEvents: "none",
        },
      }}
    >
      {/* Columna izquierda: logo + título + subtítulo */}
      <Grid
        item
        xs={12}
        md={6}
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          p: { xs: 4, md: 8 },
          pl: { xs: 4, md: 18 },
          textAlign: { xs: "center", md: "left" },
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Logo con mejor presentación */}
        <Box
          component="img"
          src={logoICED}
          alt="Logo ICED"
          sx={{
            width: { xs: 80, md: 120 },
            height: "auto",
            mb: 4,
            mx: { xs: "auto", md: "0" },
            filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.1))",
            transition: "transform 0.3s ease",
            "&:hover": {
              transform: "scale(1.05)",
            },
          }}
        />

        <Typography
          component="h1"
          variant={isMobile ? "h4" : "h3"}
          fontWeight="bold"
          gutterBottom
          sx={{
            color: "text.primary",
            background: "linear-gradient(135deg, #1E88E5 0%, #6EC1E4 100%)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            mb: 2,
          }}
        >
          Bienvenido/a!
        </Typography>

        <Typography
          variant={isMobile ? "h6" : "h5"}
          color="text.secondary"
          sx={{
            maxWidth: 480,
            lineHeight: 1.6,
            opacity: 0.8,
          }}
        >
          Gestión de iglesia de forma sencilla, donde estés.
        </Typography>

        {/* Elementos decorativos */}
        <Box
          sx={{
            position: "absolute",
            top: "10%",
            left: "10%",
            width: 200,
            height: 200,
            background:
              "radial-gradient(circle, rgba(110, 193, 228, 0.1) 0%, transparent 70%)",
            borderRadius: "50%",
            zIndex: -1,
          }}
        />
      </Grid>

      {/* Columna derecha: Card con formulario */}
      <Grid
        item
        xs={12}
        md={6}
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          p: { xs: 3, md: 6 },
          position: "relative",
          zIndex: 1,
        }}
      >
        <Card
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 440,
            borderRadius: 3,
            background: "rgba(255, 255, 255, 0.95)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            boxShadow: `
              0 8px 32px rgba(0, 0, 0, 0.1),
              0 2px 8px rgba(30, 136, 229, 0.1),
              inset 0 1px 0 rgba(255, 255, 255, 0.6)
            `,
            transition: "all 0.3s ease",
            "&:hover": {
              boxShadow: `
                0 12px 40px rgba(0, 0, 0, 0.15),
                0 4px 12px rgba(30, 136, 229, 0.15),
                inset 0 1px 0 rgba(255, 255, 255, 0.8)
              `,
              transform: "translateY(-2px)",
            },
          }}
        >
          <CardContent sx={{ p: { xs: 3, md: 4 } }}>
            <Typography
              variant="h4"
              component="h2"
              align="center"
              fontWeight="bold"
              gutterBottom
              sx={{
                color: "text.primary",
                mb: 3,
              }}
            >
              Inicia sesión
            </Typography>

            <LoginForm />

            <Typography
              variant="body2"
              align="center"
              sx={{
                mt: 3,
                color: "text.secondary",
                opacity: 0.8,
              }}
            >
              ¿Olvidaste tu contraseña?{" "}
              <Link
                component={RouterLink}
                to="/forgot-password"
                underline="hover"
                sx={{
                  color: "primary.main",
                  fontWeight: "600",
                  "&:hover": {
                    color: "primary.dark",
                  },
                }}
              >
                Recupérala aquí
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default LoginPage;
