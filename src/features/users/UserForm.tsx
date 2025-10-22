// features/users/UserForm.tsx
import { useState } from "react";
import { createUser, updateUser } from "./api";
import { ROLES } from "./constants";
import type { User } from "./types";

type Props = {
  initialData?: Partial<User>;
  onSubmit: (user: Partial<User>) => void;
  onCancel: () => void;
};

export default function UsuarioForm({
  initialData = {},
  onSubmit,
  onCancel,
}: Props) {
  const [form, setForm] = useState<Partial<User>>(initialData);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const target = e.target as HTMLInputElement; // indicamos que es input
    const { name, type } = target;
    const value = type === "checkbox" ? target.checked : target.value;

    setForm({
      ...form,
      [name]: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validación simple
    if (!form.firstName || !form.lastName || !form.email || !form.role) {
      alert("Por favor completa todos los campos obligatorios.");
      return;
    }

    console.log("Datos para enviar al backend:", form);

    try {
      if (form.id) {
        await updateUser(form.id, form);
      } else {
        await createUser(form);
      }
      onSubmit(form);
    } catch (err) {
      alert("Ocurrió un error al guardar el usuario.");
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        name="firstName"
        value={form.firstName || ""}
        onChange={handleChange}
        placeholder="Nombre"
      />
      <input
        name="lastName"
        value={form.lastName || ""}
        onChange={handleChange}
        placeholder="Apellido"
      />
      <input
        name="email"
        value={form.email || ""}
        onChange={handleChange}
        placeholder="Email"
      />
      <select name="role" value={form.role || ""} onChange={handleChange}>
        <option value="">Seleccione un rol</option>
        {ROLES.map((role) => (
          <option key={role} value={role}>
            {role}
          </option>
        ))}
      </select>

      <div>
        <button type="submit">{form.id ? "Actualizar" : "Crear"}</button>
        <button type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
