// src/features/dashboard/api/dashboardApi.ts
import axios from "axios";

export const dashboardApi = {
  async getMetrics() {
    const res = await axios.get("/api/dashboard/metrics");
    return res.data;
  },

  async getTrends() {
    const res = await axios.get("/api/dashboard/trends");
    return res.data;
  },

  // ✅ Nueva función para obtener datos de miembros
  async getMembers() {
    const res = await axios.get("/api/members");
    return res.data;
  }
};