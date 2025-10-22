//src/features/members/types.ts
export interface Member {
  id: number;
  firstName: string;
  lastName: string;
  rut: string;
  passport?: string;
  isMale?: boolean;
  phone?: string | null;
  address?: string | null;
  email?: string | null;
  birthDate?: string | null;
  incorporationDate?: string;  // ISO date string
  baptismDate?: string | null; // ISO date string o null
  photoUrl?: string | null;
  createdAt: string;  // ISO date string
}

export interface CreateMemberDto {
  firstName: string;
  lastName: string;
  rut: string;
  passport?: string;
  isMale?: boolean;
  phone?: string;
  address?: string;
  email?: string | null;
  birthDate?: string;
  incorporationDate?: string;  // Fecha en formato ISO string
  baptismDate?: string;
  photoUrl?: string;
  photo?: File;
}

export interface UpdateMemberVariables {
  id: number;
  data: UpdateMemberDto | FormData;
}


export interface UpdateMemberDto extends Partial<CreateMemberDto> {}
