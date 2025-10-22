// components/Footer.tsx
import React from "react";
import { Box, Typography, Link } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        width: "100%",
        py: 2,
        mt: "auto", // empuja el footer al final
        bgcolor: "background.paper",
        borderTop: 1,
        borderColor: "divider",
        textAlign: "center",
      }}
    >
      <Typography variant="body2" color="text.secondary">
        © {new Date().getFullYear()} Iglesia ICED. Todos los derechos
        reservados.
      </Typography>
    </Box>
  );
}
