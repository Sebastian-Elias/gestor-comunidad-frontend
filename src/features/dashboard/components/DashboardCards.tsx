// src/features/dashboard/components/DashboardCards.tsx
import React from "react";
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Chip,
  Avatar,
} from "@mui/material";
import {
  TrendingUp,
  TrendingDown,
  People,
  Cake,
  Savings,
} from "@mui/icons-material";

interface DashboardCardsProps {
  metrics: {
    finanzas: {
      ingresos: number;
      egresos: number;
      balance: number;
    };
    miembros: {
      total: number;
      activos: number;
      inactivos: number;
      nuevosUltimoMes: number;
      cumpleaniosMes: number;
    };
  };
}

const DashboardCards: React.FC<DashboardCardsProps> = ({ metrics }) => {
  const finanzas = metrics.finanzas || { ingresos: 0, egresos: 0, balance: 0 };
  const miembros = metrics.miembros || {
    total: 0,
    activos: 0,
    inactivos: 0,
    nuevosUltimoMes: 0,
    cumpleaniosMes: 0,
  };

  const cards = [
    {
      title: "Balance Total",
      value: finanzas.balance,
      currency: true,
      icon: <Savings sx={{ fontSize: 32 }} />, //  Icono más pequeño
      color: finanzas.balance >= 0 ? "success.main" : "error.main",
    },
    {
      title: "Ingresos (30 días)",
      value: finanzas.ingresos,
      currency: true,
      icon: <TrendingUp sx={{ fontSize: 32 }} color="success" />, //  Icono más pequeño
      color: "success.main",
      subtitle: `+${(
        (finanzas.ingresos / (finanzas.ingresos + finanzas.egresos || 1)) *
        100
      ).toFixed(1)}% del total`,
    },
    {
      title: "Egresos (30 días)",
      value: finanzas.egresos,
      currency: true,
      icon: <TrendingDown sx={{ fontSize: 32 }} color="error" />, //  Icono más pequeño
      color: "error.main",
      subtitle: `-${(
        (finanzas.egresos / (finanzas.ingresos + finanzas.egresos || 1)) *
        100
      ).toFixed(1)}% del total`,
    },
    {
      title: "Miembros Totales",
      value: miembros.total,
      icon: <People sx={{ fontSize: 32 }} color="primary" />, //  Icono más pequeño
      color: "primary.main",
      chips: [
        {
          label:
            miembros.nuevosUltimoMes > 0
              ? `+${miembros.nuevosUltimoMes} últimos 30 días`
              : "Sin nuevos miembros",
          color: miembros.nuevosUltimoMes > 0 ? "success" : "default",
        },
      ],
    },
    {
      title: "Cumpleaños del Mes",
      value: miembros.cumpleaniosMes,
      icon: <Cake sx={{ fontSize: 32 }} color="secondary" />, //  Icono más pequeño
      color: "secondary.main",
    },
  ];

  return (
    <Grid container spacing={2}>
      {" "}
      {/*  Espaciado reducido */}
      {cards.map((card, index) => (
        <Grid item xs={12} sm={6} md={4} lg={2.4} key={index}>
          {" "}
          {/*  lg={2.4} para 5 cards */}
          <Card
            sx={{
              borderRadius: 2, //  Bordes menos redondeados
              boxShadow: 2, //  Sombra más suave
              p: 1.5, //  Padding reducido
              height: "180px", //  Altura fija más baja
              minHeight: "180px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              background: `linear-gradient(135deg, ${card.color}15, ${card.color}08)`, //  Gradiente más suave
              border: `1px solid ${card.color}20`,
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: 3,
              },
            }}
          >
            <CardContent
              sx={{
                textAlign: "center",
                p: 1, //  Padding reducido
                "&:last-child": { pb: 1 }, //  Elimina padding extra
              }}
            >
              <Avatar
                sx={{
                  bgcolor: `${card.color}15`,
                  color: card.color,
                  width: 50, //  Avatar más pequeño
                  height: 50,
                  mx: "auto",
                  mb: 1, //  Margen inferior reducido
                }}
              >
                {card.icon}
              </Avatar>

              <Typography
                variant="h6"
                gutterBottom
                sx={{
                  fontWeight: 600,
                  fontSize: "1rem", //  Texto más pequeño
                  mb: 1, //  Margen inferior reducido
                }}
              >
                {card.title}
              </Typography>

              <Typography
                variant="h5"
                fontWeight="bold"
                color={card.color}
                gutterBottom
                sx={{
                  fontSize: "1.5rem", // Texto más pequeño
                  mb: 1, // Margen inferior reducido
                }}
              >
                {card.currency
                  ? card.value.toLocaleString("es-CL", {
                      style: "currency",
                      currency: "CLP",
                      minimumFractionDigits: 0,
                    })
                  : card.value}
              </Typography>

              {card.subtitle && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    fontSize: "0.75rem", // Texto más pequeño
                    mt: 0.5,
                  }}
                >
                  {card.subtitle}
                </Typography>
              )}

              {card.chips && (
                <Box
                  sx={{
                    mt: 0.5, // Margen superior reducido
                    display: "flex",
                    gap: 0.5,
                    justifyContent: "center",
                  }}
                >
                  {card.chips.map((chip, i) => (
                    <Chip
                      key={i}
                      label={chip.label}
                      size="small"
                      color={chip.color as any}
                      variant="outlined"
                      sx={{
                        fontSize: "0.7rem", // Chip más pequeño
                        height: "24px", // Altura reducida
                      }}
                    />
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default DashboardCards;
