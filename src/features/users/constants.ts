// features/users/constants.ts
export const ROLES = ['ADMIN', 'PASTOR', 'PASTORA', 'LIDER', 'MIEMBRO'] as const;
export type Role = (typeof ROLES)[number];


