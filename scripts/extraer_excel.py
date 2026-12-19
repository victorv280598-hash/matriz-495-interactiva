#!/usr/bin/env python3
"""Extrae data/matriz.json desde el Excel de Victor (solo lectura).

Lee únicamente Panel_Control (etiquetas), Maestra_495 y Nombres_72.
No copia declaraciones ni datos personales de otras celdas.
Uso: python3 scripts/extraer_excel.py ruta/al/archivo.xlsx
"""
import json
import sys
from pathlib import Path

from openpyxl import load_workbook


def filas(ws, r1, r2, cols):
    return [[ws.cell(r, c).value for c in cols] for r in range(r1, r2 + 1)]


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    origen = Path(sys.argv[1])
    wb = load_workbook(origen, data_only=True)
    data = {
        "source": origen.name,
        "panel_row_labels": [wb["Panel_Control"].cell(r, 1).value for r in range(6, 51)],
        "panel_col_labels": [wb["Panel_Control"].cell(5, c).value for c in range(3, 14)],
        "maestra_headers": [wb["Maestra_495"].cell(2, c).value for c in range(1, 23)],
        "maestra": filas(wb["Maestra_495"], 3, 497, range(1, 23)),
        "nombres_headers": [wb["Nombres_72"].cell(2, c).value for c in range(1, 24)],
        "nombres": filas(wb["Nombres_72"], 3, 74, range(1, 24)),
    }
    assert len(data["maestra"]) == 495, len(data["maestra"])
    assert len(data["nombres"]) == 72, len(data["nombres"])
    destino = Path(__file__).resolve().parent.parent / "data" / "matriz.json"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    print(f"OK {destino} · 495 nodos · 72 nombres")


if __name__ == "__main__":
    main()
