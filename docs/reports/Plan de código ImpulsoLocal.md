# Plan de desarrollo del MVP ImpulsoLocal

**Grupo 6** · Modelado Ágil de Software (IS-505) · Período 2026-2 · Paralelo A
**Integrantes:** Joan Samir Intriago Rade, Kenny Ariel Rivera Santana, Randi Jair Lopez Chavez
**Fecha:** 27 de noviembre de 2026 · **Entrega:** 28 de noviembre de 2026, 23:59
**Repositorio:** https://github.com/KennyR0/Modelado-Grupo-6

---

## 1. Objetivo

Construir el MVP de **ImpulsoLocal** (Proyecto 6: microvoluntariado y retos de comunidad) aplicando Kanban y las prácticas técnicas de XP, con:

- un flujo principal funcional y desplegado;
- pruebas automatizadas de las reglas de negocio (TDD), casos negativos y al menos una prueba de integración;
- integración continua en cada cambio;
- trazabilidad historia → modelo → código → prueba;
- evidencias para las siete tareas del curso.

## 2. Alcance

### 2.1 Historias del MVP

| ID | Historia | Prioridad | Incremento |
|---|---|---|---|
| IMP-01 | Perfil del voluntario con habilidades, intereses y disponibilidad (identidad ficticia, sin contacto) | Must | 1 |
| IMP-02 | Catálogo de retos abiertos con filtros por habilidad y horario | Must | 1 |
| IMP-03 | El organizador publica retos con habilidades, horario, cupo y criterio de cierre | Must | 1 |
| IMP-05 | El voluntario postula; queda pendiente de decisión humana | Must | 2 |
| IMP-06 | El organizador acepta o rechaza sin exceder el cupo | Must | 2 |
| IMP-07 | Aviso de choque de horario antes de postular | Must | 2 |
| IMP-08 | Evidencia del voluntario y validación del cierre por el organizador | Must | 3 |
| IMP-04 | Recomendaciones explicables por reglas transparentes | Should | 2 |
| IMP-09 | Cancelar un reto y ofrecer alternativas sin inscripción automática (**cambio de requisito**) | Should | 3 |
| IMP-10 | Panel de participación (pendientes, confirmadas, cerradas) | Should | 3 |

### 2.2 Reglas de negocio obligatorias (TDD)

1. Una coincidencia o recomendación **no inscribe automáticamente**.
2. **No se exceden los cupos** de un reto.
3. Los **horarios incompatibles se advierten** antes de postular.
4. **Solo el organizador** del reto valida el cierre.
5. Cambio de requisito: cancelar un reto **conserva el historial** y las alternativas **no generan postulaciones**.

### 2.3 Fuera de alcance

Autenticación real (se usa identidad simulada con perfiles ficticios), base de datos persistente, subida de archivos, notificaciones, pagos y frameworks de frontend.

## 3. Decisiones técnicas

| Aspecto | Decisión | Motivo |
|---|---|---|
| Lenguaje y servidor | Node.js 24 + Express 5 | Un solo lenguaje para todo el equipo; Express 5 maneja los errores asíncronos de forma central |
| Pruebas | Vitest 5 + Supertest | Soporte nativo de módulos ES, cobertura integrada (v8) y pruebas HTTP sin levantar el servidor |
| Persistencia | Repositorio en memoria con datos semilla ficticios | Diseño simple; cada prueba arranca con datos limpios |
| Interfaz | HTML estático + JavaScript (`fetch`) | Sin compilación; fácil de hacer accesible |
| Control de acceso | Encabezado `X-User-Id` con perfiles ficticios y verificación de rol | Permite probar permisos sin autenticación real |
| Errores | Formato Problem Details (RFC 9457) | Respuestas de error uniformes y comprensibles |
| CI | GitHub Actions | Gratuito e integrado con el repositorio |
| Despliegue | Render (plan gratuito) con Deploy Hook | No requiere tarjeta; permite ver logs y hacer rollback |

Alternativas evaluadas: Python + FastAPI + pytest (válida, pero añade entornos virtuales en Windows), Jest (su soporte de módulos ES aún es experimental), Azure App Service (más pasos de configuración) y bases de datos SQLite (sin beneficio para la rúbrica).

## 4. Arquitectura

### 4.1 Capas

```
src/domain/     reglas de negocio puras (sin Express ni E/S)  → pruebas unitarias TDD
src/services/   orquestan dominio + repositorio
src/repo/       repositorio en memoria y datos semilla ficticios
src/http/       aplicación Express, control de acceso, errores y rutas
public/         interfaz HTML (vista del voluntario y del organizador)
tests/unit/     pruebas del dominio
tests/integration/  pruebas de la API con Supertest
```

La parte crítica (vista C4 nivel 4) es el **servicio de postulaciones**, que concentra las reglas de cupo, decisión humana y choque de horario.

### 4.2 API prevista

| Método y ruta | Historia | Rol |
|---|---|---|
| `GET /health` | DevOps | — |
| `GET/PUT /api/perfil` | IMP-01 | voluntario |
| `GET /api/retos?habilidad=&dia=` | IMP-02 | cualquiera |
| `POST /api/retos`, `POST /api/retos/:id/publicar` | IMP-03 | organizador |
| `GET /api/recomendaciones` | IMP-04 | voluntario |
| `POST /api/retos/:id/postulaciones` | IMP-05, IMP-07 | voluntario |
| `POST /api/postulaciones/:id/decision` | IMP-06 | organizador dueño |
| `POST /api/retos/:id/evidencias`, `POST /api/evidencias/:id/validar` | IMP-08 | voluntario confirmado / organizador dueño |
| `POST /api/retos/:id/cancelar` | IMP-09 | organizador dueño |
| `GET /api/panel` | IMP-10 | organizador |

### 4.3 Códigos de error

400 solicitud mal formada · 401 sin usuario demo · 403 rol o dueño incorrecto · 404 no existe · 409 conflicto con el estado (cupo lleno, postulación duplicada, choque de horario, estado inválido) · 422 datos inválidos · 500 error interno sin detalles al cliente.

## 5. Organización del equipo

### 5.1 Roles y responsabilidades

| Integrante | Código | Documentación y entregas |
|---|---|---|
| **Kenny Rivera** | Líder técnico: dominio, servicios, API, pruebas, CI, despliegue y vistas | Evidencias técnicas: trazabilidad, cobertura, C4 nivel 4, guion de demo |
| **Joan Intriago** | Datos semilla, casos de prueba del voluntario (IMP-01/02/04/07), textos y revisión con teclado de la vista del voluntario, revisión del PR de IMP-05/06 | T1 Planificación, T4 Lean Startup, T5 Portafolio U4, grabación de la demo |
| **Randi Lopez** | Plantilla de PR, casos de prueba del organizador (IMP-03/06/08/09), sección del README de verificación, textos y revisión con teclado de la vista del organizador, revisión del PR de IMP-09 | T2 Kanban, T3 DevOps, T7 informe integrador |

Exposición (T6): Joan y Randi presentan el problema, la visión y el flujo; Kenny explica la arquitectura, TDD y CI.

### 5.2 Responsabilidades rotativas (XP)

Facilitación del flujo, enlace con el usuario, desarrollo en pareja y calidad/integración rotan entre los integrantes. Las rotaciones y los aportes se registran en el informe.

## 6. Cronograma

| Bloque | Horario | Trabajo | Entregable |
|---|---|---|---|
| 0 | Vie 27, 21:30–23:00 | Crear el repositorio, invitar colaboradores, publicar el contrato de datos y endpoints | Repositorio accesible |
| 1 | Sáb 28, 08:00–09:45 | Esqueleto: dependencias, errores, control de acceso, repositorio, `/health`, CI | Primer CI en verde |
| 2 | 10:00–12:15 | IMP-05/06 con TDD (ciclo 1: cupo) | PR revisado por Joan |
| 3 | 12:45–15:00 | IMP-01/02/04/07 con TDD (ciclo 2: horario y recomendación sin inscripción) | PR del voluntario |
| 4 | 15:00–17:15 | IMP-03/08 (ciclo 3: solo el organizador cierra) e IMP-09 (ciclo 4: cambio de requisito) | PR revisado por Randi |
| 5 | 17:30–19:30 | Vistas accesibles, pruebas de integración, IMP-10 si hay tiempo, despliegue | MVP en línea, versión `v1.0.0` |
| 6 | 19:30–21:00 | Cobertura, trazabilidad, C4 nivel 4, guion de demo | Paquete de evidencias |
| 7 | 21:00–23:30 | Correcciones, grabaciones y subida a Moodle | Entregas enviadas |

Las tareas paralelas de Joan y Randi (≤ 1 h cada una) no bloquean la ruta crítica y se integran con PR pequeños.

## 7. Forma de trabajo

### 7.1 Kanban

- Columnas: Backlog → Por hacer → En desarrollo → En revisión → Pruebas → Hecho.
- Límites WIP: **2 en desarrollo** y **2 en pruebas**; no se inicia otra tarjeta si se alcanzó el límite.
- Definición de terminado: criterios cumplidos, pruebas aprobadas, revisión por otra persona y documentación actualizada.
- Métricas: lead time (terminada − solicitada), cycle time (terminada − iniciada) y throughput por período.

### 7.2 XP

- **TDD** rojo → verde → refactor en cada regla de negocio; el commit rojo se sube solo para que el CI lo registre.
- **Programación en pareja** en las historias críticas, alternando conductor y observador.
- **Diseño simple**, propiedad colectiva y refactorización respaldada por pruebas.
- **Integración continua**: el CI ejecuta pruebas en cada push y pull request.

### 7.3 Ramas, commits y pull requests

| Elemento | Convención | Ejemplo |
|---|---|---|
| Rama | `feature/IMP-XX-descripcion`, `docs/…`, `chore/…` | `feature/IMP-05-06-postulaciones` |
| Commit rojo | `test(IMP-XX): rojo - <regla>` | `test(IMP-08): rojo - solo el organizador valida el cierre` |
| Commit verde | `feat(IMP-XX): verde - <regla>` | `feat(IMP-08): verde - …` |
| Refactor | `refactor(IMP-XX): <qué se simplificó>` | `refactor(IMP-08): extraer conTransicion()` |
| Pull request | Título con el ID de la historia; criterio cubierto, pruebas y revisor | `IMP-05/06 Postular y decidir` |
| Merge | *Create a merge commit* (sin squash) | — |

`main` se protege exigiendo el check `test` del CI.

## 8. Plan de pruebas

| Tipo | Qué cubre | Herramienta |
|---|---|---|
| Unitarias | Las cinco reglas de negocio y sus casos negativos (cupo lleno, duplicado, rol incorrecto, otro organizador, reto cancelado, datos inválidos) | Vitest |
| Integración | Flujo principal: publicar → recomendar → postular → aceptar → evidencia → cierre; cambio IMP-09; errores 401/403/404/409/422 | Supertest |
| Accesibilidad | HTML con idioma, salto al contenido, etiquetas y regiones de estado (automático) + pase manual con teclado | Vitest + revisión manual |
| Cobertura | Reporte de líneas, ramas y funciones, con explicación de qué mide y qué no | Vitest (v8) |

Cada prueba lleva el ID de la historia y del criterio en su nombre (por ejemplo, `IMP-06 CA2: …`) para la trazabilidad.

## 9. Integración y despliegue continuos

Workflow `.github/workflows/ci.yml`, en cada push y pull request:

1. Obtener el código e instalar Node 24.
2. `npm ci` (dependencias exactas).
3. Pruebas con cobertura.
4. Arranque del servidor y consulta a `/health`.
5. Publicar el reporte de cobertura como artefacto.
6. Solo en `main` y con las pruebas en verde: solicitar el despliegue en Render mediante el secreto `RENDER_DEPLOY_HOOK_URL`.

Verificación del despliegue: `/health` muestra versión y commit; logs en Render; rollback desde *Events* en Render o con `git revert`. Ningún secreto se guarda en el repositorio.

## 10. Requisitos no funcionales

| RNF | Requisito | Verificación |
|---|---|---|
| Accesibilidad básica | Recorrido operable con teclado, campos etiquetados, foco visible, mensajes de estado anunciados | Prueba automática del HTML + pase manual con teclado |
| Control de acceso | Solo el voluntario postula y envía evidencia; solo el organizador dueño publica, decide, cierra y cancela | Pruebas 401/403 en dominio e integración |
| Manejo de errores | Todas las respuestas de error en formato RFC 9457, sin exponer detalles internos | Pruebas de 400, 401, 403, 404, 409, 422 y 500 |
| Privacidad | Solo datos ficticios; el perfil rechaza correos y teléfonos | Pruebas de validación del perfil |

## 11. Entregables del código por tarea

| Tarea | Insumos del código |
|---|---|
| T2 Kanban | Tarjetas con fechas reales (commits y merges), métricas |
| T3 DevOps | Repositorio, `ci.yml`, ejecución en rojo y en verde, despliegue, `/health`, logs, rollback, revisión de PR |
| T4 Lean Startup | MVP desplegado para el experimento con participantes |
| T5 Portafolio U4 | Vista C4 nivel 4, prototipo con estados vacío/carga/error/confirmación/recuperación, trazabilidad |
| T6 Exposición | Demo, trazabilidad y evidencia de TDD/CI |
| T7 Integradora | MVP, pruebas, cobertura, ciclos TDD, cambio de requisito, RNF, bitácora de IA |

## 12. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Poco tiempo para diez historias | Priorizar las Must; IMP-10 es lo primero que se recorta |
| Revisiones de PR que retrasan el flujo | Revisor acordado al abrir cada PR; la protección de `main` exige CI, no aprobación |
| Plan gratuito de Render se duerme | Abrir la URL un minuto antes de cada demo |
| Sugerencias de IA sin verificar | Todo cambio pasa por pruebas en verde en CI y se registra en la bitácora de IA |
| Pérdida de evidencias | Commits rojo/verde/refactor conservados con merge commit; enlaces centralizados en `docs/evidencias.md` |

## 13. Referencias

- Beck, K. *Canon TDD*. https://newsletter.kentbeck.com/p/canon-tdd
- Fowler, M. *Test Driven Development*. https://martinfowler.com/bliki/TestDrivenDevelopment.html
- Böckeler, B. y Siessegger, N. *On Pair Programming*. https://martinfowler.com/articles/on-pair-programming.html
- Fowler, M. *Patterns for Managing Source Code Branches*. https://martinfowler.com/articles/branching-patterns.html
- IETF. *RFC 9457: Problem Details for HTTP APIs*. https://www.rfc-editor.org/rfc/rfc9457.html
- W3C. *Web Content Accessibility Guidelines (WCAG) 2.2*. https://www.w3.org/TR/WCAG22/
- Vitest. *Coverage*. https://vitest.dev/guide/coverage
- GitHub. *GitHub Actions documentation*. https://docs.github.com/actions
- Render. *Deploy Hooks* y *Free instances*. https://render.com/docs/deploy-hooks · https://render.com/docs/free
- Notas de investigación del grupo: `docs/research_notes/`
