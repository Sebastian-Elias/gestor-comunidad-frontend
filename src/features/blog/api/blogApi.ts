// features/blog/api/blogApi.ts
import type { Blog, CreateBlogData, UpdateBlogData } from "../types/blog.types";

const API_BASE = "http://localhost:3000/blog";

export const blogApi = {
  async getAll(): Promise<Blog[]> {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error("Error al obtener los blogs");
    return res.json();
  },

  async getById(id: number): Promise<Blog> {
    const res = await fetch(`${API_BASE}/${id}`);
    if (!res.ok) throw new Error("Error al obtener el blog");
    return res.json();
  },

  //  NO se usa - reemplazada por createFormData
  /*async create(data: CreateBlogData & { imageFile?: File; userId: number }): Promise<Blog> {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        if (key === "imageFile" && value instanceof File) {
          formData.append("image", value);
        } else if (key === "userId") {
          formData.append("authorId", String(value));
        } else {
          formData.append(key, String(value));
        }
      }
    });

    const res = await fetch(API_BASE, {
      method: "POST",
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
      throw new Error("Error al crear el blog");
    }

    return json;
  },
  */

   // NO se usa - reemplazada por updateFormData 
  /*async update(id: number, data: UpdateBlogData): Promise<Blog> {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Error al actualizar el blog");
    return res.json();
  },
  */

  async createFormData(formData: FormData, token?: string): Promise<Blog> {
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
      throw new Error(json?.message || "Error al crear el blog");
    }

    return json;
  },

  async updateFormData(id: number, formData: FormData, token?: string): Promise<Blog> {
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
      throw new Error(json?.message || "Error al actualizar el blog");
    }

    return json;
  },

  async remove(id: number): Promise<void> {
    const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error al eliminar el blog");
  },
};
