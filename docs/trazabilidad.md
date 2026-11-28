# Matriz de trazabilidad: historia → modelo → código → prueba

Cada fila enlaza un criterio de aceptación del [backlog](backlog-impulsolocal.md) con el elemento del modelo, el código que lo implementa, la prueba automatizada que lo comprueba y su resultado. Todas las pruebas corren en cada push y PR en GitHub Actions; el resultado "✅" corresponde a la versión `v1.0.0` (commit `21c4536`, 75 pruebas en verde); la fila 9 (IMP-10) se agregó en `v1.1.0` (80 pruebas).

La columna "Modelo / elemento" usa los nombres del código (`Reto`, `Postulacion`, `Evidencia`, `Voluntario`/`Organizador`). Al integrar con los diagramas del portafolio U4, verificar que los nombres coincidan.

| # | Historia / criterio | Modelo / elemento | Implementación | Prueba | Resultado |
|---|---|---|---|---|---|
| 1 | **IMP-05 CA1**: la postulación queda pendiente de decisión humana (una coincidencia no inscribe) | `Postulacion` (estado inicial `PENDIENTE`); secuencia *postular* | [`postular()`](../src/domain/postulacion.js) | `tests/unit/postulacion.test.js` › *IMP-05 CA1*; `tests/integration/flujo-postulaciones.test.js` | ✅ TDD ciclo 1: rojo `3eeab69` → verde `f4efe59` → refactor `95efe32` |
| 2 | **IMP-05 CA2 / IMP-06 CA2**: no se excede el cupo; la última plaza no se asigna dos veces | `Reto.cupo` 1 — 0..* `Postulacion` (`CONFIRMADA` ≤ cupo) | [`hayCupo()`, `decidir()`](../src/domain/postulacion.js) | `postulacion.test.js` › *aceptar falla si el cupo ya está lleno*; integración → 409 `slots-full` | ✅ ciclo 1 |
| 3 | **IMP-07 CA1–CA2**: el choque de horario se advierte antes de confirmar; la persona decide | `Reto.horario`; regla de solape | [`seSolapan()`, `conflictosDeHorario()`](../src/domain/horario.js); aviso en [`postulacionesService.postular()`](../src/services/postulacionesService.js) | `tests/unit/horario.test.js` (incluye borde 12:00); `flujo-voluntario.test.js` › 409 `schedule-conflict` y `confirmarAunqueChoque` | ✅ TDD ciclo 2: rojo `e9796d6` → verde `becaf23` → refactor `c034e2d` |
| 4 | **IMP-04 CA1–CA2**: la recomendación explica coincidencias y no crea postulación | Servicio de recomendación por reglas | [`recomendar()`](../src/domain/recomendacion.js) | `tests/unit/recomendacion.test.js` › *no crea postulación*; integración `GET /api/recomendaciones` | ✅ ciclo 2 |
| 5 | **IMP-08 CA2**: solo el organizador dueño valida el cierre | `Organizador` 1 — 0..* `Reto`; transición `PUBLICADO → CERRADO` | [`validarCierre()`](../src/domain/cierre.js) | `tests/unit/cierre.test.js` (voluntario y otro organizador → `NO_AUTORIZADO`); `flujo-organizador.test.js` → 403 | ✅ TDD ciclo 3: rojo `c00b268` → verde `f2f4e4a` → refactor `8b9356a` |
| 6 | **IMP-09 CA1–CA2** (cambio de requisito): cancelar conserva historial y las alternativas no inscriben | Transición `BORRADOR/PUBLICADO → CANCELADO` con motivo en `Reto.historial` | [`cancelar()`](../src/domain/reto.js), [`alternativasPorCancelacion()`](../src/domain/alternativas.js) | `tests/unit/cancelacion.test.js`; `flujo-organizador.test.js` › *cancela, informa afectados y alternativas…* | ✅ TDD ciclo 4: rojo `78ebf81` → verde `0431ffc` → refactor `0b14e08` |
| 7 | **IMP-03 CA1–CA2**: publicar exige datos válidos; el borrador no aparece en el catálogo | `Reto` (estado `BORRADOR`), validaciones | [`crearReto()`, `publicar()`](../src/domain/reto.js), [`filtrarCatalogo()`](../src/domain/catalogo.js) | `tests/unit/reto.test.js`; `flujo-organizador.test.js` (422 con `errors[].pointer`) | ✅ rojo `7c2f766` → verde `c210a75` |
| 8 | **IMP-01 CA2**: el perfil no publica datos de contacto | `Voluntario` (identidad ficticia) | [`validarPerfil()`](../src/domain/perfil.js) | `tests/unit/perfil-catalogo.test.js`; `flujo-voluntario.test.js` (422 `#/email`) | ✅ rojo `658a232` → verde `c91ec9e` |
| 9 | **IMP-10 CA1–CA2**: el panel separa pendientes, confirmadas y cerradas, y los totales coinciden con los registros | `Organizador` 1 — 0..* `Reto` — 0..* `Postulacion` | [`panelDeParticipacion()`](../src/domain/panel.js), `GET /api/panel` | `tests/unit/panel.test.js`; `flujo-organizador.test.js` › *IMP-10: los totales coinciden…* | ✅ `v1.1.0`: rojo `6187340` ([CI rojo](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46190876679)) → verde `a1830d6` |

## Cómo seguir una traza en el repositorio

El ID de la historia aparece en el nombre de la rama, en el commit, en el nombre de la prueba y en el título del PR:

```powershell
git log --oneline --grep "IMP-08"
```
```powershell
npx vitest run -t "IMP-08"
```

## Actualización ante el cambio de requisito (IMP-09)

| Vista afectada | Antes | Después |
|---|---|---|
| Estados del reto | `BORRADOR → PUBLICADO → CERRADO` | se agrega `CANCELADO` desde `BORRADOR` o `PUBLICADO`, con motivo en el historial |
| Código | sin `cancelar()` | `cancelar()` en `reto.js`, `alternativasPorCancelacion()` en `alternativas.js`, `POST /api/retos/:id/cancelar` |
| Pruebas | — | `cancelacion.test.js` y la prueba de integración de cancelación |
| Interfaz | sin acción | botón «Cancelar reto» con diálogo de confirmación; el voluntario ve alternativas en «Mis postulaciones» |

Revisión del cambio: PR [#4](https://github.com/KennyR0/Modelado-Grupo-6/pull/4), aprobado por Randi con comentarios ligados a IMP-08 CA2 e IMP-09 CA2.
