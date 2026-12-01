// Encabezado común de las pantallas del panel
export default function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="pagehead">
      <div className="pagehead__text">
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <h1 className="h1">{title}</h1>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="pagehead__actions">{actions}</div> : null}
    </header>
  );
}
