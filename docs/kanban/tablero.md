# Tablero Kanban - ImpulsoLocal - Grupo 6

**Estado:** actualizado el 28 de noviembre de 2026 con fechas reales de GitHub. **Repositorio:** https://github.com/KennyR0/Modelado-Grupo-6.

**Tablero en GitHub Projects:** https://github.com/users/KennyR0/projects/4 (público). Tiene las seis columnas con sus políticas, WIP 2 en En desarrollo y 2 en Pruebas, y las tarjetas K6-11 a K6-18 como issues [#11](https://github.com/KennyR0/Modelado-Grupo-6/issues/11) a [#18](https://github.com/KennyR0/Modelado-Grupo-6/issues/18), cada una con su PR, responsable → revisor, fechas y cycle time. Este archivo conserva el registro y las métricas.

## Tarjetas del MVP (flujo medido)

| Backlog | Por hacer | En desarrollo (0/2) | En revisión | Pruebas (0/2) | Hecho |
|---|---|---|---|---|---|
| - | - | - | - | - | K6-11 a K6-18 |

Origen de las fechas: **Solicitud** = 24/11, la fecha del backlog común (la hora exacta de entrada al tablero no se anotó en su momento). **Inicio** = primer commit de la rama. **Hecho** = merge del PR en `main`. Horas de Ecuador (UTC-5). El registro está en [registro_flujo.csv](registro_flujo.csv).

| ID | Tarjeta | PR | Inicio | Hecho | Cycle time | Bloqueo / resolución |
|---|---|---|---|---|---|---|
| K6-11 | Esqueleto + CI | [#1](https://github.com/KennyR0/Modelado-Grupo-6/pull/1) | 27/11 22:48 | 27/11 23:03 | 15 min | — |
| K6-12 | IMP-05/06 postular y decidir | [#2](https://github.com/KennyR0/Modelado-Grupo-6/pull/2) | 27/11 23:06 | 28/11 00:03 | 57 min | esperaba la revisión de Joan; se resolvió con su Approve |
| K6-13 | IMP-01/02/04/07 voluntario | [#3](https://github.com/KennyR0/Modelado-Grupo-6/pull/3) | 28/11 00:05 | 28/11 00:14 | 9 min | — |
| K6-14 | IMP-03/08/09 organizador | [#4](https://github.com/KennyR0/Modelado-Grupo-6/pull/4) | 28/11 00:15 | 28/11 13:56 | 13 h 41 min | esperó unas 13 h la revisión de Randi |
| K6-15 | Vistas accesibles | [#5](https://github.com/KennyR0/Modelado-Grupo-6/pull/5) | 28/11 14:02 | 28/11 15:48 | 1 h 46 min | se perdió la sesión de GitHub; se resolvió iniciando sesión |
| K6-16 | Evidencias del código | [#6](https://github.com/KennyR0/Modelado-Grupo-6/pull/6) | 28/11 16:02 | 28/11 16:10 | 8 min | — |
| K6-17 | IMP-10 panel de participación | [#7](https://github.com/KennyR0/Modelado-Grupo-6/pull/7) | 28/11 16:18 | 28/11 16:22 | 4 min | — |
| K6-18 | Plan de desarrollo | [#8](https://github.com/KennyR0/Modelado-Grupo-6/pull/8) | 28/11 17:00 | 28/11 17:09 | 9 min | — |

**Definición de terminado:** criterios cumplidos, pruebas automatizadas con CI en verde, revisión y aprobación de otro integrante, documentación actualizada, y merge en `main` desplegado.

**WIP:** 2 en En desarrollo, 2 en Pruebas y (mejora acordada) 2 en En revisión. Al llegar al límite no se jala otra tarjeta.

Las tarjetas K6-01 a K6-10 (documentación de la Unidad 2) siguen abajo sin fechas, porque no tienen commits ni merges propios que permitan medirlas.

## Diez tarjetas

### K6-01 - Redactar visión e hipótesis

- Responsable propuesto: Joan Samir Intriago Rade
- Criterio de aceptación: Visión 150-250 palabras con usuarios, problema, valor, alcance e hipótesis.
- Evidencia: [docs/unidad-2-plan.md#vision](docs/unidad-2-plan.md#vision)

### K6-02 - Construir story map y recorrido MVP

- Responsable propuesto: Joan Samir Intriago Rade
- Criterio de aceptación: Actividades de voluntario y organizador enlazan tareas a IMP-01..10.
- Evidencia: [docs/backlog-impulsolocal.md#story-map](docs/backlog-impulsolocal.md#story-map)

### K6-03 - Redactar backlog y criterios

- Responsable propuesto: Kenny Ariel Rivera Santana
- Criterio de aceptación: Diez historias; cada una tiene dos criterios verificables, prioridad y dependencia.
- Evidencia: [docs/backlog-impulsolocal.md](docs/backlog-impulsolocal.md)

### K6-04 - Estimar y priorizar

- Responsable propuesto: Kenny Ariel Rivera Santana
- Criterio de aceptación: Cinco estimaciones, discrepancias propuestas, MoSCoW y roadmap enlazados.
- Evidencia: [docs/unidad-2-plan.md#estimacion](docs/unidad-2-plan.md#estimacion)

### K6-05 - Definir políticas, WIP y terminado

- Responsable propuesto: Randi Jair Lopez Chavez
- Criterio de aceptación: Seis columnas, políticas, DoD y WIP de 2 en desarrollo/pruebas.
- Evidencia: [docs/kanban/tablero.md](docs/kanban/tablero.md)

### K6-06 - Registrar cambio y reflexión de IA

- Responsable propuesto: Randi Jair Lopez Chavez
- Criterio de aceptación: IMP-09 antes/después; IA y verificación descritas.
- Evidencia: [docs/unidad-2-plan.md#cambio](docs/unidad-2-plan.md#cambio)

### K6-07 - Publicar tablero común y enlaces

- Responsable propuesto: Kenny Ariel Rivera Santana
- Criterio de aceptación: Tablero y documentos accesibles en el repositorio.
- Evidencia: [README.md](README.md)

### K6-08 - Registrar fechas, bloqueos y evidencia

- Responsable propuesto: Randi Jair Lopez Chavez
- Criterio de aceptación: Cinco tarjetas con solicitud, inicio, fin, bloqueo/resolución y evidencia.
- Evidencia: [docs/kanban/registro_flujo.csv](docs/kanban/registro_flujo.csv)

### K6-09 - Calcular flujo y mejora

- Responsable propuesto: Kenny Ariel Rivera Santana
- Criterio de aceptación: Período y fórmulas declarados; comparación con datos trazables.
- Evidencia: [docs/unidad-3-kanban.md#metricas](docs/unidad-3-kanban.md#metricas)

### K6-10 - Revisar aportes y PDFs

- Responsable propuesto: Joan Samir Intriago Rade
- Criterio de aceptación: Dos PDFs legibles, dentro del tamaño y con aportes confirmados.
- Evidencia: [entregas/](entregas/)


## Políticas

- **Backlog:** entrada: Necesidad descrita y ligada al proyecto. Salida: Se prioriza y se aclaran criterios.
- **Por hacer:** entrada: Responsable, criterios y dependencias listos. Salida: Solo se jala si En desarrollo tiene menos de 2.
- **En desarrollo:** entrada: Pull con WIP menor que 2. Salida: Criterios cubiertos; listo para revisión.
- **En revisión:** entrada: Evidencia enlazada y revisor distinto. Salida: Aprobado o devuelto con observación concreta.
- **Pruebas:** entrada: Revisión aprobada y WIP menor que 2. Salida: Pruebas/casos de aceptación pasan.
- **Hecho:** entrada: Criterios, pruebas, revisión cruzada y documentación completas. Salida: Estado terminal; cambios generan nueva tarjeta.

## Capturas

Tablero reconstruido a partir de los commits y merges de GitHub:

- [Captura 1 - 27/11 23:30: PR #2 en revisión](../../evidencia/kanban/captura-01.png)
- [Captura 2 - 28/11 01:00: PR #4 bloqueado en revisión](../../evidencia/kanban/captura-02.png)
- [Captura 3 - 28/11 17:10: ocho tarjetas en Hecho](../../evidencia/kanban/captura-03.png)
