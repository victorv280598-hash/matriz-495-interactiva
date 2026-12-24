#!/usr/bin/env python3
"""Extrae data/matriz.json desde el Excel de Victor (solo lectura).

Soporta el libro v6 por conceptos (hojas 03/04/06/08/09/10/11/14/19/20)
y el formato anterior (Panel_Control, Maestra_495, Nombres_72).
No inventa: hueco 449-494, canon Lauviah/Laviah, Solfeggio y léxico 450
quedan PENDIENTE tal como los marca el libro.
Uso: python3 scripts/extraer_excel.py ruta/al/archivo.xlsx
"""
import json
import sys
from pathlib import Path

from openpyxl import load_workbook

MAESTRA_HEADERS = ['ID', 'Ciclo', 'Fila_Y', 'Col_X', 'Prefijo_Y', 'Sentimiento_Base',
                   'Coordenada_Oficial', 'Emoji', 'Eje_Z_Tipo', 'Ref_SARA_Hex',
                   'Estado_SARA_Vinculado', 'Color_Emocion_HEX', 'Semitono_Idx',
                   'Nota_Musical', 'Frecuencia_Hz', 'Log2_Hz',
                   'Color_Espectrografico_HEX', 'ID_Lexico_450',
                   'Sentimiento_450_Vinculado', 'ID_Espejo', 'MK', '┌Y┬!┐']
NOMBRES_HEADERS = ['N_72', 'Nombre', 'Raíz_3_Hebreo', 'Nombre_Hebreo', 'Gematria_Raíz',
                   'Gematria_Nombre', 'Coro', 'Regente', 'Fechas_Físico', 'Hora_20min',
                   'Atributo', 'Ámbito', 'ID_495_Gematria', 'Coordenada_495',
                   'Sentimiento_495', 'Nota_495', 'Hz_495', 'Color_Emoción_HEX',
                   'Color_Espectro_HEX', 'Semitono_72', 'Nota_72', 'Hz_72', 'Color_72_HEX']


def filas_concepto(ws, n):
    """Hojas v6: título fila 1, nota fila 2, encabezado fila 3, datos desde fila 4."""
    return [[ws.cell(r, c).value for c in range(1, ws.max_column + 1)]
            for r in range(4, 4 + n)]


def desde_v6(wb):
    coord = filas_concepto(wb['03_Coordenadas_495'], 495)
    sent = filas_concepto(wb['04_Sentimientos_495'], 495)
    sara = filas_concepto(wb['06_SARA_Nodo'], 495)
    semi = filas_concepto(wb['08_Semitonos_Nodo'], 495)
    col = filas_concepto(wb['09_Colores_495'], 495)
    maestra = []
    for i in range(495):
        assert coord[i][0] == i and sent[i][0] == i, i
        maestra.append([
            coord[i][0], coord[i][1], coord[i][2], coord[i][3], coord[i][4],
            coord[i][5], coord[i][6], coord[i][7], coord[i][8],
            sara[i][2], sara[i][3], col[i][2],
            semi[i][2], semi[i][3], semi[i][4], semi[i][5],
            col[i][3], sent[i][3], sent[i][4],
            coord[i][9], coord[i][10], coord[i][11],
        ])
    ident = filas_concepto(wb['10_Nombres_72_Dios'], 72)
    enl = filas_concepto(wb['11_Nombres_Enlaces'], 72)
    nombres = []
    for i in range(72):
        assert ident[i][1] == enl[i][1], (i, ident[i][1], enl[i][1])
        fila = list(ident[i][:12]) + list(enl[i][2:13])
        fila[19] = float(fila[19])  # Semitono_72 numérico, como en el espejo anterior
        nombres.append(fila)
    rejilla = wb['14_Rejilla_45x11']
    pendientes = [r for r in filas_concepto(wb['19_Pendientes'], 10)
                  if r[1] is not None]
    auditoria = [r for r in filas_concepto(wb['20_Auditoria'], 20)
                 if r[0] is not None]
    return {
        'source_version': 'v6 por conceptos (21 hojas)',
        'panel_row_labels': [rejilla.cell(r, 1).value for r in range(4, 49)],
        'panel_col_labels': [rejilla.cell(3, c).value for c in range(3, 14)],
        'maestra_headers': MAESTRA_HEADERS, 'maestra': maestra,
        'nombres_headers': NOMBRES_HEADERS, 'nombres': nombres,
        'pendientes': [{'pendiente': r[1], 'donde': r[2], 'falta': r[3]}
                       for r in pendientes],
        'auditoria': [{'control': r[0], 'esperado': r[1], 'obtenido': r[2],
                       'estado': r[3]} for r in auditoria],
    }


def desde_anterior(wb):
    def filas(ws, r1, r2, cols):
        return [[ws.cell(r, c).value for c in cols] for r in range(r1, r2 + 1)]
    return {
        'source_version': 'formato anterior (Maestra_495 / Nombres_72)',
        'panel_row_labels': [wb['Panel_Control'].cell(r, 1).value for r in range(6, 51)],
        'panel_col_labels': [wb['Panel_Control'].cell(5, c).value for c in range(3, 14)],
        'maestra_headers': [wb['Maestra_495'].cell(2, c).value for c in range(1, 23)],
        'maestra': filas(wb['Maestra_495'], 3, 497, range(1, 23)),
        'nombres_headers': [wb['Nombres_72'].cell(2, c).value for c in range(1, 24)],
        'nombres': filas(wb['Nombres_72'], 3, 74, range(1, 24)),
        'pendientes': [], 'auditoria': [],
    }


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    origen = Path(sys.argv[1])
    wb = load_workbook(origen, data_only=True)
    data = desde_v6(wb) if '10_Nombres_72_Dios' in wb.sheetnames else desde_anterior(wb)
    data = {'source': origen.name, **data}
    assert len(data['maestra']) == 495, len(data['maestra'])
    assert len(data['nombres']) == 72, len(data['nombres'])
    mebahel = next(f for f in data['nombres'] if f[1] == 'Mebahel')
    assert (mebahel[12], mebahel[13], mebahel[14]) == ('47', '%D', 'NOSTALGIA'), mebahel
    destino = Path(__file__).resolve().parent.parent / 'data' / 'matriz.json'
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
    print(f"OK {destino} · 495 nodos · 72 nombres · {data['source_version']}")


if __name__ == '__main__':
    main()
