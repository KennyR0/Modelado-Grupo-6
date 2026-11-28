# Reporte de cobertura: qué mide y qué no

**Herramienta:** Vitest 5 con el proveedor `v8` (`npm run coverage`). En CI el reporte se sube como artefacto `coverage-report` en cada ejecución (pestaña *Actions* → ejecución → *Artifacts*), incluso cuando las pruebas fallan, y el resumen aparece en la página de la ejecución.

**Versión medida:** `v1.0.0` (commit `21c4536`), 75 pruebas: 7 archivos de pruebas unitarias del dominio y 6 de integración HTTP con Supertest.

## Resultados

| Ámbito | Líneas | Ramas | Funciones |
|---|---|---|---|
| **Total `src/`** | **98,17 %** | **90,78 %** | **95,03 %** |
| `domain/postulacion.js` (cupo, dueño, decisión) | 100 % | 100 % | 100 % |
| `domain/horario.js` (choques) | 100 % | 100 % | 100 % |
| `domain/reto.js` (crear, publicar, cancelar) | 100 % | 92 % | 100 % |
| `domain/cierre.js` (evidencia y cierre) | 93,33 % | 94,73 % | 100 % |
| `domain/recomendacion.js` | 100 % | 70 % | 100 % |
| `domain/alternativas.js` | 100 % | 75 % | 100 % |
| `http/errorHandler.js`, `http/auth.js` | 100 % | 100 % | 100 % |

`src/server.js` se excluye porque solo llama a `listen()`; lo comprueba el paso «Arranque del servidor (smoke test de /health)» del CI.

## Qué mide

- **Líneas / sentencias:** qué código se ejecutó al menos una vez durante las pruebas.
- **Ramas:** si se recorrieron ambos lados de cada `if`, `?:`, `??` u operador lógico.
- **Funciones:** qué funciones se llamaron al menos una vez.

## Qué NO mide

- **Que las aserciones sean correctas.** Una línea ejecutada no significa que se compruebe su resultado. Por eso cada regla tiene pruebas con aserciones explícitas y **casos negativos** (cupo lleno, rol equivocado, otro organizador, datos inválidos, reto cancelado).
- **Que los requisitos estén completos.** La cobertura no sabe qué falta. La matriz de [trazabilidad](trazabilidad.md) conecta cada criterio con su prueba.
- **La interfaz.** `public/*.js` se ejecuta en el navegador y no entra en este reporte. La interfaz se verificó manualmente con teclado y con la prueba `vistas.test.js` del HTML servido.
- **Concurrencia real.** El repositorio es en memoria y Node procesa cada petición sin intercalar operaciones; con una base de datos real la regla de cupo necesitaría una transacción.

## Ramas sin cubrir y por qué

- `recomendacion.js` y `alternativas.js`: los `?? []` de defensa ante retos o perfiles sin `habilidades`/`disponibilidad`. Los datos de prueba siempre traen esos campos.
- `rutas/organizador.js` y `rutas/voluntario.js`: el `?? {}` cuando la petición no trae cuerpo JSON.
- `perfil.js` (líneas 16-17): la rama en que `habilidades` no es una lista.

Son defensas ante datos malformados, no reglas de negocio. **No se escribieron pruebas solo para subir el porcentaje**: la meta es probar el comportamiento que importa, no un número.
