// Fórmulas de la matriz, espejo de la estructura del Excel de Victor.
// El Excel es la fuente de verdad; aquí solo se replica su lógica.

// ID_495 = MOD(gematria de la raíz de 3 letras, 495)
export const id495 = (gematriaRaiz) => ((gematriaRaiz % 495) + 495) % 495;

// Hz logarítmicos de la matriz: f = 20 · 2^(n/12), n = semitono desde C0 = 20 Hz
export const hzDeSemitono = (n) => 20 * Math.pow(2, n / 12);

// Prioridad exacta de la fórmula de Panel_Control (una sola cosa por celda):
// G3 Semitonos/Hz > F3 Sentimientos > E3 Emojis > D3 Vista Espejo > Coordenada
export function vistaExcel(nodo, t) {
  if (t.G) return `${nodo.nota} (${redondea(nodo.hz)}Hz)`;
  if (t.F) return nodo.sentimiento ?? 'PENDIENTE';
  if (t.E) return nodo.emoji;
  if (t.D) return nodo.espejo;
  return nodo.coordenada;
}

export const redondea = (x) => Math.round(Number(x) * 10) / 10;

// Contraste legible sobre el color de la celda
export function textoSobre(hex) {
  const h = String(hex || '#888888').replace('#', '');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.62 ? '#1d1530' : '#ffffff';
}
