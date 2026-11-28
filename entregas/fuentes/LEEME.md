# Fuentes de los informes (Kanban y DevOps)

- `pdf/kanban.html` → `entregas/unidad-3-tablero-kanban.pdf` (6 páginas)
- `pdf/devops.html` → `entregas/tarea-devops-impulsolocal.pdf` (5 páginas; queda en 6 o menos con las capturas manuales)
- `img/`: capturas. Las de GitHub y del MVP se tomaron el 28/11/2026; las del tablero se reconstruyeron a partir de los commits y merges; los logs del CI se descargaron de la API de GitHub Actions.

## Agregar las capturas que requieren sesión

Copia `secrets.png`, `render_logs.png`, `render_events.png` y, si quieres, `rollback.png` en `img/`. Mientras falte alguna, el HTML muestra un recuadro rojo en su lugar.

## Regenerar el PDF

Opción A, sin instalar nada: abre `pdf/devops.html` en Chrome → Imprimir → Guardar como PDF (A4, márgenes predeterminados y «Gráficos de fondo» activado).

Opción B, con Node:

```bash
npm i --no-save playwright && npx playwright install chromium
cd entregas/fuentes/pdf && node generar_pdf.js devops.html ../../tarea-devops-impulsolocal.pdf
```
