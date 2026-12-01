// utils/colores.js
const TEXTO_OSCURO = "second-text-color";  // el que se lee bien sobre fondos CLAROS
const TEXTO_CLARO  = "primary-text-color"; // el que se lee bien sobre fondos OSCUROS

export const claseDeTexto = (hex) => {
  let h = (hex || "").replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return TEXTO_OSCURO;

  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const luminosidad = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminosidad > 0.55 ? TEXTO_OSCURO : TEXTO_CLARO;
};