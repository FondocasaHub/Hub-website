import React from "react";
import { urlDiPagina } from "../config/routes";

// Link interno vero (<a href>) che mantiene la navigazione SPA.
// - click normale: preventDefault + navigate(to), come prima;
// - ctrl/cmd/shift/alt o tasto centrale: comportamento nativo del browser
//   (nuova scheda/finestra), senza navigazione interna;
// - nell'HTML prerenderizzato resta un link scansionabile dai crawler.
export default function NavLink({ to, navigate, href, onClick, style, className, children, ...rest }) {
  const url = href || urlDiPagina(to);
  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!navigate) return;
    e.preventDefault();
    navigate(to);
  };
  return (
    <a
      href={url}
      onClick={handleClick}
      className={className}
      // Con una classe (btn-gold, btn-outline…) il colore lo decide la classe.
      style={className ? { textDecoration: "none", ...style } : { color: "inherit", textDecoration: "none", ...style }}
      {...rest}
    >
      {children}
    </a>
  );
}
