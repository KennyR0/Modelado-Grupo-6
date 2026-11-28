# Guion del video DevOps (3–5 minutos) · Randi

La consigna pide en el video: pipeline, ejecución fallida y corregida, despliegue y versión, recorrido principal y caso de error, registros, recuperación, secretos sin exponer valores y revisión entre pares. Este guion cubre todo. Sube el video a YouTube (no listado) o a Drive con acceso para el docente y pega el enlace en el texto en línea.

**Antes de grabar:** abre https://impulsolocal-grupo6.onrender.com/health un minuto antes (el plan gratuito de Render se duerme). Deja abiertas estas pestañas, en este orden: repositorio en GitHub → `ci.yml` → ejecución roja → ejecución verde → Settings → Secrets → Render (Events y Logs) → `/health` → terminal → PR #4.

| Tiempo | Pantalla | Qué hacer | Qué decir |
|---|---|---|---|
| 0:00–0:20 | Repositorio | Mostrar el README y la URL del MVP | «Soy Randi, del Grupo 6. Voy a mostrar cómo ImpulsoLocal pasa de un commit a producción con CI/CD.» |
| 0:20–1:05 | `.github/workflows/ci.yml` | Recorrer los pasos con el cursor | «Con cada push y cada PR, GitHub Actions instala Node 24, ejecuta `npm ci` con las versiones exactas del lockfile, corre las pruebas con cobertura y hace un smoke test de `/health`. El job `deploy` depende de `test`: solo corre en `main` y solo si las pruebas pasan.» |
| 1:05–1:50 | Actions → ejecución [46105991453](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46105991453) | Abrir el paso de pruebas en rojo | «Este es el fallo controlado del ciclo TDD 1: subimos primero las pruebas de la regla de cupo, sin código. Fallan 11 y el despliegue se omite.» |
| 1:50–2:15 | Ejecución [46106085656](https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46106085656) | Mostrar el verde y el resumen de cobertura | «Un minuto después, con el código mínimo, pasan las 18 pruebas. El CI no deja pasar a producción un cambio roto.» |
| 2:15–2:40 | Settings → Secrets and variables → Actions | Mostrar **solo el nombre** `RENDER_DEPLOY_HOOK_URL` | «La URL del Deploy Hook es una credencial, así que está guardada como secreto. No está en el código y GitHub la oculta en los logs.» |
| 2:40–3:10 | Render → Events y Logs | Señalar un despliegue por merge y algunas líneas del log | «Cada merge en `main` genera un despliegue en Render. En Logs se ve el arranque del servidor y cada petición.» |
| 3:10–3:20 | `/health` | Mostrar `version` y `commit` | «`/health` dice qué versión y qué commit están en línea; coincide con el último merge en `main`.» |
| 3:20–3:45 | App: voluntario → organizador | Como vol-1: ver la recomendación y postular a *Mural*. Como org-1: **Aceptar** | «Recorrido principal: la recomendación explica el motivo, la postulación queda pendiente y el organizador la acepta.» |
| 3:45–3:55 | Terminal | Ejecutar el curl del 403 (abajo) | «Caso de error: un organizador intenta postular y la API responde 403 en formato Problem Details.» |
| 3:55–4:25 | Render → Events → Rollback | Mostrar el botón (o hacerlo y volver a revisar `/health`) | «Si un despliegue rompe algo, hacemos rollback desde Events al despliegue anterior y lo comprobamos en `/health`. Luego hacemos `git revert` por PR para que `main` coincida con producción.» |
| 4:25–4:55 | PR [#4](https://github.com/KennyR0/Modelado-Grupo-6/pull/4) | Mostrar mis comentarios en `cierre.js:27` y `alternativas.js:12` y el Approve | «Ningún cambio entra sin CI en verde y revisión de otra persona. En este PR revisé IMP-08 e IMP-09 contra sus criterios antes de aprobar.» |
| 4:55–5:00 | — | Cierre | «Así trabajamos DevOps en ImpulsoLocal. Gracias.» |

## Comando del caso de error

Windows (PowerShell):

```powershell
curl.exe -i -X POST https://impulsolocal-grupo6.onrender.com/api/retos/r-1/postulaciones -H "X-User-Id: org-1"
```

Respuesta esperada (obtenida el 28/11/2026 a las 17:36; ver `evidencia/devops/curl-403.txt`):

```
HTTP/2 403
content-type: application/problem+json; charset=utf-8

{"type":"/problems/forbidden-role","title":"No tienes permiso para esta acción","status":403,"detail":"Esta acción requiere rol voluntario.","instance":"/api/retos/r-1/postulaciones"}
```

## Capturas que debes sacar tú (requieren tu sesión)

Guárdalas en `entregas/fuentes/img/` con estos nombres. Después, regenera el PDF (ver `entregas/fuentes/LEEME.md`):

- `secrets.png`: GitHub → Settings → Secrets and variables → Actions, donde se vea solo el nombre `RENDER_DEPLOY_HOOK_URL`.
- `render_logs.png`: Render → `impulsolocal-grupo6` → Logs.
- `render_events.png`: Render → `impulsolocal-grupo6` → Events.
- `rollback.png` (opcional): Render → Events → Rollback.
