# Texto en línea para Moodle · Randi Jair Lopez Chavez · Práctica DevOps

Pega este texto en el campo «Texto en línea» de la tarea. Antes de enviar, comprueba que los enlaces abren sin iniciar sesión: el repositorio es público.

**Documento común:** tarea-devops-impulsolocal.pdf (adjunto).

- Repositorio (README con requisitos y estrategia de ramas): https://github.com/KennyR0/Modelado-Grupo-6
- Workflow: https://github.com/KennyR0/Modelado-Grupo-6/blob/main/.github/workflows/ci.yml
- Ejecución fallida: https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46105991453
- Ejecución corregida: https://github.com/KennyR0/Modelado-Grupo-6/actions/runs/46106085656
- Aplicación desplegada: https://impulsolocal-grupo6.onrender.com (versión en /health; la primera visita tarda cerca de un minuto)
- Instrucciones locales: `npm ci`, `npm test` y `npm start` (README) · recorrido: scripts/recorrido-principal.sh
- Demo (3–5 min): PEGAR AQUÍ EL ENLACE DEL VIDEO

**Aporte individual:** Revisé el PR #4 y lo relacioné con su historia, su criterio y su prueba: IMP-08 CA2 en `cierre.js:27`, comprobado por `tests/unit/cierre.test.js`, e IMP-09 CA2 en `alternativas.js:12`, comprobado por `tests/unit/cancelacion.test.js`. Verifiqué el despliegue: la versión 1.1.0 y el commit en /health, el recorrido principal en local y en producción, el caso de error 403 en producción, los registros de Render y el procedimiento de rollback. Comprobé que el secreto RENDER_DEPLOY_HOOK_URL no aparece en el código ni en las capturas, redacté el informe y grabé la demo.
