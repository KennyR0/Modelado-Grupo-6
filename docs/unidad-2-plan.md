# Unidad 2 - Planificación ágil: ImpulsoLocal

## Visión

ImpulsoLocal conecta a estudiantes con microvoluntariados breves propuestos por organizaciones del entorno universitario. Hoy, quien quiere ayudar suele encontrar oportunidades dispersas, con horarios, requisitos y cupos poco claros; el organizador recibe postulaciones difíciles de comparar y carece de una forma sencilla de validar la participación. El producto ofrecerá un catálogo de retos con habilidades, horario, cupo y condiciones de cierre, perfiles ficticios con intereses y disponibilidad, recomendaciones explicables mediante reglas simples y postulación con confirmación humana. Al finalizar, el voluntario enviará evidencia y el organizador validará el cierre y consultará un panel de participación. El MVP cubre el recorrido desde descubrir una oportunidad hasta confirmar una actividad; no incluye pagos, identidad real, inscripción automática ni microservicios. La hipótesis es que, si cada reto expone sus requisitos y el sistema explica por qué coincide con el perfil, estudiantes encontrarán opciones compatibles con menos incertidumbre y organizadores podrán cerrar actividades con evidencia trazable. Se validará con perfiles ficticios: un cupo no puede excederse, una incompatibilidad de horario debe avisarse, la recomendación no inscribe y el cierre requiere confirmación humana.

## Problema e hipótesis

El catálogo y la postulación buscan reducir la incertidumbre sobre requisitos, horarios, cupos y cierre. Hipótesis: si los retos explican coincidencias y muestran condiciones, estudiantes podrán elegir opciones compatibles y los organizadores podrán cerrar actividades con evidencia trazable. Validación con perfiles ficticios: impedir exceso de cupo, advertir choques horarios, requerir decisión humana y evidencia de cierre.

## Story map y MVP

Ver `docs/backlog-impulsolocal.md`. El recorrido mínimo es descubrir, postular, recibir decisión humana y presentar evidencia. Fuera del MVP: pagos, identidad real, inscripción automática y microservicios; se excluyen para validar primero el flujo de valor sin introducir riesgo financiero, datos personales o decisiones automatizadas.

## Estimación y prioridad

Escala relativa: 1, 2, 3, 5, 8. Las discrepancias se anotan como rangos propuestos y un valor de trabajo sugerido; no son votos ni consenso real hasta que cada integrante confirme sus estimaciones.

| Historia | Puntos propuestos | Diferencia inicial | Valor de trabajo |
|---|---:|---|---|
| IMP-03 | 5 | 3/5 | 5; campos y estados |
| IMP-05 | 8 | 5/8 | 8; cupo, horarios y duplicados |
| IMP-04 | 5 | 3/5 | 5; explicar coincidencias |
| IMP-08 | 5 | 3/5 | 5; evidencia, permisos y cierre |
| IMP-10 | 3 | 2/3 | 3; conteos simples |

Must: IMP-01, 02, 03, 05, 06, 07 y 08. Should: IMP-04, IMP-09 tras el cambio e IMP-10 sujeto a capacidad. IMP-09 empieza como Could. Won't del MVP: pagos, identidades reales e inscripción automática.

## Roadmap de tres incrementos

1. **Descubrimiento:** IMP-01, 02 y 03; perfil ficticio, catálogo y publicación. Depende de los datos de perfil y campos del reto.
2. **Selección segura:** IMP-04, 05, 06 y 07; recomendaciones, postulación y decisión humana. Depende de retos publicados.
3. **Cierre trazable:** IMP-08 y 10; evidencia, validación y consulta. IMP-09 entra tras el cambio si cabe; en otro caso se pospone IMP-10.

## Cambio de alcance

Solicitud: permitir cancelar un reto y mostrar alternativas sin postular automáticamente. **Antes:** IMP-09 Could, fuera del MVP. **Después:** IMP-09 Should e incremento 3; se pospone IMP-10 si la capacidad no alcanza. Mantener decisión humana evita una postulación no consentida. Reestimar antes de comprometer el incremento.

## Requisitos no funcionales

- Accesibilidad básica: operar el recorrido principal con teclado, campos etiquetados y contraste revisado.
- Privacidad/permisos: usar perfiles ficticios; probar roles de voluntario/organizador y confirmar que solo el organizador publica, decide y cierra.

## Uso de IA

La IA ayudó a estructurar historias, criterios y políticas a partir de la guía del curso. Se corrigió la idea de automatizar inscripción y se excluyeron pagos e identidad real. El equipo debe verificar criterios, estimaciones y decisiones antes de adoptarlos.

## Aportes propuestos

Ver `docs/aportes.md`. El reparto es una propuesta para revisar, no registro de contribuciones realizadas.

## Fuentes

- Sílabo IS-505, Modelado Ágil de Software, 2026-2, Unidad 2 (material del curso).
- Ken Schwaber y Jeff Sutherland, [Guía Scrum, noviembre de 2020](https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-Spanish-Latin-South-American.pdf).
