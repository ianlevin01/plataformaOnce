import { useEffect, useState, useSyncExternalStore } from "react";

// Se suscribe a una media query (por ejemplo "(max-width: 820px)"). Sirve para renderizar UNA sola versión de una lista
// en vez de dos versiones y ocultar una con CSS.
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

// true mientras el elemento está (casi) a la vista y la pestaña está visible. Sirve para pausar trabajo decorativo.
export function useInView(ref, rootMargin = "100px") {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    let visible = true;
    const sync = () => setInView(visible && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { rootMargin });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [ref, rootMargin]);
  return inView;
}
