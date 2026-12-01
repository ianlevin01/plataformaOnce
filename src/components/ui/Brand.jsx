import { Link } from "react-router-dom";
import { BRAND } from "../../config/brand";

// Isotipo: una "M" continua con un punto coral (el pedido que llega)
export function Mark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="17" fill="var(--brand)" />
      <path d="M16 46V20.5c0-1.4 1.8-2 2.6-.9L32 36l13.4-16.4c.8-1 2.6-.5 2.6.9V46" fill="none" stroke="#F6F4EE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="49" cy="46" r="5" fill="var(--accent)" />
    </svg>
  );
}

export function Wordmark({ size = 21 }) {
  const [a, b] = BRAND.wordmark;
  return (
    <span className="wordmark" style={{ fontSize: size }}>
      {a}<em>{b}</em>
    </span>
  );
}

export function Logo({ to = "/", size = 34, label = true, onDark }) {
  const inner = (
    <span className={`logo-lockup ${onDark ? "logo-lockup--dark" : ""}`}>
      <Mark size={size} />
      {label ? <Wordmark size={Math.round(size * 0.62)} /> : null}
    </span>
  );
  return to ? <Link to={to} aria-label={BRAND.name} className="logo-link">{inner}</Link> : inner;
}
