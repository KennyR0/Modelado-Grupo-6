# Backlog común de ImpulsoLocal

## Story map

| Actividad | Tareas | Historias |
|---|---|---|
| Prepararse | Crear perfil ficticio; declarar habilidades y disponibilidad | IMP-01 |
| Descubrir | Explorar catálogo; filtrar; leer motivos de recomendación | IMP-02, IMP-04 |
| Participar | Postular; revisar horario; recibir decisión humana | IMP-05, IMP-06, IMP-07 |
| Cerrar | Enviar evidencia y consultar validación | IMP-08 |
| Gestionar | Publicar, revisar postulaciones y cancelar si cambia el plan | IMP-03, IMP-06, IMP-09 |
| Revisar valor | Validar evidencia y consultar participación | IMP-08, IMP-10 |

## Historias

### IMP-01

Como voluntario quiero registrar habilidades, intereses y disponibilidad para encontrar retos compatibles.

- Estimación: 3 puntos. Prioridad: Must. Dependencia: -. Incremento: 1.
- Criterio: El perfil acepta habilidades e intereses con identidad ficticia.
- Criterio: No se publica información de contacto.

### IMP-02

Como voluntario quiero explorar y filtrar retos abiertos para hallar una actividad adecuada.

- Estimación: 5 puntos. Prioridad: Must. Dependencia: IMP-03. Incremento: 1.
- Criterio: El catálogo muestra solo retos publicados con cupo abierto.
- Criterio: Filtrar por habilidad u horario actualiza la lista y muestra estado vacío.

### IMP-03

Como organizador quiero publicar reto con habilidades, horario, cupo y criterio de cierre.

- Estimación: 5 puntos. Prioridad: Must. Dependencia: -. Incremento: 1.
- Criterio: La publicación requiere horario, cupo positivo, habilidades y criterio.
- Criterio: Un reto en borrador no aparece en el catálogo.

### IMP-04

Como voluntario quiero ver recomendaciones explicables para decidir si un reto coincide conmigo.

- Estimación: 5 puntos. Prioridad: Should. Dependencia: IMP-01, IMP-02. Incremento: 2.
- Criterio: Cada recomendación indica habilidades u horarios coincidentes.
- Criterio: La recomendación no crea postulación ni inscripción.

### IMP-05

Como voluntario quiero postular a un reto para solicitar participación.

- Estimación: 8 puntos. Prioridad: Must. Dependencia: IMP-01, IMP-02, IMP-03. Incremento: 2.
- Criterio: La postulación queda pendiente de decisión humana.
- Criterio: No permite duplicados ni solicitudes que excedan el cupo.

### IMP-06

Como organizador quiero aceptar o rechazar postulaciones para controlar la participación.

- Estimación: 3 puntos. Prioridad: Must. Dependencia: IMP-03, IMP-05. Incremento: 2.
- Criterio: Solo el organizador decide.
- Criterio: La aceptación no supera el cupo y guarda el estado.

### IMP-07

Como voluntario quiero recibir aviso de choque de horario antes de postular.

- Estimación: 3 puntos. Prioridad: Must. Dependencia: IMP-01, IMP-05. Incremento: 2.
- Criterio: El traslape se advierte antes de confirmar la solicitud.
- Criterio: La persona puede revisar el conflicto; no hay inscripción automática.

### IMP-08

Como voluntario quiero enviar evidencia y que el organizador valide el cierre.

- Estimación: 5 puntos. Prioridad: Must. Dependencia: IMP-05, IMP-06. Incremento: 3.
- Criterio: La evidencia queda pendiente hasta revisión.
- Criterio: Solo el organizador puede validar y cerrar.

### IMP-09

Como organizador quiero cancelar un reto y mostrar alternativas sin postular a nadie.

- Estimación: 5 puntos. Prioridad: Should (después del cambio). Dependencia: IMP-02, IMP-03. Incremento: 3; pospuesto tras el cambio.
- Criterio: El cancelado deja de admitir postulaciones y conserva historial.
- Criterio: Las alternativas no generan postulación ni inscripción.

### IMP-10

Como organizador quiero consultar participación para revisar postulaciones y cierres.

- Estimación: 3 puntos. Prioridad: Should. Dependencia: IMP-05, IMP-06, IMP-08. Incremento: 3; pospuesto tras el cambio.
- Criterio: Totales separan pendientes, confirmadas y cerradas.
- Criterio: Los totales coinciden con registros de prueba.

## Requisitos no funcionales

- **Accesibilidad básica:** Recorrido principal operable con teclado y campos etiquetados. Comprobación: Probar catálogo, postulación y creación sin ratón; revisar etiquetas y contraste.
- **Privacidad y permisos:** Usar perfiles ficticios; solo organizador publica, decide y cierra. Comprobación: Probar roles voluntario/organizador y revisar que no haya datos reales o secretos.
