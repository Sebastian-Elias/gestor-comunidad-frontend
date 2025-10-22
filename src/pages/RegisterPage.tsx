import React from "react";
import { Box, Container, Paper, Typography, Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import RegisterForm from "../features/auth/components/RegisterForm";

const RegisterPage: React.FC = () => {
  return (
    <Container maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: "100%" }}>
          <Typography component="h1" variant="h5" align="center" gutterBottom>
            Registrarse
          </Typography>
          <RegisterForm />
          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            ¿Ya tienes una cuenta?{" "}
            <Link component={RouterLink} to="/login">
              Inicia sesión aquí
            </Link>
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default RegisterPage;
