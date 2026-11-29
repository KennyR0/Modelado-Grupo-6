# Modelado - Grupo 6

**Modelado Ágil de Software - IS-505 - 2026-2 - Paralelo A**  
**Proyecto:** ImpulsoLocal  
**Integrantes:** Joan Samir Intriago Rade, Kenny Ariel Rivera Santana, Randi Jair Lopez Chavez

## Entregas

- [Unidad 2: visión, backlog y roadmap](entregas/unidad-2-plan-impulsolocal.pdf)
- [Unidad 3: tablero Kanban](entregas/unidad-3-tablero-kanban.pdf)
- [Tarea DevOps: CI/CD, despliegue y rollback](entregas/tarea-devops-impulsolocal.pdf) · [guion del video](docs/guion-video-devops.md)
- [Tablero Kanban en GitHub Projects](https://github.com/users/KennyR0/projects/4) · [registro de tarjetas y métricas](docs/kanban/tablero.md)
- [Backlog común](docs/backlog-impulsolocal.md)
- [Aportes propuestos](docs/aportes.md)

Las dos tareas usan el mismo backlog y tablero, reutilizables en la práctica integradora. Los aportes y los cierres deben confirmarse con el equipo.

## MVP en línea

- **Aplicación:** https://impulsolocal-grupo6.onrender.com (vista del voluntario) · [vista del organizador](https://impulsolocal-grupo6.onrender.com/organizador.html)
- **Versión desplegada:** https://impulsolocal-grupo6.onrender.com/health (`v1.0.0`)
- **Evidencias del código** (ciclos TDD con CI rojo/verde, PR y revisiones, despliegue, rollback): [docs/evidencias.md](docs/evidencias.md)
- [Trazabilidad](docs/trazabilidad.md) · [RNF](docs/rnf.md) · [Cobertura](docs/cobertura.md) · [C4 nivel 4](docs/c4-codigo.md) · [Guion de demo](docs/guion-demo.md) · [Bitácora de IA](docs/bitacora-ia.md)

El plan gratuito de Render se duerme tras 15 minutos sin uso: la primera visita tarda cerca de un minuto.

## MVP: cómo ejecutarlo

Requisitos: **Node.js 22.12 o superior** (probado con Node 24) y npm. No usa base de datos ni servicios pagos: los datos son ficticios y viven en memoria (se reinician al reiniciar el servidor).

```bash
npm ci          # instala las dependencias exactas de package-lock.json
npm test        # pruebas unitarias y de integración (Vitest + Supertest)
npm run coverage  # pruebas + reporte de cobertura en coverage/index.html
npm start       # servidor en http://localhost:3000  (estado: /health)
```

**Identidad simulada:** no hay inicio de sesión real. La API recibe el encabezado `X-User-Id` con un perfil ficticio (`org-1`, `org-2`, `vol-1`, `vol-2`); la interfaz lo elige con el selector "Ver como". Es control de acceso por rol para la demo, no autenticación.

**Errores:** la API responde errores como Problem Details (RFC 9457, `application/problem+json`): 400 JSON mal formado, 401 sin usuario demo, 403 rol no permitido, 404 no encontrado, 409 conflicto (cupo lleno, postulación duplicada, choque de horario, estado inválido), 422 datos inválidos.

### Estructura

```
src/domain/    reglas de negocio puras (sin Express ni E/S) -> pruebas unitarias TDD
src/services/  orquestan dominio + repositorio
src/repo/      repositorio en memoria y datos semilla ficticios
src/http/      app Express, identidad simulada, errores RFC 9457, rutas
public/        interfaz HTML estática
tests/         unit/ (dominio) e integration/ (API con Supertest)
```

### Ramas, commits y CI

- El código entra a `main` por PR, con el check `test` de GitHub Actions en verde antes del merge.
- Ramas cortas: `feature/IMP-XX-descripcion`, `docs/...`, `a11y/...`, `chore/...`.
- Commits TDD: `test(IMP-XX): rojo - ...` → `feat(IMP-XX): verde - ...` → `refactor(IMP-XX): ...`. Los PR se fusionan con *merge commit* (sin squash) para conservar el ciclo.
- `.github/workflows/ci.yml` corre en cada push y PR: `npm ci`, pruebas con cobertura, arranque del servidor contra `/health`, y sube el reporte de cobertura como artefacto. En `main` solicita el despliegue en Render mediante el secreto `RENDER_DEPLOY_HOOK_URL` (nunca se escribe su valor en el repositorio).
