import { Link } from "react-router-dom";

export function Button({
  variant = "primary", size, block, loading, icon: Icon, iconRight: IconRight,
  to, href, className = "", children, type = "button", disabled, ...props
}) {
  const cls = ["btn", `btn--${variant}`, size && `btn--${size}`, block && "btn--block", className].filter(Boolean).join(" ");
  const iconSize = size === "sm" ? 15 : 17;
  const content = (
    <>
      {loading ? <span className="spinner" aria-hidden="true" /> : Icon ? <Icon size={iconSize} strokeWidth={2} /> : null}
      {children}
      {!loading && IconRight ? <IconRight size={iconSize} strokeWidth={2} /> : null}
    </>
  );
  if (to) return <Link to={to} className={cls} {...props}>{content}</Link>;
  if (href) return <a href={href} className={cls} {...props}>{content}</a>;
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {content}
    </button>
  );
}
