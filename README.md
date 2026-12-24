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

El extractor soporta el **libro v6 por conceptos** (hojas 03/04/06/08/09/10/11/14,
pendientes de la 19 y auditoría de la 20) y el formato anterior
(`Panel_Control`, `Maestra_495`, `Nombres_72`).
Los IDs 449–494 se muestran como **PENDIENTE**: su catálogo de sentimientos lo
define Victor, no se inventa. Tampoco se inventan el canon Lauviah/Laviah,
los bloques Solfeggio 528–963 ni la entrada 450 del léxico: quedan PENDIENTE
en el panel «Fuente y pendientes».

## Actualización v6 (2026-12-23)

- Datos regenerados desde el libro v6 de Victor; coordenadas, sentimientos,
  colores y Hz coinciden con el espejo anterior. Cambios reales: Nith-Haiah y
  Nithael ahora salen **PENDIENTE** explícito y la columna espejo quedó alineada
  con `ID_Espejo` (antes venía recorrida una fila). Mebahel intacto.
- Interfaz: panel plegado «Fuente y pendientes» con la auditoría del libro
  (10/10 OK) y sus 4 pendientes, sin saturar la rejilla ni micro-patrones.
- Nota del libro: `02_Panel_Control` B4 trae `#VALUE!` (casillas C3:H3 con texto
  «Falso»/«verdadero»); es del Excel, no de este espejo, y no se tocó el original.
- Revisión producción/planeación — Estevan Preciado (IT): extractor v6 + formato
  anterior, tests verdes, móvil primero. Jose Preciado (Calidad): necesidad del
  cliente cubierta sin inventar pendientes; sin veto.

## Pruebas

```sh
node tests/test.mjs
```

Verifica conteos 495/72, Mebahel (ID 47, %D, NOSTALGIA, C#1 / 42.38 Hz),
la primera fila espejo MK…MA, el hueco PENDIENTE 449–494 y, en v6,
los 4 pendientes explícitos con auditoría 10/10 OK.

## Ver en local

```sh
python3 -m http.server 8000
# abrir http://localhost:8000
```

La matriz 495 es sistema de Victor José Vázquez Preciado; los 72 nombres son de Dios.
