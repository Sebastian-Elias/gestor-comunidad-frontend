// src/features/dashboard/components/MemberTrendChart.tsx
import React from "react";
import { Card, CardContent, Typography, Box } from "@mui/material";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface MemberTrendChartProps {
  membersData: any[];
}

const MemberTrendChart: React.FC<MemberTrendChartProps> = ({ membersData }) => {
  // Procesar datos para el gráfico de tendencia de nuevos miembros (últimos 6 meses)
  const processMemberTrendData = () => {
    if (!membersData || membersData.length === 0) return [];

    // Agrupar por mes
    const monthlyData: {
      [key: string]: { nuevosMiembros: number; month: string };
    } = {};

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    membersData.forEach((member) => {
      const createdAt = new Date(member.createdAt);
      if (createdAt >= sixMonthsAgo) {
        const monthKey = `${createdAt.getFullYear()}-${String(
          createdAt.getMonth() + 1
        ).padStart(2, "0")}`;
        const monthName = createdAt.toLocaleString("es-ES", {
          month: "short",
          year: "2-digit",
        });

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { nuevosMiembros: 0, month: monthName };
        }

        monthlyData[monthKey].nuevosMiembros += 1;
      }
    });

    // Ordenar por fecha y tomar últimos 6 meses
    return Object.values(monthlyData)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  };

  const trendData = processMemberTrendData();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: "white",
            p: 1.5,
            border: "1px solid #ccc",
            borderRadius: 1,
            boxShadow: 2,
          }}
        >
          <Typography variant="body2" fontWeight="bold">
            {`Mes: ${label}`}
          </Typography>
          <Typography variant="body2" color="#2196f3">
            Nuevos miembros: {payload[0].value}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Card sx={{ borderRadius: 3, boxShadow: 3, mt: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          📈 Tendencia de Nuevos Miembros (Últimos 6 meses)
        </Typography>
        <Box sx={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey="nuevosMiembros"
                stroke="#2196f3"
                strokeWidth={3}
                name="Nuevos Miembros"
                dot={{ fill: "#2196f3", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: "#1976d2" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

export default MemberTrendChart;
