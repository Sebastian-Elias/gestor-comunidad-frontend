// src/features/dashboard/DashboardPage.tsx
import React, { useEffect, useState } from "react";
import { dashboardApi } from "./api/dashboardApi";
import DashboardCards from "./components/DashboardCards";
import FinancialCharts from "./components/FinancialCharts";
import MemberTrendChart from "./components/MemberTrendChart";
import { Box, Typography, LinearProgress, Alert } from "@mui/material";
import { PageTitle } from "../../components/PageTitle";

const DashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [trends, setTrends] = useState<any>(null);
  const [membersData, setMembersData] = useState<any[]>([]); // ✅ Nuevo estado para datos de miembros
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [metricsData, trendsData, membersData] = await Promise.all([
          dashboardApi.getMetrics(),
          dashboardApi.getTrends(),
          dashboardApi.getMembers(), // ✅ Nueva función para obtener miembros
        ]);

        console.log("Datos recibidos en frontend:", metricsData);
        setMetrics(metricsData);
        setTrends(trendsData);
        setMembersData(membersData);
      } catch (error: any) {
        console.error("Error fetching dashboard data:", error);
        setError(
          error.response?.data?.message ||
            "Error al cargar los datos del dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <LinearProgress />
        <Typography>Cargando dashboard...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      </Box>
    );
  }

  if (!metrics) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">
          No se pudieron cargar los datos del dashboard
        </Alert>
      </Box>
    );
  }

  // Valores por defecto para evitar errores de undefined
  const finanzas = metrics.finanzas || {
    ingresos: 0,
    egresos: 0,
    balance: 0,
    ultimasTransacciones: [],
  };
  const miembros = metrics.miembros || {
    total: 0,
    activos: 0,
    inactivos: 0,
    nuevosUltimoMes: 0,
    cumpleaniosMes: 0,
  };

  return (
    <Box sx={{ p: 3 }}>
      <PageTitle>Dashboard</PageTitle>

      <DashboardCards metrics={{ finanzas, miembros }} />

      <MemberTrendChart membersData={membersData} />

      <FinancialCharts data={trends} metrics={metrics} />
    </Box>
  );
};

export default DashboardPage;
