import { vistaExcel, textoSobre, redondea } from './formulas.js';

const $ = (s) => document.querySelector(s);
const num = (x) => (x === null || x === undefined || x === '' ? null : Number(String(x).replace(',', '.')));

const CAPAS = [
  ['coordenada', 'Coordenada'],
  ['espejo', 'Vista espejo'],
  ['emoji', 'Emoji'],
  ['sentimiento', 'Sentimiento'],
  ['nota', 'Nota / Hz'],
  ['color', 'Color'],
];
const EXCEL = [
  ['C', 'C3 Coordenadas'], ['D', 'D3 Espejo'], ['E', 'E3 Emojis'],
  ['F', 'F3 Sentimientos'], ['G', 'G3 Semitonos'], ['H', 'H3 Solo Eje Z'],
];

const estado = {
  capas: { coordenada: false, espejo: true, emoji: false, sentimiento: true, nota: false, color: true },
  excel: { C: false, D: true, E: false, F: false, G: false, H: false },
  modoExcel: false,
  vista: window.innerWidth < 900 ? 'legible' : 'mapa',
  ciclo: 0, soloZ: false, marcar72: true, sonido: false,
  sel: null,
};

let nodos = [], nombres = [], porId = new Map(), nombresPorId = new Map(), etiquetasFila = [];

function nodoDe(fila) {
  return {
    id: num(fila[0]), ciclo: num(fila[1]), filaY: num(fila[2]), colX: fila[3], prefijo: fila[4],
    base: fila[5], coordenada: fila[6], emoji: fila[7], ejeZ: fila[8], saraHex: fila[9],
    sara: fila[10], colorEmocion: fila[11], semitono: num(fila[12]), nota: fila[13],
    hz: num(fila[14]), colorEspectro: fila[16], idLexico: num(fila[17]),
    sentimiento: fila[18] || null, idEspejo: num(fila[19]), espejo: fila[20],
  };
}
function nombreDe(fila) {
  return {
    n: num(fila[0]), nombre: fila[1], raiz: fila[2], hebreo: fila[3],
    gemRaiz: num(fila[4]), gemNombre: num(fila[5]), coro: fila[6], regente: fila[7],
    fechas: fila[8], hora: fila[9], atributo: fila[10], ambito: fila[11],
    id495: num(fila[12]), coordenada: fila[13], sentimiento: fila[14],
    nota495: fila[15], hz495: num(fila[16]), colorEmocion: fila[17], colorEspectro: fila[18],
    semitono72: num(fila[19]), nota72: fila[20], hz72: num(fila[21]), color72: fila[22],
  };
}

async function cargar() {
  const r = await fetch('data/matriz.json');
  const data = await r.json();
  nodos = data.maestra.map(nodoDe);
  nombres = data.nombres.map(nombreDe);
  etiquetasFila = data.panel_row_labels;
  porId = new Map(nodos.map((n) => [n.id, n]));
  // Espejo = coordenada del nodo espejo (ID_Espejo), como lo muestra Panel_Control.
  // La columna MK del Excel viene recorrida una fila; no usarla directo.
  for (const n of nodos) n.espejo = porId.get(n.idEspejo)?.coordenada ?? null;
  nombresPorId = new Map();
  for (const nom of nombres) {
    if (!nombresPorId.has(nom.id495)) nombresPorId.set(nom.id495, []);
    nombresPorId.get(nom.id495).push(nom);
  }
  $('#conteo').textContent = `${nodos.length} nodos · ${nombres.length} nombres · IDs 449–494 PENDIENTE de catálogo`;
  const audOk = (data.auditoria || []).every((a) => a.estado === 'OK');
  $('#fuente').textContent = `Fuente: ${data.source_version || 'Excel de Victor'} · auditoría del libro ${audOk ? 'OK (10/10)' : 'revisar'}.`;
  $('#pendientes').innerHTML = (data.pendientes || [])
    .map((x) => `<li><strong>${x.pendiente}</strong> — ${x.falta}</li>`).join('');
  pintarControles();
  pintarRejilla();
}

function chips(contenedor, defs, obj, alCambiar) {
  contenedor.innerHTML = '';
  for (const [clave, etiqueta] of defs) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (obj[clave] ? ' on' : '');
    b.textContent = etiqueta;
    b.setAttribute('aria-pressed', String(!!obj[clave]));
    b.onclick = () => { obj[clave] = !obj[clave]; alCambiar(); };
    contenedor.appendChild(b);
  }
}

function pintarControles() {
  chips($('#capas'), CAPAS, estado.capas, () => { pintarControles(); pintarRejilla(); });
  chips($('#excelToggles'), EXCEL, estado.excel, () => { pintarControles(); pintarRejilla(); });
  $('#capasGroup').hidden = estado.modoExcel;
  $('#excelGroup').hidden = !estado.modoExcel;
  $('#viewMapa').classList.toggle('on', estado.vista === 'mapa');
  $('#viewLegible').classList.toggle('on', estado.vista === 'legible');
  const panel = $('#panel');
  const abierto = window.innerWidth >= 900 || panel.dataset.abierto === '1';
  panel.hidden = !abierto;
  $('#togglePanel').setAttribute('aria-expanded', String(abierto));
}

function contenidoCelda(n) {
  if (estado.modoExcel) {
    return `<span class="sent">${vistaExcel(n, estado.excel)}</span>`;
  }
  const partes = [];
  if (estado.marcar72 && nombresPorId.has(n.id)) partes.push('<span class="mark">✦</span>');
  if (estado.capas.emoji) partes.push(`<span class="emoji">${n.emoji ?? ''}</span>`);
  if (estado.capas.coordenada) partes.push(`<span class="coord">${n.coordenada}</span>`);
  if (estado.capas.espejo) partes.push(`<span class="coord">${n.espejo ?? ''}</span>`);
  if (estado.capas.sentimiento) partes.push(`<span class="sent">${n.sentimiento ?? 'PENDIENTE'}</span>`);
  if (estado.capas.nota) partes.push(`<span class="nota">${n.nota} · ${redondea(n.hz)} Hz</span>`);
  return partes.join('') || `<span class="coord">${n.coordenada}</span>`;
}

function atenuado(n) {
  if (estado.ciclo && n.ciclo !== estado.ciclo) return true;
  const soloZ = estado.modoExcel ? estado.excel.H : estado.soloZ;
  if (soloZ && !String(n.ejeZ || '').startsWith('Eje Z')) return true;
  return false;
}

function pintarRejilla() {
  const grid = $('#grid');
  grid.className = 'grid ' + estado.vista;
  grid.innerHTML = '';
  const esquina = document.createElement('div');
  esquina.className = 'corner';
  grid.appendChild(esquina);
  for (const col of 'ABCDEFGHIJK') {
    const h = document.createElement('div');
    h.className = 'colhead'; h.textContent = col;
    grid.appendChild(h);
  }
  nodos.forEach((n, i) => {
    if (i % 11 === 0) {
      const rh = document.createElement('div');
      rh.className = 'rowhead';
      rh.textContent = etiquetasFila[i / 11] ?? '';
      grid.appendChild(rh);
    }
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cell' + (atenuado(n) ? ' dim' : '') + (estado.sel === n.id ? ' sel' : '');
    b.dataset.id = n.id;
    const conColor = estado.modoExcel || estado.capas.color;
    b.style.background = conColor ? (n.colorEmocion || '#444') : 'var(--surface2)';
    b.style.color = conColor ? textoSobre(n.colorEmocion) : 'var(--text)';
    b.innerHTML = contenidoCelda(n);
    b.title = `${n.coordenada} · ${n.sentimiento ?? 'PENDIENTE'}`;
    b.onclick = () => seleccionar(n.id, true);
    grid.appendChild(b);
  });
}

let audioCtx = null;
function sonar(hz) {
  if (!estado.sonido || !hz) return;
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'sine'; o.frequency.value = hz;
  g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.4);
  o.connect(g).connect(audioCtx.destination);
  o.start(); o.stop(audioCtx.currentTime + 1.45);
}

function seleccionar(id, conSonido = false) {
  estado.sel = id;
  const n = porId.get(id);
  if (!n) return;
  document.querySelectorAll('.cell.sel').forEach((c) => c.classList.remove('sel'));
  const celda = document.querySelector(`.cell[data-id="${id}"]`);
  if (celda) {
    celda.classList.add('sel');
    celda.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
  const noms = nombresPorId.get(id) || [];
  $('#detailBody').innerHTML = `
    <h2>${n.coordenada} · ${n.sentimiento ?? 'PENDIENTE'}</h2>
    <p class="sub">ID ${n.id} · espejo ${n.espejo ?? '—'} (ID ${n.idEspejo ?? '—'}) · ciclo ${n.ciclo}</p>
    <div class="swatches">
      <span class="swatch"><i style="background:${n.colorEmocion}"></i>Emoción ${n.colorEmocion}</span>
      <span class="swatch"><i style="background:${n.colorEspectro}"></i>Espectro ${n.colorEspectro}</span>
    </div>
    <dl>
      <dt>Sentimiento base</dt><dd>${n.base ?? '—'}</dd>
      <dt>Emoji</dt><dd>${n.emoji ?? '—'}</dd>
      <dt>SARA</dt><dd>${n.sara ?? '—'} (${n.saraHex ?? '—'})</dd>
      <dt>Nota / Hz</dt><dd>${n.nota} · ${redondea(n.hz)} Hz · semitono ${n.semitono}</dd>
      <dt>Eje</dt><dd>${n.ejeZ ?? '—'}</dd>
      <dt>Léxico</dt><dd>${n.idLexico ?? 'PENDIENTE de catálogo'}</dd>
    </dl>
    ${noms.length ? `<h3>Nombres en este ID</h3>${noms.map((x) => `
      <div><span class="nombre-chip">✦ ${x.n}. ${x.nombre} · ${x.raiz}</span>
      <p class="hint">${x.coro} · ${x.regente} · ${x.fechas} · ${x.hora}<br>
      Gematría raíz ${x.gemRaiz} → ID ${x.id495} · semitono 72: ${x.semitono72} · ${x.nota72} / ${redondea(x.hz72)} Hz<br>
      ${x.atributo}. ${x.ambito}.</p></div>`).join('')}` : ''}
    <p><button type="button" class="linklike" id="irEspejo">Ir a su espejo (${n.espejo ?? ''})</button></p>`;
  $('#detail').classList.add('open');
  const ir = $('#irEspejo');
  if (ir && n.idEspejo !== null) ir.onclick = () => seleccionar(n.idEspejo, true);
  if (conSonido) sonar(n.hz);
}

function buscar(texto) {
  const q = texto.trim().toLowerCase();
  const caja = $('#results');
  if (!q) { caja.hidden = true; return; }
  const res = [];
  for (const nom of nombres) {
    if (nom.nombre.toLowerCase().includes(q)) res.push({ tipo: 'nombre', nom });
  }
  for (const n of nodos) {
    if ((n.sentimiento || '').toLowerCase().includes(q) || String(n.coordenada).toLowerCase() === q) {
      res.push({ tipo: 'nodo', n });
    }
    if (res.length >= 14) break;
  }
  caja.innerHTML = res.slice(0, 14).map((r, i) => r.tipo === 'nombre'
    ? `<button type="button" data-i="${i}"><span>✦ ${r.nom.nombre}</span><small>${r.nom.coordenada} · ${r.nom.sentimiento ?? ''}</small></button>`
    : `<button type="button" data-i="${i}"><span>${r.n.sentimiento ?? 'PENDIENTE'}</span><small>${r.n.coordenada} · ID ${r.n.id}</small></button>`
  ).join('') || '<button type="button" disabled>Sin resultados</button>';
  caja.hidden = false;
  caja.querySelectorAll('button[data-i]').forEach((b) => {
    b.onclick = () => {
      const r = res[Number(b.dataset.i)];
      caja.hidden = true;
      seleccionar(r.tipo === 'nombre' ? r.nom.id495 : r.n.id, true);
    };
  });
}

$('#search').addEventListener('input', (e) => buscar(e.target.value));
document.addEventListener('click', (e) => {
  if (!e.target.closest('.searchbox')) $('#results').hidden = true;
});
$('#viewMapa').onclick = () => { estado.vista = 'mapa'; pintarControles(); pintarRejilla(); };
$('#viewLegible').onclick = () => { estado.vista = 'legible'; pintarControles(); pintarRejilla(); };
$('#togglePanel').onclick = () => {
  const p = $('#panel');
  p.dataset.abierto = p.hidden ? '1' : '0';
  pintarControles();
};
$('#modoExcel').onchange = (e) => { estado.modoExcel = e.target.checked; pintarControles(); pintarRejilla(); };
$('#sonido').onchange = (e) => { estado.sonido = e.target.checked; };
$('#ciclo').onchange = (e) => { estado.ciclo = Number(e.target.value); pintarRejilla(); };
$('#soloZ').onchange = (e) => { estado.soloZ = e.target.checked; pintarRejilla(); };
$('#marcar72').onchange = (e) => { estado.marcar72 = e.target.checked; pintarRejilla(); };
$('#detailClose').onclick = () => $('#detail').classList.remove('open');
$('#buscarMebahel').onclick = () => { const m = nombres.find((x) => x.nombre === 'Mebahel'); if (m) seleccionar(m.id495, true); };
window.addEventListener('resize', pintarControles);

cargar().catch((err) => {
  $('#detailBody').innerHTML = `<h2>No cargaron los datos</h2><p>${err.message}</p>
    <p class="hint">Sirve la carpeta con un servidor local o GitHub Pages; abrir el archivo directo bloquea la lectura de data/matriz.json.</p>`;
});
