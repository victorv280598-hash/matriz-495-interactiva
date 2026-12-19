# Matriz 495 interactiva

Espejo dinámico de la matriz 495 de **Victor José Vázquez Preciado** y los **72 nombres de Dios**.
El Excel es la fuente de verdad; este repositorio solo lo refleja con una interacción
más visual: rejilla 45×11 con capas combinables, buscador, ficha por celda y por
nombre, filtro por ciclo, Solo Eje Z y sonido senoidal opcional en el Hz de la celda.

## Capas vs. Modo Excel

En el Excel, la fórmula de `Panel_Control` muestra una sola cosa por celda, con
prioridad **G3 Semitonos > F3 Sentimientos > E3 Emojis > D3 Espejo > Coordenada**.
Aquí las capas se combinan (espejo + sentimiento + color a la vez) y el
**Modo Excel** replica la prioridad original con las casillas C3:H3 para comparar.

En móvil la vista **Legible** (celdas anchas con desplazamiento lateral) es la
predeterminada; **Mapa** conserva las 11 columnas que caben en pantalla.

## Fórmulas conservadas

- `ID_495 = MOD(gematría de la raíz de 3 letras, 495)`
- `Hz = 20 · 2^(n/12)`, n = semitono desde C0 = 20 Hz
- Enlaces Maestra_495 → Léxico/SARA y Nombres_72 → Maestra/Semitonos, como en el Excel

Ver `assets/js/formulas.js`.

## Datos

`data/matriz.json` se genera desde el Excel con:

```sh
python3 scripts/extraer_excel.py ruta/al/archivo.xlsx
```

El extractor lee solo `Panel_Control` (etiquetas), `Maestra_495` y `Nombres_72`.
Los IDs 449–494 se muestran como **PENDIENTE**: su catálogo de sentimientos lo
define Victor, no se inventa.

## Pruebas

```sh
node tests/test.mjs
```

Verifica conteos 495/72, Mebahel (ID 47, %D, NOSTALGIA, C#1 / 42.38 Hz),
la primera fila espejo MK…MA y el hueco PENDIENTE 449–494.

## Ver en local

```sh
python3 -m http.server 8000
# abrir http://localhost:8000
```

La matriz 495 es sistema de Victor José Vázquez Preciado; los 72 nombres son de Dios.
