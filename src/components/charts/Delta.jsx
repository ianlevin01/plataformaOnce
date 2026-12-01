import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

// Variación contra el período anterior. El color depende de la dirección y de si subir es bueno.
export default function Delta({ now, prev, goodWhenUp = true }) {
  if (!prev && !now) return <span className="delta delta--flat"><Minus size={13} /> Sin datos</span>;
  if (!prev) return <span className="delta delta--up"><ArrowUpRight size={13} /> Nuevo</span>;
  const pct = ((now - prev) / prev) * 100;
  if (Math.abs(pct) < 0.5) return <span className="delta delta--flat"><Minus size={13} /> Sin cambios</span>;
  const up = pct > 0;
  const good = up === goodWhenUp;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`delta ${good ? "delta--up" : "delta--down"}`}>
      <Icon size={13} /> {up ? "+" : "−"}{Math.abs(pct).toLocaleString("es-AR", { maximumFractionDigits: 1 })}%
    </span>
  );
}
