// features/users/types.ts
export type Role = 'ADMIN' | 'PASTOR' | 'PASTORA' | 'LIDER' | 'MIEMBRO' | 'FINANZAS' | 'MULTIMEDIA';


export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  //createdAt: string;
  active?: boolean;
}

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  active?: boolean;
}
