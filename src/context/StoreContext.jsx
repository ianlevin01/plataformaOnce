import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { store as storeApi } from "../api";
import { useAuth } from "./AuthContext";

const StoreCtx = createContext(null);

// store: undefined = cargando · null = todavía no creó su tienda · objeto = tienda
export function StoreProvider({ children }) {
  const { user } = useAuth();
  const [store, setStore] = useState(undefined);

  useEffect(() => {
    if (!user) { setStore(undefined); return undefined; }
    let alive = true;
    storeApi.get().then((s) => { if (alive) setStore(s); }).catch(() => alive && setStore(null));
    return () => { alive = false; };
  }, [user]);

  const create = useCallback(async (data) => { const s = await storeApi.create(data); setStore(s); return s; }, []);
  const update = useCallback(async (patch) => { const s = await storeApi.update(patch); setStore(s); return s; }, []);
  const setDemoOrders = useCallback(async (on) => { const s = await storeApi.setDemoOrders(on); setStore(s); return s; }, []);

  const value = useMemo(() => ({ store, create, update, setDemoOrders }), [store, create, update, setDemoOrders]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export const useStore = () => useContext(StoreCtx);
