# Plan de código de ImpulsoLocal: el Grupo 6 en un día

**Kenny lidera el código de la ruta crítica** del MVP de ImpulsoLocal con **Node 24 + Express 5 + Vitest (cobertura v8) + Supertest**. Los datos viven en un repositorio en memoria con usuarios ficticios y el frontend es HTML estático con `fetch`. Todo corre con un solo `npm ci`, sin compilación nativa ni entornos virtuales en Windows. El trabajo va en siete bloques, desde el viernes 27 por la noche hasta el congelamiento del código el **sábado 28 a las 21:00**, dos horas y media antes del cierre real de Moodle (23:59). El código tiene tres capas: un **dominio puro** que concentra las cuatro reglas que el docente exige probar con TDD, servicios que orquestan y rutas HTTP delgadas. La parte crítica para la vista C4 nivel 4 es el **servicio de postulaciones**. **Joan y Randi no bloquean ni son bloqueados.** Cada uno tiene tareas de código pequeñas (≤ 1 h) fuera de la ruta crítica: datos semilla, listas de casos de prueba sacadas de los criterios, plantilla de PR, sección del README, textos accesibles y revisión con teclado. Las integran con PR pequeños, hacen de observadores en sesiones de pareja reales de unos 25 minutos y revisan PR de verdad. Su carga principal son los informes, videos y la exposición de las siete tareas. Joan lleva la voz del voluntario (visión, perfil, recomendación) y Randi la del organizador (políticas, validación, cierre). Para eso Kenny les entrega, a horas comprometidas, la evidencia que necesitan: runs de CI rojo y verde, commits TDD, cobertura, trazabilidad, URL desplegada, C4 y guion de demo. Para XP, la rúbrica da 0.75 pts a parejas y rotación: el plan prevé sesiones cortas de pareja con rotación y revisiones cruzadas de PR, registradas con evidencia real.

## Un lenguaje y cero compilación: por qué Node 24 + Express 5 + Vitest

La elección del stack es una apuesta contra el tiempo, más todavía con un día de plazo. **Vitest 5 requiere Node ≥ 22.12**, así que el Node 24.21 de la máquina sirve tal cual. Trae cobertura integrada con el proveedor `v8` (`vitest run --coverage`), cuyos reportes igualan en precisión a Istanbul desde la v3.2 ([Vitest Coverage](https://vitest.dev/guide/coverage); [Vitest migration](https://vitest.dev/guide/migration)). **Express 5 pasa automáticamente al manejador de errores las promesas rechazadas de los handlers async**, de modo que basta un middleware de errores central, sin `try/catch` por ruta ([Express 5 migration](https://expressjs.com/en/guide/migrating-5.html)). **Supertest recibe el `app` sin `listen()`** y lo enlaza a un puerto efímero. Por eso conviene exportar `createApp({ repo })` y probarlo con datos frescos en cada test ([Supertest README](https://github.com/ladjs/supertest)).

Las alternativas pierden por fricción, no por calidad. Con ESM, Jest sigue siendo "experimental": exige `--experimental-vm-modules` y `jest.mock` no funciona ([Jest ESM](https://jestjs.io/docs/ecmascript-modules)). La cobertura de `node:test` sigue detrás de `--experimental-test-coverage` ([Node 24 test runner](https://nodejs.org/docs/latest-v24.x/api/test.html)). FastAPI + pytest es válido y FastAPI 0.165.0 declara soporte para 3.14 ([PyPI fastapi](https://pypi.org/project/fastapi/)). Pero en Python 3.14 exige **pydantic ≥ 2.12**, porque con versiones anteriores pip intenta compilar pydantic-core con Rust ([Pydantic 2.12](https://pydantic.dev/articles/pydantic-v2-12-release); [issue #12220](https://github.com/pydantic/pydantic/issues/12220)). A eso se suma el venv en Windows: es riesgo sin puntos. Tampoco conviene `better-sqlite3`, porque la serie 11.x no trae binarios para Node 24 ([issue #1382](https://github.com/WiseLibs/better-sqlite3/issues/1382)). **La persistencia no suma en la rúbrica.** Un repositorio en memoria con datos sintéticos es diseño simple y defendible, y si hiciera falta, `node:sqlite` viene integrado en Node 24 ([Node sqlite](https://nodejs.org/docs/latest-v24.x/api/sqlite.html)).

Instalación (npm resuelve las versiones; **las exactas de express, supertest y @vitest/coverage-v8 no se verificaron**):

```powershell
npm init -y
npm i express@5
npm i -D vitest @vitest/coverage-v8 supertest
```

```jsonc
// package.json (fragmento; vitest y @vitest/coverage-v8 en la misma versión mayor)
{
  "name": "impulsolocal",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22.12" },
  "scripts": {
    "start": "node src/server.js",
    "dev": "node --watch src/server.js",
    "test": "vitest run",
    "test:watch": "vitest",
    "coverage": "vitest run --coverage"
  }
}
```

```js
// vitest.config.js
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src'],              // en Vitest 5 'src' sin comodín equivale a src/**
      exclude: ['src/server.js'],    // solo hace listen()
      reporter: ['text', 'html', 'lcov', 'json-summary'],
      thresholds: { lines: 80, branches: 75, functions: 80, statements: 80 } // NO VERIFICADO: confirmar la clave en la Coverage Config Reference
    }
  }
});
```

## Tres capas y un dominio puro sostienen las cuatro reglas del docente

### Primero, un hallazgo del repositorio local

En esta máquina, `Modelado-Grupo-6\` **no es un repositorio git propio**. Vive dentro de `modelado\`, que sí tiene `.git`, pero sin commits y con `research_notes/` y `reports/` sin rastrear. El repo del equipo debe inicializarse o clonarse **dentro** de `Modelado-Grupo-6\` para no subir notas privadas. El código va en la raíz de ese repo, junto a `docs/`, para que la CI y Render lo encuentren sin configuración extra. El README actual registra que GitHub devolvió 403. Lo más probable es que Kenny lo resuelva empujando con su propia cuenta (`gh auth login` o el Git Credential Manager). Es una inferencia y no se probó.

### Estructura de carpetas: ruta crítica frente a aportes paralelos

```
Modelado-Grupo-6/
  docs/                          # ya existe: backlog, kanban, unidad-2/3
    bitacora-parejas.md          # Kenny abre; cada sesión la firma quien participó
    trazabilidad.md              # Kenny llena código/prueba; Randi completa la columna Evidencia
    lista-pruebas.md             # [Joan + Randi] casos de prueba sacados de los criterios (aporte paralelo)
    a11y-checklist.md            # [Joan + Randi] pase con teclado (aporte paralelo)
    rnf.md                       # Kenny
  src/
    domain/                      # RUTA CRÍTICA (Kenny). PURO: sin express, sin I/O, sin Date.now()
      errors.js                  # DomainError(code, detail, {errors})
      perfil.js                  # IMP-01 validarPerfil (rechaza datos de contacto)
      catalogo.js                # IMP-02 filtrarCatalogo
      recomendacion.js           # IMP-04 recomendar -> [{reto, razones[]}]
      horario.js                 # IMP-07 seSolapan, conflictosDeHorario
      postulacion.js             # IMP-05 postular, IMP-06 decidir   <- PARTE CRÍTICA (C4 nivel 4)
      reto.js                    # IMP-03 crearReto/publicar, IMP-09 cancelar
      cierre.js                  # IMP-08 enviarEvidencia, validarCierre
      alternativas.js            # IMP-09 alternativasPorCancelacion (reutiliza recomendar)
      panel.js                   # IMP-10 totales (Should, primero en recortarse)
    services/  postulacionesService.js  voluntarioService.js  retosService.js
    repo/
      memoryRepo.js              # Kenny: createRepo(seed) con Maps
      seed.js                    # Kenny: carga seed-data.json
      seed-data.json             # [Joan] usuarios y retos ficticios (aporte paralelo)
    http/  app.js  auth.js  errorHandler.js  rutas/{postulaciones,voluntario,retos}.js
    server.js                    # createApp(...).listen(process.env.PORT ?? 3000)
  public/
    index.html, voluntario.js    # Kenny estructura; [Joan] textos, labels y mensajes accesibles
    organizador.html, organizador.js  # Kenny estructura; [Randi] textos, labels y diálogo de confirmación
    api.js, estilos.css          # Kenny
  tests/
    unit/*.test.js               # Kenny (a partir de lista-pruebas.md)
    integration/flujo-principal.test.js, errores.test.js   # Kenny
  .github/workflows/ci.yml       # Kenny
  .github/pull_request_template.md   # [Randi] (aporte paralelo)
  README.md                      # Kenny; [Randi] sección "Usuarios demo y cómo verificar"
  .env.example  .gitignore  vitest.config.js  package.json  package-lock.json
```

Los archivos marcados con **[Joan]** o **[Randi]** son los únicos donde ellos escriben. Son archivos nuevos, o bien zonas de texto que Kenny no toca a la misma hora. Así sus PR no chocan con los de Kenny.

### Endpoints del MVP

| Método y ruta | Historia | Rol | Respuesta clave |
|---|---|---|---|
| `GET /api/demo-usuarios` | — | ninguno | perfiles ficticios para el selector "Ver como" |
| `GET/PUT /api/perfil` | IMP-01 | voluntario | 422 si trae email o teléfono |
| `GET /api/retos?habilidad=&dia=` | IMP-02 | cualquiera | solo `PUBLICADO` con cupo; `[]` si no hay resultados |
| `GET /api/recomendaciones` | IMP-04 | voluntario | `[{reto, razones[]}]`, sin crear nada |
| `GET /api/retos/:id/conflictos` | IMP-07 | voluntario | choques con sus postulaciones vigentes |
| `POST /api/retos`, `POST /api/retos/:id/publicar` | IMP-03 | organizador | 201 en borrador; 422 con `errors[]` |
| `POST /api/retos/:id/postulaciones` | IMP-05 | voluntario | 201 `PENDIENTE`; 409 si es duplicada, el cupo está lleno o el reto está cancelado |
| `POST /api/postulaciones/:id/decision` | IMP-06 | organizador dueño | 200 `CONFIRMADA`/`RECHAZADA`; 403; 409 |
| `POST /api/retos/:id/evidencias` | IMP-08 | voluntario confirmado | 201 `PENDIENTE_REVISION` |
| `POST /api/evidencias/:id/validar` | IMP-08 | organizador dueño | 200 y reto `CERRADO`; 403 para cualquier otro |
| `POST /api/retos/:id/cancelar` | IMP-09 | organizador dueño | 200 `CANCELADO` + `alternativas[]`, sin postulaciones nuevas |
| `GET /api/panel` | IMP-10 | organizador | `{pendientes, confirmadas, cerradas}` |
| `GET /health` | DevOps | ninguno | `{status, version, commit}` |

### Control de acceso simulado, probado en dos capas

El usuario se elige con el encabezado `X-User-Id`, que el middleware busca entre los perfiles ficticios. El rol se verifica en dos lugares. En el dominio (`actor.rol` y `actor.id === reto.organizadorId`) se prueba sin HTTP. En HTTP lo hace un guard `requireRole`. Supertest cambia el encabezado en cada petición con `.set()`, así que cada caso 403 ocupa una línea de prueba ([Supertest](https://github.com/ladjs/supertest)). Hay un segundo organizador sembrado (`org-2`) que sirve para probar que **un organizador no decide ni cierra el reto de otro**. El README y la interfaz deben decir que esto es **identidad simulada, no autenticación**.

```js
// src/http/auth.js
import { DomainError } from '../domain/errors.js';
export const demoAuth = (repo) => (req, res, next) => {
  const id = req.get('X-User-Id');
  req.user = id ? repo.usuarios.get(id) : undefined;
  if (!req.user) return next(new DomainError('NO_AUTENTICADO', 'Elige un usuario demo en "Ver como".'));
  next();
};
export const requireRole = (rol) => (req, res, next) =>
  req.user.rol === rol ? next() : next(new DomainError('NO_AUTORIZADO', `Esta acción requiere rol ${rol}.`));
```

### Errores en formato RFC 9457

Los errores salen como **Problem Details** (`application/problem+json`) con `type`, `title`, `status`, `detail` e `instance`, más la extensión `errors[]` con `pointer` para validación, como en el ejemplo 422 del RFC ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)). El código **422** es para datos sintácticamente válidos pero inválidos. El **409** es para conflictos con el estado actual: cupo lleno, postulación duplicada o reto cancelado ([MDN 422](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/422); [MDN 409](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409)). Ninguna fuente prescribe 409 para "cupo lleno"; es una decisión del equipo, coherente con RFC 9110, y debe declararse en `docs/rnf.md`.

```js
// src/domain/errors.js
export class DomainError extends Error {
  constructor(code, detail, { errors } = {}) {
    super(detail); this.code = code; this.detail = detail; this.errors = errors;
  }
}

// src/http/errorHandler.js
const MAPA = {
  VALIDACION:            [422, 'validation-error',      'Datos inválidos'],
  NO_AUTENTICADO:        [401, 'unauthenticated',       'Selecciona un usuario demo'],
  NO_AUTORIZADO:         [403, 'forbidden-role',        'No tienes permiso para esta acción'],
  NO_ENCONTRADO:         [404, 'not-found',             'Recurso no encontrado'],
  CUPO_LLENO:            [409, 'slots-full',            'No hay cupos disponibles'],
  POSTULACION_DUPLICADA: [409, 'duplicate-application', 'Ya postulaste a este reto'],
  ESTADO_INVALIDO:       [409, 'invalid-state',         'El reto no admite esta acción'],
};
export function errorHandler(err, req, res, next) {
  let [status, slug, title] = MAPA[err.code] ?? [500, null, 'Error interno'];
  if (!err.code && err.status === 400) [status, slug, title] = [400, 'bad-request', 'Solicitud mal formada']; // JSON roto
  if (status === 500) console.error(err);                 // la traza va al log, nunca al cliente
  res.status(status).type('application/problem+json').json({
    type: slug ? `/problems/${slug}` : 'about:blank',
    title, status,
    detail: status === 500 ? 'Ocurrió un error inesperado. Intenta de nuevo.' : err.detail,
    instance: req.originalUrl,
    ...(err.errors && { errors: err.errors }),            // p. ej. [{ pointer: '#/cupo', detail: 'Debe ser mayor que 0' }]
  });
}
```

### La parte crítica para la vista C4 nivel 4

El **servicio de postulaciones** concentra tres de las cuatro reglas obligatorias: sin inscripción automática, sin exceder el cupo y con aviso de horario incompatible. Lo forman `postulacionesService.js`, `domain/postulacion.js`, `domain/horario.js`, `DomainError` y la interfaz del repositorio. Kenny lo dibuja como diagrama de clases más una secuencia "postular → decidir" para el Portafolio U4.

```js
// src/domain/postulacion.js  (IMP-05 / IMP-06)
import { DomainError } from './errors.js';
const confirmadasDe = (retoId, ps) => ps.filter(p => p.retoId === retoId && p.estado === 'CONFIRMADA').length;

export function postular({ reto, voluntario, postulaciones }) {
  if (reto.estado !== 'PUBLICADO') throw new DomainError('ESTADO_INVALIDO', `"${reto.titulo}" no admite postulaciones.`);
  if (postulaciones.some(p => p.retoId === reto.id && p.voluntarioId === voluntario.id))
    throw new DomainError('POSTULACION_DUPLICADA', 'Ya tienes una postulación en este reto.');
  if (confirmadasDe(reto.id, postulaciones) >= reto.cupo)
    throw new DomainError('CUPO_LLENO', `"${reto.titulo}" ya tiene ${reto.cupo}/${reto.cupo} confirmados.`);
  return { retoId: reto.id, voluntarioId: voluntario.id, estado: 'PENDIENTE' }; // nunca CONFIRMADA: decide un humano
}

export function decidir({ actor, reto, postulacion, postulaciones, decision }) {
  if (actor.rol !== 'organizador' || actor.id !== reto.organizadorId)
    throw new DomainError('NO_AUTORIZADO', 'Solo el organizador de este reto decide.');
  if (postulacion.estado !== 'PENDIENTE') throw new DomainError('ESTADO_INVALIDO', 'La postulación ya fue decidida.');
  if (decision === 'ACEPTAR' && confirmadasDe(reto.id, postulaciones) >= reto.cupo)
    throw new DomainError('CUPO_LLENO', 'Aceptarla superaría el cupo.');
  return { ...postulacion, estado: decision === 'ACEPTAR' ? 'CONFIRMADA' : 'RECHAZADA' };
}
```

## La ruta crítica la lidera Kenny: siete bloques hasta el congelamiento de las 21:00

La ruta crítica la conduce Kenny, y nada en ella espera a Joan o a Randi. Si un aporte paralelo no llega a tiempo, Kenny sigue con su propio valor por defecto: datos semilla mínimos, sin plantilla de PR o con textos provisionales. El aporte entra después con un PR. Las horas son una propuesta; la bitácora y el tablero registran las **reales**. Diez historias en unas once horas efectivas es ajustado, y por eso el orden sigue la demo exigida (recomendación explicada, aceptación humana, cierre validado) y deja IMP-10 para el final.

| Bloque | Hora | Trabajo de Kenny (ruta crítica) | Sesión de pareja real | Entrega a Joan y Randi al terminar |
|---|---|---|---|---|
| **0** | vie 27, 21:30–23:00 | Resolver el 403; crear el repo dentro de `Modelado-Grupo-6\` y subir `docs/`; invitar a Joan y Randi como colaboradores; pedirles el email *noreply* de GitHub; crear la cuenta en Render; abrir un **Issue "Contrato de datos y endpoints"** con el esquema JSON de usuario y reto y la tabla de endpoints | — | URL del repo, invitación, Issue del contrato (**así ambos pueden empezar sus tareas paralelas esa misma noche o el sábado temprano**) |
| **1** | sáb 08:00–09:45 | Esqueleto: dependencias, `vitest.config.js`, carpetas, `errors.js`, `errorHandler.js`, `auth.js`, `memoryRepo.js`, `seed.js`, `app.js` con `/health`, `ci.yml`. PR #1 en verde. Conectar Render y desplegar el esqueleto. Proteger `main` con el check `test` | — | Primer run verde y URL de `/health` (≈ 10:00) |
| **2** | 10:00–12:15 | IMP-05/06 por TDD: **ciclo 1 (cupo)** con el commit rojo empujado solo, para que la CI falle de verdad (fallo controlado), luego verde y refactor. Servicio y rutas de postulaciones | **10:00–10:25, Joan de observador** en el ciclo 1 | URLs del run rojo y del verde, SHAs del ciclo 1 (≈ 11:00) |
| almuerzo | 12:15–12:45 | | | |
| **3** | 12:45–15:00 | Lado del voluntario, IMP-01/02/04/07, a partir de la lista de casos de Joan: **ciclo 2 (choque de horario, y la coincidencia no inscribe)** | opcional: 25 min con Randi de observador | SHAs del ciclo 2 (≈ 14:30) |
| **4** | 15:00–17:15 | Lado del organizador, IMP-03/08, a partir de la lista de Randi: **ciclo 3 (solo el organizador valida el cierre)**; luego el **cambio**: IMP-09, `cancelar` + `alternativas.js` (**ciclo 4**) | **15:00–15:25, Randi de observador** en el ciclo 3 | PR del cambio IMP-09 con antes y después (≈ 17:15) |
| **5** | 17:30–19:30 | Vistas mínimas `index.html` y `organizador.html` con los cinco estados; pruebas de integración (flujo principal y errores); refactor; IMP-10 solo si sobra tiempo; merge y etiqueta `v1.0.0`; despliegue final | — | URL final con datos sintéticos, HTML listo para la revisión con teclado (≈ 19:30) |
| **6** | 19:30–21:00 | Reporte de cobertura y su explicación; capturas de `/health`, logs y rollback; vista C4 nivel 4; tabla de trazabilidad (columnas de código y prueba); guion de la demo. **Congelar el código a las 21:00** | — | Paquete de evidencias completo (≈ 21:00) |
| **7** | 21:00–23:30 | Solo correcciones; apoyar las grabaciones; revisar que cada enlace del README funcione | — | Subir a Moodle **antes de las 23:30** |

## Tareas de código pequeñas que Joan y Randi hacen sin esperar a Kenny

Estas tareas son **paralelas y opcionales para la ruta crítica**: si se atrasan, Kenny no se detiene. Cada una tiene archivos propios, dura una hora o menos y entra con un PR pequeño que pasa por la CI. Cuentan como aporte real al código y aparecen en el historial con su autoría. Varias ahorran tiempo efectivo a Kenny, como la lista de casos de prueba (el primer paso del Canon TDD de Beck es escribir la lista de comportamientos ([Kent Beck, Canon TDD](https://newsletter.kentbeck.com/p/canon-tdd))) y los datos semilla.

| Id | Quién | Archivo(s) | Puede empezar | Duración | Integración |
|---|---|---|---|---|---|
| **R-1** | Randi | `.github/pull_request_template.md` (plantilla de abajo) | vie noche, en cuanto acepte la invitación | 20 min | PR `chore/plantilla-pr`; mejor si se fusiona antes de las 10:00, porque GitHub solo aplica la plantilla cuando está en la rama por defecto ([GitHub Docs](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository)) |
| **J-1** | Joan | `src/repo/seed-data.json`: `org-1`, `org-2`, `vol-1`, `vol-2` con habilidades, intereses y disponibilidad ficticios (sin email ni teléfono), y 5–6 retos (publicado con cupo, publicado lleno, borrador, uno que choque de horario con `vol-1`, uno parecido para las alternativas) | vie noche o sáb temprano, con el Issue del contrato | 40 min | PR `feature/seed-datos`; Kenny lo carga desde `seed.js`. Si no llega antes del bloque 3, Kenny usa un seed mínimo y luego lo reemplaza |
| **J-2** | Joan | `docs/lista-pruebas.md`, sección voluntario: por cada criterio de IMP-01/02/04/07, un caso positivo y uno **negativo** en formato `IMP-07 CA1: …` (p. ej. "borde 09:00–12:00 frente a 12:00–14:00 no choca") | ya, solo necesita el backlog | 45 min | PR `docs/lista-pruebas-voluntario` antes de las 12:45; Kenny convierte cada caso en una prueba roja en el bloque 3 |
| **R-2** | Randi | `docs/lista-pruebas.md`, sección organizador: casos positivos y **negativos** de IMP-03/06/08/09 (p. ej. "org-2 valida el cierre de un reto de org-1 → 403", "cancelar no crea postulaciones") | ya | 45 min | PR `docs/lista-pruebas-organizador` antes de las 15:00 |
| **R-3** | Randi | `README.md`, sección "Usuarios demo y cómo verificar": quién es cada perfil, el recorrido paso a paso y un caso de error para probar (`curl -i` de un 403) | sáb desde las 10:00, con el Issue del contrato y el URL de `/health` | 40 min | PR `docs/readme-verificacion`; esta sección no la toca nadie más |
| **J-3** | Joan | `public/index.html`: textos de `<label>`, mensajes de estado vacío, error y confirmación, `lang="es"` y `<title>`; luego `docs/a11y-checklist.md` con el pase solo con teclado (Tab, Shift+Tab, Enter, Espacio) y capturas | sáb 19:30, cuando Kenny publica las vistas | 45 min | PR `a11y/textos-voluntario`; solo cambia textos y atributos, no la lógica |
| **R-4** | Randi | `public/organizador.html`: labels del formulario de publicar, texto del diálogo de confirmación antes de cancelar, mensaje "Te sugerimos estos retos; postular es tu decisión"; checklist con teclado de la vista organizador | sáb 19:30 | 45 min | PR `a11y/textos-organizador` |
| **J-4 / R-5** | ambos | Revisar y **aprobar** PR de Kenny: Joan el de IMP-05/06 (≈ 11:30) y Randi el del cambio IMP-09 (≈ 17:15), con al menos un comentario en línea ligado a un criterio o a una prueba | cuando Kenny avisa | 15–20 min cada uno | Comentario y *Approve* en GitHub |
| **opcional** | quien tenga tiempo | Correr axe en el navegador (extensión gratuita) sobre las dos vistas y anotar las violaciones en `docs/a11y-checklist.md` | sáb 19:30 | 20 min | mismo PR de J-3 o R-4 |

La restricción de diseño es simple: **ninguno de los dos edita `src/` ni `tests/`**, salvo `seed-data.json`, y ningún PR suyo depende de otro. Por eso pueden trabajar en paralelo sin conflictos de merge.

## XP honesto: parejas cortas reales y revisiones de verdad

La rúbrica puntúa "parejas y rotación" con 0.75 pts, y XP dice que todo el código de producción se programa en pareja. El plan lo aborda con **sesiones de pareja cortas y reales con rotación**: Joan de observador en el ciclo 1, Randi en el ciclo 3 y una tercera sesión opcional en el ciclo 2. Son unos 25 minutos cada una, un pomodoro con una meta pequeña acordada al empezar, como recomiendan Böckeler y Siessegger ([On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html)). El observador no mira en silencio. Revisa, propone el siguiente caso de prueba y vigila el panorama. En la técnica **ping-pong**, el observador dicta o escribe la prueba roja y el conductor escribe el código mínimo que la pasa ([On Pair Programming](https://martinfowler.com/articles/on-pair-programming.html)). Si están en lugares distintos, VS Code Live Share o compartir pantalla con control para ambos cumplen la función. Cambiar el teclado aunque sea una vez dentro de la sesión hace que la rotación de roles sea real, no nominal.

La evidencia sigue las reglas de GitHub. El autor del commit es quien conduce. El observador va en una línea `Co-authored-by:` separada por una línea en blanco, con un email asociado a su cuenta (o su *noreply*) para que el aporte cuente ([GitHub Docs: varios autores](https://docs.github.com/en/pull-requests/committing-changes-to-your-project/creating-and-editing-commits/creating-a-commit-with-multiple-authors)). **El `Co-authored-by` va solo en los commits hechos durante la sesión en que esa persona estuvo presente.** En PowerShell, dos `-m` producen dos párrafos:

```powershell
git commit -m "test(IMP-06): rojo - aceptar falla si el cupo está lleno" -m "Co-authored-by: Joan Samir Intriago Rade <ID+usuario@users.noreply.github.com>"
```

```markdown
<!-- docs/bitacora-parejas.md : horas REALES, una fila por sesión -->
| Fecha y hora real | Tarjeta / historia | Conductor | Observador | Técnica | Meta del pomodoro | Commits (SHA) | Notas |
|---|---|---|---|---|---|---|---|
| 2026-11-28 10:02–10:29 | IMP-06 ciclo 1 | Kenny | Joan | ping-pong | regla de cupo en rojo→verde | a1b2c3d, e4f5a6b | Joan propuso el caso del borde cupo=confirmadas |
| 2026-11-28 15:04–15:31 | IMP-08 ciclo 3 | Kenny (Randi condujo 10 min) | Randi | conductor/observador | solo el organizador valida | … | … |
| resto del día | todas | Kenny (líder técnico) | — | — | — | — | ruta crítica del código |
```

Para revisar los trailers desde git (sintaxis `%(trailers)` no probada en esta investigación):

```powershell
git log --format="%h %an | %(trailers:key=Co-authored-by,valueonly,separator=%x2C )"
```

La **revisión de PR por otra persona** también debe ser real, y aquí hay una trampa. Si `main` exige una aprobación, cada PR de Kenny queda esperando a Joan o Randi y la ruta crítica se bloquea. La configuración recomendada es exigir el **check `test`** de la CI ("Require status checks to pass" y "Do not allow bypassing"), sin exigir aprobación. Esa protección es gratuita en repositorios públicos ([GitHub Docs: protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)). Aparte, se pactan **dos revisiones de verdad**: Joan revisa el PR de IMP-05/06 y Randi el del cambio IMP-09, con al menos un comentario en línea cada uno y aprobación antes del merge. Así la evidencia de code review que pide la tarea DevOps existe y nadie bloquea a nadie. En el informe se escribe exactamente eso: qué PR se revisaron y por quién.

## Ramas de pocas horas, commits con ID y una CI que de verdad bloquea

### Convención de ramas y commits

Kenny trabaja en **trunk-based con ramas de vida corta**: una por historia o por par de historias, que dure como mucho un bloque, con PR pequeño y merge en cuanto la CI esté verde. Fowler pide no dejar más de un día de trabajo sin integrar, y cita que las ramas de menos de un día y menos de tres ramas activas se asocian a mejor desempeño ([Fowler, Branching Patterns](https://martinfowler.com/articles/branching-patterns.html); [Short-lived feature branches](https://trunkbaseddevelopment.com/short-lived-feature-branches/)). El hilo conductor es un solo identificador: **ID de historia = prefijo de rama = scope del commit = prefijo del nombre de prueba = título del PR**, de modo que `git log --oneline --grep "IMP-06"` encuentra la traza completa.

| Elemento | Convención | Ejemplo |
|---|---|---|
| Rama | `feature/IMP-XX-descripcion` (Kenny), `docs/…`, `a11y/…`, `chore/…` (aportes paralelos) | `feature/IMP-06-decidir-cupo` |
| Commit rojo | `test(IMP-XX): rojo - <regla>`, con la prueba **fallando** | `test(IMP-06): rojo - aceptar falla si el cupo está lleno` |
| Commit verde | `feat(IMP-XX): verde - <regla>` | `feat(IMP-06): verde - decidir valida cupo disponible` |
| Commit refactor | `refactor(IMP-XX): <qué se simplificó>`, sin cambiar comportamiento | `refactor(IMP-06): extraer confirmadasDe()` |
| PR | título `IMP-XX <historia>`, plantilla completa | `IMP-06 Organizador acepta o rechaza` |
| Merge | **"Create a merge commit"**, nunca squash, que borraría los commits rojo y verde | — |

El prefijo rojo/verde es una convención del equipo sobre Conventional Commits, no un estándar. Fowler llama a saltarse el refactor "la forma más común de arruinar TDD" ([Fowler, TDD](https://martinfowler.com/bliki/TestDrivenDevelopment.html)). Beck advierte contra las pruebas sin aserciones escritas para subir la cobertura y contra refactorizar mientras se hace pasar una prueba ([Canon TDD](https://newsletter.kentbeck.com/p/canon-tdd)).

### Plantilla de PR (tarea R-1 de Randi)

```markdown
<!-- .github/pull_request_template.md -->
## Historia
IMP-XX — <título> (tarjeta del tablero)
## Criterio de aceptación cubierto
- [ ] CA-XX.1 Dado / Cuando / Entonces …
## Modelo afectado
<enlace al diagrama o sección>
## Pruebas (TDD)
- [ ] `IMP-XX CA…` — commit rojo <sha> → verde <sha> → refactor <sha>
- [ ] Caso negativo: …
## RNF
- [ ] Errores problem+json   - [ ] Control de acceso por rol   - [ ] Accesibilidad (labels, teclado, foco visible)
## Refactor / diseño simple
<qué se simplificó>
## Pareja
Conductor: @…  Observador: @…
## Revisión
Revisor: @…  (comentario ligado a criterio o prueba)
## Uso de IA
<herramienta, para qué, qué se aceptó o cambió>
```

### Pipeline de CI con despliegue y fallo controlado

La CI corre en `push` y en `pull_request`. Sube la cobertura como artefacto **aunque fallen las pruebas** (`if: always()`, útil para la evidencia del rojo) y escribe un resumen en `$GITHUB_STEP_SUMMARY`, donde GitHub enmascara cualquier secreto ([GitHub Docs: workflow commands](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands)). El despliegue solo corre en `main` tras pasar `test`. Las acciones `@v4` son las que todavía usa la guía de Microsoft de noviembre de 2026 ([Microsoft Learn](https://learn.microsoft.com/en-us/azure/app-service/deploy-github-actions)); **no se verificó si existen versiones mayores más nuevas**.

```yaml
# .github/workflows/ci.yml
name: CI
on:
  push:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    name: test                     # check requerido en la protección de main
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci                # exige package-lock.json en el repo
      - name: Pruebas con cobertura
        run: npm run coverage
      - name: Subir reporte de cobertura
        if: always()
        uses: actions/upload-artifact@v4
        with: { name: coverage-report, path: coverage/, retention-days: 7 }
      - name: Resumen
        if: always()
        run: |
          echo "### CI \`${GITHUB_SHA::7}\` en ${GITHUB_REF_NAME}" >> $GITHUB_STEP_SUMMARY
          if [ -f coverage/coverage-summary.json ]; then
            echo "- Cobertura de líneas: $(node -p "require('./coverage/coverage-summary.json').total.lines.pct")%" >> $GITHUB_STEP_SUMMARY
          fi
  deploy:
    name: deploy
    needs: test
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - name: Desplegar este commit en Render
        run: curl -fsS -X POST "${{ secrets.RENDER_DEPLOY_HOOK_URL }}&ref=${GITHUB_SHA}"
```

El hook de Render suele traer ya `?key=…`, por eso se agrega `&ref=`, que fija el commit exacto ([Render Deploy Hooks](https://render.com/docs/deploy-hooks)). Hay que revisar el formato del URL propio y **apagar el Auto-Deploy** de Render. El **fallo controlado rojo→verde** es el commit rojo del ciclo 1, empujado solo: la CI del PR se pone roja, se captura el log y luego se empuja el verde. La misma secuencia sirve como evidencia de TDD y de CI, y responde a la advertencia de la rúbrica de que "los commits solos no son CI".

### Despliegue gratuito, versión, logs y rollback

**Render Free** no pide tarjeta, se conecta con GitHub, ofrece log stream y rollback, y expone `RENDER_GIT_COMMIT` ([Render Free](https://render.com/docs/free); [Render env vars](https://render.com/docs/environment-variables)). Sus límites se documentan como decisiones. Se duerme tras **15 minutos sin tráfico** y tarda cerca de un minuto en despertar, así que conviene abrir el URL antes de cada grabación. El disco es efímero, lo cual encaja con el repositorio en memoria. El rollback solo alcanza a **los dos despliegues anteriores** ([Render Free](https://render.com/docs/free)). Hacer rollback desde el panel desactiva el auto-deploy ([Render Rollbacks](https://render.com/docs/rollbacks)). Si el docente exige Azure, **Azure for Students** da 100 USD por 12 meses sin tarjeta con el correo institucional ([Microsoft Learn FAQ](https://learn.microsoft.com/en-us/azure/education-hub/faq)), pero el plan F1 no tiene slots y la configuración es más larga ([Microsoft Learn](https://learn.microsoft.com/en-us/azure/app-service/deploy-github-actions)). Sin nube, `npm ci && npm start` documentado en el README es el entorno local reproducible.

```js
// en src/http/app.js
import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url)));
app.get('/health', (req, res) => res.json({
  status: 'ok', version,
  commit: process.env.RENDER_GIT_COMMIT ?? process.env.GIT_SHA ?? 'local',
}));
```

El único secreto es `RENDER_DEPLOY_HOOK_URL`, guardado en *Settings → Environments → production*; la captura muestra solo su nombre. Además se sube un `.env.example` sin valores, y `.gitignore` incluye `.env`, `node_modules/` y `coverage/`. La aplicación no maneja secretos propios, y conviene decirlo en vez de inventar uno.

## Las pruebas nacen de los criterios del backlog y la cobertura se explica

Kenny escribe todas las pruebas ejecutables, **a partir de las listas de casos de Joan y Randi** (J-2, R-2). En la trazabilidad, esas listas se citan como origen de los casos negativos.

| Archivo | Casos (los **negativos** en negrita) | Origen de los casos |
|---|---|---|
| `tests/unit/postulacion.test.js` | IMP-05: queda `PENDIENTE`; **duplicada**; **cupo lleno**; **reto cancelado o en borrador**. IMP-06: acepta, rechaza; **voluntario decide → 403**; **org-2 decide → 403**; **aceptar con cupo lleno** | Kenny (con Joan de observador en el ciclo 1) |
| `tests/unit/perfil.test.js`, `catalogo.test.js`, `recomendacion.test.js`, `horario.test.js` | IMP-01: **rechaza email o teléfono**. IMP-02: solo publicados con cupo; **excluye borrador y lleno**; **filtro sin resultados → `[]`**. IMP-04: trae `razones`; **no agrega postulaciones**. IMP-07: solapamiento advierte; **borde 12:00 no choca**; **la advertencia no inscribe** | lista de Joan (J-2) |
| `tests/unit/reto.test.js`, `cierre.test.js`, `alternativas.test.js`, `panel.test.js` | IMP-03: **cupo ≤ 0, sin horario, sin habilidades o sin criterio → 422 con `errors[]`**. IMP-08: queda `PENDIENTE_REVISION`; **voluntario u org-2 validan → 403**; **cerrar sin evidencia → 409**. IMP-09: conserva historial; **cancelar reto ajeno → 403**; **alternativas sin postulación nueva**. IMP-10: totales iguales al seed | lista de Randi (R-2) |
| `tests/integration/flujo-principal.test.js` | publicar → recomendación con razones → postular (`PENDIENTE`) → **voluntario no decide** → decisión humana → evidencia → **voluntario no cierra** → cierre validado | demo exigida por el docente |
| `tests/integration/errores.test.js` | **sin `X-User-Id` → 401**; **JSON roto → 400**; **409 y 422** con `application/problem+json` y `body.status === res.status`; **500 forzado sin traza** | RNF-ERR y RNF-ACC |

```js
// tests/unit/postulacion.test.js (ciclo 1)
import { describe, it, expect } from 'vitest';
import { postular, decidir } from '../../src/domain/postulacion.js';

const codigo = (fn) => { try { fn(); } catch (e) { return e.code; } return null; };
const reto = { id: 'r1', titulo: 'Pintar mural', organizadorId: 'org-1', cupo: 1, estado: 'PUBLICADO' };
const org1 = { id: 'org-1', rol: 'organizador' }, org2 = { id: 'org-2', rol: 'organizador' };
const vol1 = { id: 'vol-1', rol: 'voluntario' };

describe('IMP-05 Postular a un reto', () => {
  it('IMP-05 CA1: la postulación queda PENDIENTE, nunca confirmada automáticamente', () => {
    expect(postular({ reto, voluntario: vol1, postulaciones: [] }).estado).toBe('PENDIENTE');
  });
  it('IMP-05 CA2: rechaza postulación duplicada', () => {
    const ps = [{ retoId: 'r1', voluntarioId: 'vol-1', estado: 'PENDIENTE' }];
    expect(codigo(() => postular({ reto, voluntario: vol1, postulaciones: ps }))).toBe('POSTULACION_DUPLICADA');
  });
});

describe('IMP-06 Aceptar o rechazar postulaciones', () => {
  const ps = [{ id: 'p1', retoId: 'r1', voluntarioId: 'vol-2', estado: 'CONFIRMADA' },
              { id: 'p2', retoId: 'r1', voluntarioId: 'vol-1', estado: 'PENDIENTE' }];
  it('IMP-06 CA2: no acepta si el cupo ya está lleno', () => {
    expect(codigo(() => decidir({ actor: org1, reto, postulacion: ps[1], postulaciones: ps, decision: 'ACEPTAR' })))
      .toBe('CUPO_LLENO');
  });
  it('IMP-06 CA1: otro organizador no puede decidir', () => {
    expect(codigo(() => decidir({ actor: org2, reto, postulacion: ps[1], postulaciones: ps, decision: 'RECHAZAR' })))
      .toBe('NO_AUTORIZADO');
  });
});
```

```js
// tests/integration/flujo-principal.test.js
import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../../src/http/app.js';
import { createRepo } from '../../src/repo/memoryRepo.js';
import { seed } from '../../src/repo/seed.js';

let app;
beforeEach(() => { app = createApp({ repo: createRepo(seed()) }); });   // estado limpio por prueba

describe('Flujo principal: recomendación explicada, aceptación humana, cierre validado', () => {
  it('publicar → recomendar → postular → decidir → evidencia → cerrar', async () => {
    const org = { 'X-User-Id': 'org-1' }, vol = { 'X-User-Id': 'vol-1' };
    const r = await request(app).post('/api/retos').set(org).send({
      titulo: 'Pintar mural', habilidades: ['pintura'], cupo: 1, criterioCierre: 'Foto del mural terminado',
      horario: { dia: 'sab', inicio: '09:00', fin: '12:00' } }).expect(201);
    await request(app).post(`/api/retos/${r.body.id}/publicar`).set(org).expect(200);

    const recs = await request(app).get('/api/recomendaciones').set(vol).expect(200);
    expect(recs.body.find(x => x.reto.id === r.body.id).razones.length).toBeGreaterThan(0); // explicable

    const p = await request(app).post(`/api/retos/${r.body.id}/postulaciones`).set(vol).expect(201);
    expect(p.body.estado).toBe('PENDIENTE');                             // la coincidencia no inscribe
    await request(app).post(`/api/postulaciones/${p.body.id}/decision`).set(vol).send({ decision: 'ACEPTAR' }).expect(403);
    const d = await request(app).post(`/api/postulaciones/${p.body.id}/decision`).set(org).send({ decision: 'ACEPTAR' }).expect(200);
    expect(d.body.estado).toBe('CONFIRMADA');                            // decisión humana

    const ev = await request(app).post(`/api/retos/${r.body.id}/evidencias`).set(vol).send({ descripcion: 'Mural terminado' }).expect(201);
    expect(ev.body.estado).toBe('PENDIENTE_REVISION');
    await request(app).post(`/api/evidencias/${ev.body.id}/validar`).set(vol).expect(403);
    const c = await request(app).post(`/api/evidencias/${ev.body.id}/validar`).set(org).expect(200);
    expect(c.body.reto.estado).toBe('CERRADO');                          // solo el organizador cierra
  });
});
```

### Qué mide y qué no mide la cobertura

El reporte sale en consola, como HTML en `coverage/index.html` y como artefacto en cada run de la CI. Mide **líneas y sentencias** (qué se ejecutó), **ramas** (si cada `if` se recorrió por ambos lados, por ejemplo con el cupo lleno y sin llenar) y **funciones** llamadas. **No mide si las aserciones prueban algo con sentido**, y Beck advierte justamente contra inflarla con pruebas sin aserciones ([Canon TDD](https://newsletter.kentbeck.com/p/canon-tdd)). El texto para Moodle separa `src/domain`, donde la meta es cercana al 100 % porque ahí viven las reglas, del resto. Explica que `public/` y `server.js` quedan fuera a propósito y nombra las ramas sin cubrir.

### Tres RNF verificables

| RNF | Enunciado verificable | Verificación automática | Verificación manual |
|---|---|---|---|
| **RNF-ACC** control de acceso | Solo el organizador dueño publica, decide, cancela y cierra; sin usuario demo se recibe 401 | pruebas unitarias y `errores.test.js` (403 para voluntario y org-2, 401 sin encabezado) | captura de la UI como voluntario |
| **RNF-ERR** manejo de errores | 100 % de los errores usan `application/problem+json` con `status` igual al código HTTP; la UI nunca muestra trazas ni pantalla en blanco | `errores.test.js` (400, 401, 403, 404, 409, 422, 500) | error en `role="alert"` con "Reintentar" |
| **RNF-A11Y** accesibilidad básica | Catálogo, postulación y publicación operables solo con teclado y con foco visible; cada input con `<label>`; errores en `role="alert"` y confirmaciones en `role="status"`; contraste ≥ 4.5:1; `lang="es"` y `<title>` | opcional: axe en el navegador | `docs/a11y-checklist.md` de Joan (J-3) y Randi (R-4) |

Los criterios vienen de WCAG 2.2: 2.1.1 Teclado, 2.4.7 Foco visible, 3.3.1 y 3.3.2 Errores y etiquetas, 1.4.3 Contraste, 4.1.3 Mensajes de estado y 2.5.8 Tamaño de objetivo de 24×24 px ([WCAG 2.2](https://www.w3.org/TR/WCAG22/)). La región `role="status"` debe existir vacía desde la carga y luego cambiar de texto sin mover el foco ([MDN status role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role)). El pase manual no es opcional: según el propio proveedor de axe, sus pruebas automáticas detectan alrededor del 57 % de los problemas ([Deque](https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues)). El prototipo del Portafolio U4 sale de las mismas vistas, con cinco estados. **Vacío**: "No hay retos con esa habilidad", con enlace para ver todos. **Carga**: "Cargando…" en `role="status"`. **Error**: el `title` y el `detail` del problem+json. **Confirmación**: aparece al postular, decidir o cancelar. **Recuperación**: "Reintentar", sin perder lo escrito en el formulario, y la lista de alternativas tras una cancelación.

## Qué le entrega Kenny a Joan y a Randi, y cuándo

Los informes y videos dependen de artefactos del código. Kenny se compromete a estas horas, y si alguna se atrasa avisa en el chat del grupo con la nueva hora. Todo queda enlazado en una sección **"Evidencias"** del README, para que nadie tenga que pedir capturas por mensaje privado.

| Artefacto | Para qué tarea | Quién lo usa | Listo aprox. | Dónde |
|---|---|---|---|---|
| URL del repo, invitación de colaborador e Issue "Contrato de datos y endpoints" | tareas paralelas J-1…R-4 | ambos | vie 27, 23:00 | GitHub |
| Primer run verde, `ci.yml` y protección de `main` (captura de la regla) | T3 DevOps | Randi | sáb 10:00 | Actions / README |
| URL de Render y `/health` del esqueleto | T3 DevOps (adelantar la estructura del video) | Randi | sáb 10:00 | README |
| **Run rojo y run verde del ciclo 1** (URLs y capturas del log que falla) | T3 DevOps (fallo controlado), T7 Integradora (TDD) | Randi | sáb 11:00 | README → Evidencias |
| SHAs de los ciclos TDD 1–4 (`git log --grep`) | T7 Integradora | Randi | 11:00 / 14:30 / 17:15 | README → Evidencias |
| PR del cambio IMP-09 con el antes y el después del requisito | T7 Integradora (cambio de requisito) | Randi | sáb 17:15 | PR en GitHub |
| PR de IMP-05/06 para revisar | T3 DevOps (code review) | Joan revisa | sáb 11:30 | PR en GitHub |
| Filas de bitácora de pareja firmadas | T7 Integradora (parejas y rotación) | Randi | después de cada sesión | `docs/bitacora-parejas.md` |
| Vistas con los cinco estados, en vivo | T5 Portafolio U4 (prototipo), J-3/R-4 | Joan | sáb 19:30 | URL de Render |
| **URL final desplegada, etiqueta `v1.0.0`** | T3, T5, T7, T6 | ambos | sáb 19:30 | README |
| Reporte de cobertura (HTML + artefacto) y párrafo explicativo | T7 Integradora | Randi | sáb 20:00 | artefacto de CI + `docs/` |
| Tabla de trazabilidad (código y prueba; Randi completa Evidencia) | T7 Integradora, T6 | Randi | sáb 20:00 | `docs/trazabilidad.md` |
| Capturas de `/health` con SHA, logs de Render, rollback y nombre del secreto | T3 DevOps | Randi | sáb 20:30 | README → Evidencias |
| **Vista C4 nivel 4** del servicio de postulaciones | T5 Portafolio U4 | Joan | sáb 20:30 | `docs/c4-nivel4.md` (imagen + explicación) |
| **Guion de demo** (cronometrado para 3–5 y 5–7 min), usuarios demo y datos sintéticos estables | T3 video, T5 video, T7 demo, T6 | ambos | sáb 20:00 | `docs/guion-demo.md` |
| RNF con su evidencia (pruebas + checklist) | T7 Integradora | Randi | sáb 20:30 | `docs/rnf.md` |
| Estado del tablero Kanban con horas reales de las tarjetas de código | T2 Kanban, T7 | Randi | continuo; cierre 21:00 | `docs/kanban/registro_flujo.csv` |

Guion base de la demo, que cada video recorta según su duración: abrir `/health` con la versión y el SHA; como `vol-1`, ver una recomendación **con sus razones**; postular a un reto que choca de horario y ver el aviso; postular de todos modos y ver que queda **pendiente**; como `org-1`, aceptar (y mostrar el 409 si el cupo está lleno); como voluntario, enviar evidencia; como organizador, **validar el cierre**; cancelar otro reto y ver las alternativas **sin postulación automática**; cerrar con el run de la CI en verde.

## Informes y videos por tarea: Joan lleva la voz del voluntario, Randi la del organizador

El reparto sigue las afinidades que el equipo ya declaró en `docs/aportes.md`. Joan tiene visión, story map y perfil/recomendación. Randi tiene recorrido del organizador, políticas, validación y evidencias. Kenny aparece en cada tarea solo como proveedor de artefactos y, donde la tarea lo exige, como expositor de la parte técnica. **No se verificaron las fechas de entrega de T1–T6.** Si alguna vence antes que la integradora, va primero, y el equipo debe confirmarlo en Moodle hoy mismo. T1 y T2 ya tienen borradores locales (`entregas/unidad-2-plan-impulsolocal.pdf`, `entregas/unidad-3-tablero-kanban.pdf`) que siguen marcados como "pendientes de adopción y revisión", así que su trabajo es revisar, corregir los aportes reales y publicar, no empezar de cero.

| Tarea | Responsable principal | Apoyo | Qué hace | Insumos de Kenny |
|---|---|---|---|---|
| **T1 Planificación** (visión, backlog, roadmap) | **Joan** | Kenny revisa la estimación | Revisar el borrador de la Unidad 2, confirmar la visión y el story map, corregir el párrafo de aportes con lo que cada uno hizo de verdad, exportar y subir | ninguno nuevo |
| **T2 Kanban** | **Randi** | Kenny aporta las métricas | Revisar el borrador de la Unidad 3, mantener las políticas del tablero y actualizar `registro_flujo.csv` con las **tarjetas reales** del viernes y sábado (las de código incluidas) | tarjetas con horas reales |
| **T3 DevOps** (PDF + video 3–5 min) | **Randi** | Joan (revisión del PR) | Redactar ramas, CI, fallo controlado, despliegue, versión, logs, rollback, secretos y code review; grabar el video con el recorrido principal y un caso de error en el URL desplegado | runs rojo y verde, `/health`, logs, rollback, PR revisado, guion |
| **T4 Lean Startup** | **Joan** | — | Hipótesis de valor y crecimiento del voluntario (¿la recomendación explicada aumenta las postulaciones?), MVP como experimento, métrica y aprendizaje. El MVP real sirve como experimento | URL desplegada (para mostrar el MVP) |
| **T5 Portafolio U4** (+ video 5–7 min) | **Joan** | Kenny explica la C4 en el video (1–2 min) | Prototipo con los cinco estados y accesible por teclado (desde su checklist J-3), vista C4 nivel 4, reflexión; video del recorrido del voluntario | vistas con estados, C4 nivel 4, checklist |
| **T6 Exposición** | **Joan y Randi** a partes iguales | Kenny, parte técnica (≈ 2 min) | Joan: problema, visión, voluntario y recomendación. Randi: organizador, cambio de requisito, políticas Kanban y validación. Kenny: arquitectura, TDD y CI | guion de demo, trazabilidad, URL |
| **T7 Integradora** (+ demo 5–7 min) | **Randi** lidera el informe | Joan graba y edita la demo; Kenny revisa la parte técnica | Informe ordenado según la rúbrica: Kanban, XP (parejas declaradas con honestidad, TDD, CI, refactor), trazabilidad ≥5, MVP y RNF, documentación. Demo: recomendación explicada, aceptación humana y cierre validado | todo el paquete de evidencias |

La carga queda equilibrada. Randi lleva las dos tareas con más evidencia técnica (T3 y T7), lo que encaja con su afinidad por validación y evidencias. Joan lleva T1, T4 y T5, centradas en el voluntario y el prototipo, y graba la demo de T7. Los videos conviene grabarlos **entre las 20:00 y las 22:30**, cuando la app y el guion ya están estables, abriendo el URL de Render un minuto antes de cada toma para que no salga dormido.

### Tabla de trazabilidad (mínimo cinco filas)

```markdown
<!-- docs/trazabilidad.md -->
| Historia | Criterio | Modelo | Código | Prueba | Origen del caso | Evidencia |
|---|---|---|---|---|---|---|
| IMP-05 Postular | CA1 queda pendiente de decisión humana | Diagrama de estados Postulación | `domain/postulacion.js#postular` | `IMP-05 CA1 la postulación queda PENDIENTE…` | backlog | commits rojo/verde, run #… |
| IMP-06 Aceptar/rechazar | CA2 la aceptación no supera el cupo | Clases Reto–Postulación (C4 nivel 4) | `domain/postulacion.js#decidir` | `IMP-06 CA2 no acepta si el cupo ya está lleno` | sesión con Joan | run rojo #… → verde #… |
| IMP-07 Choque de horario | CA1 se advierte antes de postular | Actividad "postular" | `domain/horario.js#conflictosDeHorario` | `IMP-07 CA1 solapamiento genera advertencia` | lista de Joan | … |
| IMP-04 Recomendación | CA2 no crea postulación | Regla de coincidencia | `domain/recomendacion.js#recomendar` | `IMP-04 CA2 recomendar no agrega postulaciones` | lista de Joan | … |
| IMP-08 Cierre | CA2 solo el organizador valida | Caso de uso "Validar cierre" | `domain/cierre.js#validarCierre` | `IMP-08 CA2 voluntario no puede validar` | lista de Randi, sesión con Randi | … |
| IMP-09 Cancelar (cambio) | CA2 alternativas sin postulación | Secuencia de cancelación | `domain/alternativas.js` | `IMP-09 CA2 alternativas sin auto-inscripción` | lista de Randi | PR del cambio |
```

## Lo que no se hace en un día, y lo que no se finge

Con un día de plazo, el recorte de alcance pesa más que nunca. Quedan fuera: **autenticación real** (basta la identidad simulada declarada); **base de datos** (repositorio en memoria); **subida de archivos** (la evidencia es texto o un URL ficticio); **frameworks de frontend** (HTML más `fetch`); notificaciones; **Docker**, salvo que ya esté instalado; **Azure**, si Render funciona; y Playwright o pa11y automatizados (axe en el navegador más el checklist manual alcanzan para el RNF básico). La recomendación de IMP-04 es un conteo de coincidencias con frases explicativas. **IMP-10 es lo primero que se corta**: es Should y el MVP Must (IMP-01, 02, 03, 05, 06, 07, 08) queda intacto. IMP-09 se protege porque es el cambio de requisito que se evalúa. Si a las 17:15 Kenny va atrasado, el orden de sacrificio es IMP-10, luego el pulido visual y luego la tercera sesión de pareja, nunca los ciclos TDD ni la prueba de integración.

Lo que no se finge importa todavía más. El historial de git debe ser **real**: nada de `GIT_COMMITTER_DATE`, `--date` ni rebases que inventen semanas de trabajo. Nada de squash, que borra los ciclos rojo y verde. Nada de `Co-authored-by` para quien no estuvo en la sesión. El tablero, `registro_flujo.csv` y la bitácora muestran horas reales de este viernes y sábado, aunque eso deje un tiempo de ciclo corto. El informe de la Unidad 3 ya marcó su simulación de WIP como simulación, y esa misma honestidad debe seguir. Dos sesiones de pareja verdaderas y dos revisiones de PR con comentarios reales valen menos que el ideal de XP, pero valen; una bitácora inventada vale cero y arriesga la credibilidad de las siete entregas.

## Conclusión

Con Kenny al frente de la ruta crítica del código, cambia la naturaleza del problema. El cuello de botella deja de ser la coordinación del código y pasa a ser el **flujo de evidencia**: tres personas producen siete entregas y un mismo conjunto de artefactos de código alimenta casi todas. Por eso los compromisos de hora del cuadro de entregas son tan críticos como el código mismo. Un run rojo capturado a las 11:00 abre la redacción de T3; una C4 lista a las 20:30 cierra T5. Las tareas paralelas de Joan y Randi no son de relleno. Las listas de casos negativos y los datos semilla le ahorran a Kenny el paso más lento de TDD, que es decidir qué probar, y convierten a sus compañeros en el origen trazable de pruebas reales.

El otro aprendizaje es que la honestidad sobre XP es más defendible que la apariencia de XP. Un informe que muestra los roles reales del equipo, las sesiones de pareja rotadas y las revisiones de PR independientes, con su bitácora, se sostiene ante un docente que abre `git log`. Uno que muestra parejas perfectas sin rastro en el historial no se sostiene. La primera acción, esta misma noche, sigue siendo la misma: resolver el 403 e invitar a los colaboradores antes de dormir, porque sin eso no hay PR, ni revisión, ni `Co-authored-by` el sábado.
