import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { id495, hzDeSemitono, vistaExcel } from '../assets/js/formulas.js';

const data = JSON.parse(readFileSync(new URL('../data/matriz.json', import.meta.url), 'utf8'));

assert.equal(data.maestra.length, 495, '495 nodos');
assert.equal(data.nombres.length, 72, '72 nombres');
assert.deepEqual(data.maestra.map((f) => f[0]), Array.from({ length: 495 }, (_, i) => i), 'IDs 0-494');

// Primera fila espejo igual que Panel_Control: MK MJ MI ... MA
// Espejo = coordenada del nodo ID_Espejo (la columna MK viene recorrida una fila).
const coordPorId = new Map(data.maestra.map((f) => [f[0], f[6]]));
assert.deepEqual(
  data.maestra.slice(0, 11).map((f) => coordPorId.get(f[19])),
  ['MK', 'MJ', 'MI', 'MH', 'MG', 'MF', 'ME', 'MD', 'MC', 'MB', 'MA'],
);
assert.equal(coordPorId.get(data.maestra[47][19]), 'IH', 'espejo de Mebahel');

// Mebahel intacto
const mebahel = data.nombres.find((f) => f[1] === 'Mebahel');
assert.ok(mebahel, 'Mebahel existe');
assert.equal(mebahel[12], '47');
assert.equal(mebahel[13], '%D');
assert.equal(mebahel[14], 'NOSTALGIA');
assert.equal(mebahel[20], 'C#1');
assert.equal(mebahel[21], '42.38');

// Hueco PENDIENTE exactamente 449-494
const pendientes = data.maestra.filter((f) => !f[18]).map((f) => f[0]);
assert.deepEqual(pendientes, Array.from({ length: 46 }, (_, i) => 449 + i));

// Fórmulas
assert.equal(id495(47), 47);
assert.equal(id495(455), 455);
assert.ok(Math.abs(hzDeSemitono(13) - 42.38) < 0.01, 'Hz semitono 13');
const nodo = { nota: 'B0', hz: 37.75, sentimiento: 'NOSTALGIA', emoji: '✨', espejo: 'IH', coordenada: '%D' };
assert.equal(vistaExcel(nodo, { G: true, F: true, E: true, D: true }), 'B0 (37.8Hz)');
assert.equal(vistaExcel(nodo, { G: false, F: true, E: true, D: true }), 'NOSTALGIA');
assert.equal(vistaExcel(nodo, { G: false, F: false, E: false, D: true }), 'IH');
assert.equal(vistaExcel(nodo, { G: false, F: false, E: false, D: false }), '%D');

// Libro v6: pendientes explícitos y auditoría OK, sin inventar
assert.equal(data.pendientes.length, 4, '4 pendientes v6');
assert.ok(data.auditoria.length === 10 && data.auditoria.every((a) => a.estado === 'OK'), 'auditoría v6 OK');
for (const nombre of ['Nith-Haiah', 'Nithael']) {
  assert.equal(data.nombres.find((f) => f[1] === nombre)[14], 'PENDIENTE', nombre + ' PENDIENTE');
}
// Columna espejo ya alineada con ID_Espejo en v6
assert.equal(data.maestra[47][20], 'IH', 'espejo Mebahel en datos v6');

console.log('OK · 495/72 · Mebahel · espejo MK-MA · PENDIENTE 449-494 · fórmulas · v6 pendientes/auditoría');
