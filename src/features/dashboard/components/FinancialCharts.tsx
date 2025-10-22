// src/features/dashboard/components/FinancialCharts.tsx
import React from "react";
import { Card, CardContent, Typography, Box, Grid } from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

interface FinancialChartsProps {
  data: any[];
  metrics: {
    finanzas: {
      ingresos: number;
      egresos: number;
      balance: number;
      ultimasTransacciones: any[];
    };
  };
}

const FinancialCharts: React.FC<FinancialChartsProps> = ({ data, metrics }) => {
  // Procesar datos para el gráfico de tendencia (últimos 6 meses)
  const processTrendData = () => {
    if (!data || data.length === 0) return [];

    // Agrupar por mes y tipo
    const monthlyData: {
      [key: string]: { ingresos: number; egresos: number; month: string };
    } = {};

    data.forEach((entry) => {
      const date = new Date(entry.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      const monthName = date.toLocaleString("es-ES", { month: "short" });

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { ingresos: 0, egresos: 0, month: monthName }; // ✅ Corregido: monthKey
      }

      if (entry.type === "INCOME") {
        monthlyData[monthKey].ingresos += entry._sum.amount || 0;
      } else if (entry.type === "EXPENSE") {
        monthlyData[monthKey].egresos += entry._sum.amount || 0;
      }
    });

    return Object.values(monthlyData).slice(-6); // Últimos 6 meses
  };

  // Procesar datos para el gráfico de distribución de ingresos
  const processIncomeDistribution = () => {
    if (!metrics?.finanzas?.ultimasTransacciones) return [];

    const categoryMap: { [key: string]: number } = {};

    metrics.finanzas.ultimasTransacciones.forEach((transaction) => {
      if (transaction.type === "INCOME") {
        const categoryName = transaction.category?.name || "Sin categoría";
        categoryMap[categoryName] =
          (categoryMap[categoryName] || 0) + transaction.amount;
      }
    });

    return Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value,
    }));
  };

  const monthlyData = processTrendData();
  const categoryData = processIncomeDistribution();

  const COLORS = [
    "#4caf50",
    "#2196f3",
    "#ff9800",
    "#e91e63",
    "#9c27b0",
    "#00bcd4",
  ];

  // Formateador para tooltips monetarios
  const formatCurrency = (value: number) => {
    return value.toLocaleString("es-CL", {
      style: "currency",
      currency: "CLP",
      minimumFractionDigits: 0,
    });
  };

  // ✅ Función segura para labels del PieChart
  const renderPieLabel = (entry: any) => {
    const percent = entry.percent;
    const name = entry.name;
    return `${name} (${percent ? (percent * 100).toFixed(0) : 0}%)`;
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: "white",
            p: 1,
            border: "1px solid #ccc",
            borderRadius: 1,
          }}
        >
          <Typography variant="body2">{`Mes: ${label}`}</Typography>
          <Typography variant="body2" color="#4caf50">
            Ingresos: {formatCurrency(payload[0].value)}
          </Typography>
          <Typography variant="body2" color="#f44336">
            Egresos: {formatCurrency(payload[1].value)}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Grid container spacing={3} sx={{ mt: 2 }}>
      <Grid item xs={12} md={8}>
        <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Tendencia Financiera (Últimos 6 meses)
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis
                    tickFormatter={(value) => value.toLocaleString("es-CL")}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="ingresos"
                    stroke="#4caf50"
                    strokeWidth={3}
                    name="Ingresos"
                  />
                  <Line
                    type="monotone"
                    dataKey="egresos"
                    stroke="#f44336"
                    strokeWidth={3}
                    name="Egresos"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Distribución de Ingresos
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    labelLine={false}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default FinancialCharts;
