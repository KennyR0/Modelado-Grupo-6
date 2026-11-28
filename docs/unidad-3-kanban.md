# Unidad 3 - Tablero Kanban e indicadores de flujo

**IS-505, 2026-2, Paralelo A | Grupo 6 | ImpulsoLocal**  
Integrantes: Joan Samir Intriago Rade, Kenny Ariel Rivera Santana, Randi Jair Lopez Chavez  
Repositorio: https://github.com/KennyR0/Modelado-Grupo-6

## Tablero y políticas

Columnas: Backlog -> Por hacer -> En desarrollo -> En revisión -> Pruebas -> Hecho.

- **Backlog:** entrada: Necesidad descrita y ligada al proyecto. Salida: Se prioriza y se aclaran criterios.
- **Por hacer:** entrada: Responsable, criterios y dependencias listos. Salida: Solo se jala si En desarrollo tiene menos de 2.
- **En desarrollo:** entrada: Pull con WIP menor que 2. Salida: Criterios cubiertos; listo para revisión.
- **En revisión:** entrada: Evidencia enlazada y revisor distinto. Salida: Aprobado o devuelto con observación concreta.
- **Pruebas:** entrada: Revisión aprobada y WIP menor que 2. Salida: Pruebas/casos de aceptación pasan.
- **Hecho:** entrada: Criterios, pruebas, revisión cruzada y documentación completas. Salida: Estado terminal; cambios generan nueva tarjeta.

WIP máximo: 2 en En desarrollo y 2 en Pruebas. Al llegar al límite, no se inicia otra tarjeta. Hecho exige criterios cumplidos, pruebas aprobadas, revisión por otro integrante y documentación actualizada.

## Datos reales (GitHub) y simulación identificada

Se miden 8 tarjetas (K6-11 a K6-18, PR #1 a #8) que llegaron a Hecho entre el 27/11 22:48 y el 28/11 17:09. **Datos reales:** el inicio es el primer commit (`git log`) y el fin es el merge del PR (`merged_at` en la API de GitHub). Como fecha de solicitud se usa la del backlog común (24/11), porque las horas de entrada al tablero no se anotaron. Las capturas redibujan estados reales del tablero a partir de ese historial. **Simulación identificada:** solo el flujo «después» de la mejora. Detalle en [kanban/tablero.md](kanban/tablero.md) y [kanban/registro_flujo.csv](kanban/registro_flujo.csv).

## Métricas

- **Tiempo de entrega** (Hecho − Solicitud): unos 3–4 días.
- **Tiempo de ciclo** (Hecho − Inicio): mediana de 12 min; promedio de 2 h 09 min (30 min sin K6-14).
- **Cantidad terminada:** 8 tarjetas en 18 h 21 min.
- **Tiempo en revisión:** PR #2, 49 min; PR #4, 13 h 31 min.

## Cuello de botella, mejora y antes/después

El cuello de botella es **En revisión**: el PR [#4](https://github.com/KennyR0/Modelado-Grupo-6/pull/4) esperó 13 h 31 min la revisión de Randi y explica el 80 % del tiempo de ciclo total. **Mejora acordada:** el revisor y la franja se asignan al abrir el PR (de noche, la franja es de 08:00 a 09:00), hay un límite de 2 tarjetas en revisión y se exige 1 aprobación en la protección de `main` (los PR #3 y #5 a #8 se fusionaron sin revisión de otro integrante).

| Indicador | Antes (real) | Después (simulación identificada) |
|---|---|---|
| Espera en revisión del PR #4 | 13 h 31 min | 8 h 37 min |
| Tiempo de ciclo promedio | 2 h 09 min | 1 h 32 min |
| Período para 8 tarjetas | 18 h 21 min | 13 h 27 min |
| PR revisados o fusionados por otro integrante | 3 de 8 | 8 de 8 |

La primera medición real del «después» será el PR de esta entrega, con revisor y franja asignados.

## Aportes

Reparto propuesto en docs/aportes.md; confirmar lo que cada integrante realizó antes de Moodle.

## Fuentes

Sílabo IS-505, 2026-2, Unidad 3. The Kanban Guide (May 2025): https://kanbanguides.org/the-kanban-guide/2025.5/
