# Guion de la demo (5–7 minutos)

**URL:** https://impulsolocal-grupo6.onrender.com. Ábrela **1 minuto antes de grabar**: el plan gratuito se duerme tras 15 minutos sin uso. Cada reinicio vuelve a los datos ficticios iniciales; para empezar limpio, reinicia el servicio en Render (opción *Restart service* del servicio) o vuelve a desplegar el último commit.

La demo exigida por el docente es: **recomendación explicada, aceptación humana y cierre validado**. Este guion la cubre y añade el cambio de requisito, un caso de error y la evidencia de CI.

| Tiempo | Pantalla | Qué hacer | Qué decir |
|---|---|---|---|
| 0:00–0:30 | Inicio | Mostrar la URL y `/health` | «ImpulsoLocal conecta voluntarios con retos breves. Este es el MVP `v1.0.0`, desplegado desde GitHub Actions; `/health` muestra la versión y el commit.» |
| 0:30–1:30 | Voluntario (`/`), *Ver como*: Voluntaria Demo 1 | Leer «Recomendados para ti» | «La recomendación explica por qué: habilidad coincidente y horario dentro de la disponibilidad. **Recomendar no inscribe**: postular es decisión de la persona.» |
| 1:30–2:15 | Voluntario | Postular a *Mural en la escuela del barrio* | «La postulación queda **pendiente de decisión humana**.» |
| 2:15–3:00 | Voluntario | Postular a *Tutoría de lectura* → aparece el diálogo de choque → **Escape** | «Choca con el mural, así que se advierte **antes** de enviar. Si cancelo no se crea nada; la persona decide.» |
| 3:00–3:45 | Organizador (`/organizador.html`), *Ver como*: Organizadora Demo 1 | En *Mural*, pulsar **Aceptar** a vol-1 | «Solo el organizador dueño del reto decide, y nunca por encima del cupo.» |
| 3:45–4:30 | Voluntario | En «Mis postulaciones», escribir y enviar la evidencia | «La evidencia queda pendiente de revisión.» |
| 4:30–5:15 | Organizador | **Aprobar y cerrar reto**; mostrar el historial `BORRADOR → PUBLICADO → CERRADO` | «**Cierre validado** por el organizador. Un voluntario u otro organizador recibirían 403.» |
| 5:15–6:00 | Organizador | Cancelar *Huerto comunitario* (o un reto nuevo) con motivo | «**Cambio de requisito IMP-09**: cancelar conserva el historial y sugiere alternativas **sin inscribir a nadie**.» |
| 6:00–6:30 | Organizador | Pulsar *Guardar borrador* con el formulario vacío | «Manejo de errores: la API responde 422 y la interfaz marca los campos y lleva el foco al primero.» |
| 6:30–7:00 | GitHub → *Actions* | Mostrar una ejecución roja y la verde siguiente (ver [evidencias](evidencias.md)) | «Cada regla se hizo con TDD: prueba en rojo, código mínimo en verde y refactor. El CI corre las 75 pruebas en cada cambio.» |

## Datos demo (ficticios)

| Perfil | Rol | Para qué sirve en la demo |
|---|---|---|
| `org-1` Organizadora Demo 1 | organizador | dueña de *Mural* (publicado) y *Huerto* (borrador) |
| `org-2` Organizador Demo 2 | organizador | dueño de *Tutoría* y *Afiches*; sirve para mostrar el 403 en retos ajenos |
| `vol-1` Voluntaria Demo 1 | voluntario | diseño y redacción, sábado 09:00–13:00: recibe recomendaciones y el choque de horario |
| `vol-2` Voluntario Demo 2 | voluntario | programación, domingo: pocas coincidencias |

## Caso de error por línea de comandos (tarea DevOps)

```powershell
curl.exe -i -X POST https://impulsolocal-grupo6.onrender.com/api/retos/r-1/postulaciones -H "X-User-Id: org-1"
```

Responde `403` con `application/problem+json`: un organizador no puede postular.
