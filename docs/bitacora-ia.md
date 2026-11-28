# Bitácora de uso de IA (código)

**Herramienta:** Claude Code (modelo Claude Opus 5.5, Anthropic), usado por Kenny Rivera como asistente de programación en el repositorio.
**Regla aplicada:** ninguna sugerencia entra a `main` sin pruebas automatizadas en verde en CI; las reglas de negocio se escribieron prueba primero (rojo → verde → refactor) y el CI en rojo quedó registrado antes de cada verde. Las decisiones de alcance, el merge de cada PR y la configuración de Render/GitHub las tomó el equipo.

| # | Objetivo | Fragmento relevante (qué propuso la IA) | Comprobación | Errores detectados | Decisión final |
|---|---|---|---|---|---|
| 1 | Elegir el stack | Node 24 + Express 5 + Vitest + Supertest, datos en memoria; descartar Jest (ESM experimental) y `better-sqlite3` (sin binarios para Node 24) | Se instaló y corrió en la máquina del equipo y en GitHub Actions | La versión del umbral de cobertura en Vitest 5 no estaba confirmada | Se adoptó el stack; se verificó la opción en los tipos de Vitest y se decidió **no** fijar umbrales para no premiar el porcentaje |
| 2 | Pruebas de las reglas del docente | Casos de `postulacion.test.js`, `horario.test.js`, `cierre.test.js`, `cancelacion.test.js` a partir de los criterios del backlog | Cada prueba falló primero (CI en rojo: runs 46105991453, 46110475582, 46111318837, 46111511292) y pasó con el código mínimo | La IA propuso inicialmente un `aMinutos()` duplicado en dos módulos | Se aceptaron las pruebas; la duplicación se eliminó en el refactor `c034e2d` |
| 3 | Aviso de choque de horario (IMP-07) | Responder 409 `schedule-conflict` salvo que el voluntario envíe `confirmarAunqueChoque: true` | Prueba de integración: sin confirmar no se crea la postulación; confirmando queda `PENDIENTE` | Una prueba anterior usaba un reto sin horario y habría roto la detección | Se aceptó; el servicio ignora retos sin horario y se probó |
| 4 | Vistas HTML accesibles | Formularios con `<label>`, regiones `role="status"`, diálogos `<dialog>`, armado del DOM sin `innerHTML` | Prueba manual en el navegador (clics y teclado) y `vistas.test.js` | (a) `ev.currentTarget` era `null` después de un `await` y el formulario no se reiniciaba; (b) tras postular el foco se perdía porque el botón se re-renderiza; (c) el color de foco propuesto (`#f2b01e`) no tenía contraste 3:1 con el fondo blanco | Se corrigieron los tres antes del PR #5: capturar el formulario antes de `await`, mover el foco al mensaje de estado y cambiar el color de foco |
| 5 | Datos de demostración | Retos ficticios en `seed-data.json` | Recorrido de la demo en el navegador | Los retos sin `historial` mostraban «Historial: CERRADO» incompleto; faltaba un reto parecido para que la cancelación mostrara alternativas | Se agregaron el historial y el reto *Afiches* |
| 6 | Despliegue | Render Free con Auto-Deploy apagado y Deploy Hook como secreto de GitHub | `/health` en Render devolvió el commit del merge `21c4536` tras el job `deploy` | — | Se aceptó; el valor del hook nunca se mostró en el chat, el código ni las capturas |
| 7 | Documentación de evidencias | Trazabilidad, RNF, cobertura, C4 nivel 4 y guion de demo | Los enlaces apuntan a commits y ejecuciones reales; los diagramas Mermaid se validaron con `mermaid-cli` | Las cifras de cobertura se tomaron del reporte real, no se estimaron | El equipo revisa y ajusta los textos para los informes |

## Riesgos de usar IA sin verificar (y cómo se mitigaron)

- **Pruebas que pasan por la razón equivocada:** mitigado empujando siempre el commit rojo solo, para ver la falla en CI antes del verde.
- **Código accesible solo en apariencia:** mitigado con una prueba manual con teclado; la IA no detectó por sí sola el foco perdido hasta que se probó en el navegador.
- **Evidencia inflada:** no se registraron sesiones de pareja ni coautorías que no ocurrieron; los PR #2 y #4 tienen revisiones reales de Joan y Randi.
