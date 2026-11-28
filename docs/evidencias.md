# Evidencias del código (para informes y videos)

Todo lo de esta página es verificable en GitHub. Para las capturas, abrir cada enlace con la sesión iniciada.

## MVP desplegado

| Qué | Dónde |
|---|---|
| Aplicación | https://impulsolocal-grupo6.onrender.com (voluntario) · https://impulsolocal-grupo6.onrender.com/organizador.html |
| Versión desplegada | https://impulsolocal-grupo6.onrender.com/health → muestra `version` y el `commit` exacto que está en línea (cambia con cada merge a `main`) |
| Etiquetas | [`v1.0.0`](https://github.com/KennyR0/Modelado-Grupo-6/releases/tag/v1.0.0) (`21c4536`): MVP con IMP-01 a IMP-09 y vistas · [`v1.1.0`](https://github.com/KennyR0/Modelado-Grupo-6/releases/tag/v1.1.0): agrega IMP-10 (panel de participación) |
| Despliegue automático | job `deploy` de la [ejecución de CI en `main`](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46188349325): corre solo si pasan las pruebas y llama al Deploy Hook de Render guardado como secreto `RENDER_DEPLOY_HOOK_URL` (Auto-Deploy de Render apagado) |
| Logs | Render → servicio `impulsolocal-grupo6` → pestaña **Logs** |
| Rollback | Render → **Events** → elegir un despliegue anterior → **Rollback** (el plan gratuito permite volver a los 2 anteriores), o `git revert <sha>` + push a `main`, que el CI vuelve a desplegar |
| Entorno local | `npm ci` y luego `npm start` → http://localhost:3000 (ver README) |

## Ciclos TDD (rojo → verde → refactor) con CI

| Ciclo | Regla | 🔴 Rojo | 🟢 Verde | ♻️ Refactor |
|---|---|---|---|---|
| 1 | Cupo: la última plaza no se asigna dos veces; postular queda pendiente (IMP-05/06) | `3eeab69` · [CI rojo](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46105991453) | `f4efe59` · [CI verde](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46106085656) | `95efe32` |
| 2 | Choque de horario y «una coincidencia no inscribe» (IMP-07/04) | `e9796d6` · [CI rojo](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46110475582) | `becaf23` · [CI verde](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46110563084) | `c034e2d` |
| 3 | Solo un organizador valida el cierre (IMP-08) | `c00b268` · [CI rojo](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46111318837) | `f2f4e4a` · [CI verde](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46111392243) | `8b9356a` |
| 4 | Cambio de requisito: cancelar con alternativas sin inscribir (IMP-09) | `78ebf81` · [CI rojo](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46111511292) | `0431ffc` · [CI verde](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46111593082) | `0b14e08` |

El primer CI rojo (ciclo 1) sirve además como el **fallo controlado** de la tarea DevOps: prueba que falla a propósito → ejecución roja → código → ejecución verde.

## Pipeline de CI

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) corre en cada push y en cada PR hacia `main`:

1. **Obtener el código** (`actions/checkout`).
2. **Instalar Node 24** con caché de npm.
3. **`npm ci`**: instala exactamente las versiones de `package-lock.json` (reproducible).
4. **Pruebas con cobertura** (`npm run coverage`): 75 pruebas unitarias y de integración; si una falla, el job queda en rojo y no se despliega.
5. **Smoke test**: arranca el servidor y consulta `/health`.
6. **Subir el reporte de cobertura** como artefacto, incluso si fallan las pruebas.
7. **Resumen** con el porcentaje de cobertura en la página de la ejecución.
8. **`deploy`** (solo en `main` y solo si `test` pasó): llama al Deploy Hook de Render con el commit exacto.

## Pull requests y revisión entre pares

| PR | Contenido | Revisión |
|---|---|---|
| [#1](https://github.com/KennyR0/Modelado-Grupo-6/pull/1) | Esqueleto, errores RFC 9457, identidad simulada, CI | fusionado por Joan |
| [#2](https://github.com/KennyR0/Modelado-Grupo-6/pull/2) | IMP-05/06 postular y decidir (ciclo 1) | **Aprobado por Joan** con comentario en línea sobre IMP-05 CA1 (`postulacion.js:24`) |
| [#3](https://github.com/KennyR0/Modelado-Grupo-6/pull/3) | IMP-01/02/04/07 lado del voluntario (ciclo 2) | — |
| [#4](https://github.com/KennyR0/Modelado-Grupo-6/pull/4) | IMP-03/08/09 organizador y cambio de requisito (ciclos 3 y 4) | **Aprobado por Randi** con comentarios sobre IMP-08 CA2 (`cierre.js:27`) e IMP-09 CA2 (`alternativas.js:12`) |
| [#5](https://github.com/KennyR0/Modelado-Grupo-6/pull/5) | Vistas accesibles y versión 1.0.0 | — |

Todos se fusionaron con *merge commit* (sin squash) para conservar los commits rojo/verde/refactor.

## Documentos relacionados

- [Informe DevOps (PDF)](../entregas/tarea-devops-impulsolocal.pdf) y [guion del video DevOps](guion-video-devops.md); capturas en `evidencia/devops/`

- [Trazabilidad historia → modelo → código → prueba](trazabilidad.md)
- [Requisitos no funcionales verificables](rnf.md)
- [Cobertura: qué mide y qué no](cobertura.md)
- [C4 nivel 4 del servicio de postulaciones](c4-codigo.md) (clases, secuencia con excepción y estados)
- [Guion de la demo](guion-demo.md)
- [Bitácora de IA del código](bitacora-ia.md)
