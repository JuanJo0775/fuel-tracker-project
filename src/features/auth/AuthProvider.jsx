import { useEffect, useState } from 'react';
import { AuthContext } from './useAuth.js';

export default function AuthProvider({ repository, children }) {
  const [state, setState] = useState({ status: 'cargando', session: null });

  useEffect(() => repository.subscribe(setState), [repository]);

  return <AuthContext.Provider value={{ ...state, repository }}>{children}</AuthContext.Provider>;
}
