import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { auth } from "../api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // true si la persona cerró la sesión a propósito (si venció sola, queda en false): decide a dónde se la lleva
  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    let alive = true;
    auth.me().then((u) => { if (alive) { setUser(u); setLoading(false); } }).catch(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  const login = useCallback(async (creds) => { const u = await auth.login(creds); setLoggedOut(false); setUser(u); return u; }, []);
  const register = useCallback(async (data) => { const u = await auth.register(data); setLoggedOut(false); setUser(u); return u; }, []);
  const demoLogin = useCallback(async () => { const u = await auth.demoLogin(); setLoggedOut(false); setUser(u); return u; }, []);
  const logout = useCallback(async () => { setLoggedOut(true); await auth.logout(); setUser(null); }, []);
  const updateProfile = useCallback(async (data) => { const u = await auth.updateProfile(data); setUser(u); return u; }, []);

  const value = useMemo(
    () => ({ user, loading, loggedOut, login, register, demoLogin, logout, updateProfile }),
    [user, loading, loggedOut, login, register, demoLogin, logout, updateProfile]
  );
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
