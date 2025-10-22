//features/users/hooks.ts
//Hook personalizado para encapsular lógica

import { useEffect, useState } from 'react';
import { getUsers } from './api';
import type { User } from './types';


export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUsers()
      .then(setUsers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { users, loading };
}
