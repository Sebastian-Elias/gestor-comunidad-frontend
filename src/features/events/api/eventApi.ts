// features/event/api/eventApi.ts
import type { Event, CreateEventData, UpdateEventData } from "../types/event.types";

const API_BASE = "http://localhost:3000/event";

export const eventApi = {
  async getAll(): Promise<Event[]> {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error("Error al obtener los eventos");
    return res.json();
  },

  async getById(id: number): Promise<Event> {
    const res = await fetch(`${API_BASE}/${id}`);
    if (!res.ok) throw new Error("Evento no encontrado");
    return res.json();
  },

  // Métodos adicionales útiles
  async getFeatured(): Promise<Event[]> {
    const res = await fetch(`${API_BASE}/featured`);
    if (!res.ok) throw new Error("Error al obtener eventos destacados");
    return res.json();
  },

  async getUpcoming(): Promise<Event[]> {
    const res = await fetch(`${API_BASE}/upcoming`);
    if (!res.ok) throw new Error("Error al obtener próximos eventos");
    return res.json();
  },

  async getByOrganizer(organizerId: number): Promise<Event[]> {
    const res = await fetch(`${API_BASE}/organizer/${organizerId}`);
    if (!res.ok) throw new Error("Error al obtener eventos del organizador");
    return res.json();
  },

  // Método legacy - mantener por compatibilidad
  async create(data: CreateEventData): Promise<Event> {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Error al crear evento");
    return res.json();
  },

  // Método legacy - mantener por compatibilidad
  async update(id: number, data: UpdateEventData): Promise<Event> {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Error al actualizar evento");
    return res.json();
  },

  // Método principal para crear con FormData (imágenes + autenticación)
  async createFormData(formData: FormData, token?: string): Promise<Event> {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : undefined,
      body: formData,
    });

    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }

    if (!res.ok) {
      throw new Error(json?.message || "Error al crear el evento");
    }

    return json;
  },

  // Método principal para actualizar con FormData (imágenes + autenticación)
  async updateFormData(id: number, formData: FormData, token?: string): Promise<Event> {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      body: formData,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }

    if (!res.ok) {
      throw new Error(json?.message || "Error al actualizar el evento");
    }

    return json;
  },

  async remove(id: number, token?: string): Promise<void> {
    const res = await fetch(`${API_BASE}/${id}`, { 
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) throw new Error("Error al eliminar evento");
  },
};

// Helper function para crear FormData desde un objeto de datos
export const createEventFormData = (data: CreateEventData & { imageFile?: File }): FormData => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      if (key === "imageFile" && value instanceof File) {
        formData.append("image", value);
      } else if (key === "date" && value instanceof Date) {
        formData.append(key, value.toISOString());
      } else if (typeof value === "boolean") {
        formData.append(key, String(value));
      } else {
        formData.append(key, String(value));
      }
    }
  });

  return formData;
};

// Helper function para actualizar FormData
export const updateEventFormData = (data: UpdateEventData & { imageFile?: File }): FormData => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      if (key === "imageFile" && value instanceof File) {
        formData.append("image", value);
      } else if (key === "date" && value instanceof Date) {
        formData.append(key, value.toISOString());
      } else if (typeof value === "boolean") {
        formData.append(key, String(value));
      } else {
        formData.append(key, String(value));
      }
    }
  });

  return formData;
};