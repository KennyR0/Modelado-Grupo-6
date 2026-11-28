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

## Datos reales y simulación identificada

El repositorio no contenía historial verificable. Los cinco primeros trabajos tienen borradores en esta carpeta, pero el equipo todavía no ha confirmado responsables ni fechas; permanecen Por hacer. Las capturas locales muestran el tablero propuesto. La captura 2 es una simulación explícita del límite WIP, no un movimiento real ni evidencia de participación. El registro editable está en docs/kanban/registro_flujo.csv.

Bloqueo real: la integración de GitHub devolvió 403 al intentar escribir y la red local no resolvió github.com. Resolución provisional: se preparó una carpeta editable y PDFs locales; falta subirlos al repositorio. La revisión humana también sigue pendiente.

## Métricas

Período real disponible: preparación local del 24 de noviembre de 2026. Tiempo de entrega = fecha de Hecho - fecha de solicitud; tiempo de ciclo = fecha de Hecho - fecha de inicio; throughput = tarjetas movidas a Hecho en el período. Hay 0 cierres verificables y throughput real 0. Como faltan solicitud, inicio y cierre, no se pueden calcular tiempos de entrega ni ciclo. La simulación solo ilustra un estado WIP de 2/2 en desarrollo y 2/2 en pruebas; no se usa para métricas.

## Cuello de botella y mejora

El cuello actual es la validación del equipo y la publicación: cinco borradores esperan adopción/revisión y la publicación remota está bloqueada. Mejora aplicada al paquete local: centralizar backlog, reglas, registro y evidencias en un solo lugar. Mejora propuesta al equipo: checklist común, revisor distinto del responsable y no jalar más trabajo al alcanzar WIP. La comparación del flujo antes/después queda pendiente hasta probar el cambio con datos reales; no se afirma un aumento de throughput.

## Aportes

Reparto propuesto en docs/aportes.md; confirmar lo que cada integrante realizó antes de Moodle.

## Fuentes

Sílabo IS-505, 2026-2, Unidad 3. The Kanban Guide (May 2025): https://kanbanguides.org/the-kanban-guide/2025.5/
