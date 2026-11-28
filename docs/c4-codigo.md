# C4 nivel 4: vista de código del servicio de postulaciones

**Por qué esta parte:** el servicio de postulaciones concentra tres de las cuatro reglas que exige el docente: una coincidencia no inscribe automáticamente, no se exceden cupos y los horarios incompatibles se advierten. La cuarta regla (solo el organizador valida el cierre) reutiliza el mismo control `esOrganizadorDe()`.

**Ubicación en C4:** Contenedor *API Express* (`src/http`) → Componente *Postulaciones* (`src/http/rutas/postulaciones.js` + `src/services/postulacionesService.js`) → Código (`src/domain/postulacion.js`, `src/domain/horario.js`).

Los diagramas están en Mermaid; GitHub los dibuja al abrir este archivo.

## Clases y funciones

```mermaid
classDiagram
  direction LR
  class rutasPostulaciones {
    +POST retos/id/postulaciones()
    +GET retos/id/postulaciones()
    +POST postulaciones/id/decision()
    +GET mis-postulaciones()
  }
  class requireRole {
    <<middleware>>
  }
  class postulacionesService {
    +postular(voluntario, retoId, opciones)
    +decidir(actor, postulacionId, decision)
    +delReto(actor, retoId)
    +deVoluntario(voluntario)
  }
  class postulacion_js {
    <<módulo de dominio>>
    +postular(reto, voluntario, postulaciones) Postulacion
    +decidir(actor, reto, postulacion, postulaciones, decision) Postulacion
    +cuposDisponibles(reto, postulaciones) number
    +esOrganizadorDe(actor, reto) boolean
    -hayCupo(reto, postulaciones) boolean
  }
  class horario_js {
    <<módulo de dominio>>
    +seSolapan(a, b) boolean
    +conflictosDeHorario(reto, voluntarioId, postulaciones, retos) Reto[]
  }
  class memoryRepo {
    +retos Map
    +postulaciones Map
    +nuevoId(prefijo)
  }
  class DomainError {
    +code
    +detail
    +errors
  }
  class Reto {
    id
    organizadorId
    estado
    cupo
    horario
  }
  class Postulacion {
    id
    retoId
    voluntarioId
    estado
  }
  rutasPostulaciones --> postulacionesService : usa
  rutasPostulaciones ..> requireRole : protege
  postulacionesService --> postulacion_js : reglas
  postulacionesService --> horario_js : choques
  postulacionesService --> memoryRepo : lee/guarda
  postulacion_js ..> DomainError : lanza
  Reto "1" --> "0..*" Postulacion : recibe
```

**Multiplicidad:** un `Reto` recibe de 0 a muchas `Postulacion`, pero como máximo `cupo` de ellas pueden estar `CONFIRMADA`. Un voluntario tiene como máximo una postulación por reto.

**Decisión de diseño:** el dominio es puro (sin Express, sin E/S, sin reloj), por eso las reglas se prueban sin HTTP. El servicio agrega id y fechas y guarda en el repositorio. Las rutas solo traducen HTTP.

## Secuencia: postular → decidir, con excepción

```mermaid
sequenceDiagram
  actor V as Voluntario
  actor O as Organizador
  participant R as rutasPostulaciones
  participant S as postulacionesService
  participant D as postulacion.js
  participant H as horario.js
  participant DB as memoryRepo

  V->>R: POST /api/retos/r-1/postulaciones
  R->>S: postular(voluntario, "r-1")
  S->>DB: retos.get("r-1")
  S->>D: postular(reto, voluntario, postulaciones)
  D-->>S: { estado: PENDIENTE }
  S->>H: conflictosDeHorario(...)
  alt hay choque y no confirmó
    H-->>S: [retoQueChoca]
    S-->>R: DomainError HORARIO_INCOMPATIBLE
    R-->>V: 409 schedule-conflict (no se crea nada)
  else sin choque
    H-->>S: []
    S->>DB: postulaciones.set(p-1, PENDIENTE)
    R-->>V: 201 PENDIENTE
  end

  O->>R: POST /api/postulaciones/p-1/decision {ACEPTAR}
  R->>S: decidir(organizador, "p-1", "ACEPTAR")
  S->>D: decidir(actor, reto, postulacion, postulaciones, "ACEPTAR")
  alt actor no es el dueño del reto
    D-->>S: DomainError NO_AUTORIZADO
    R-->>O: 403 forbidden-role
  else cupo lleno (excepción)
    D-->>S: DomainError CUPO_LLENO
    R-->>O: 409 slots-full
  else hay cupo
    D-->>S: { estado: CONFIRMADA }
    S->>DB: postulaciones.set(p-1, CONFIRMADA)
    R-->>O: 200 CONFIRMADA
  end
```

## Estados

```mermaid
stateDiagram-v2
  direction LR
  state "Postulación" as P {
    [*] --> PENDIENTE : postular()
    PENDIENTE --> CONFIRMADA : decidir(ACEPTAR) [dueño y hay cupo]
    PENDIENTE --> RECHAZADA : decidir(RECHAZAR) [dueño]
  }
  state "Reto" as RT {
    [*] --> BORRADOR : crearReto()
    BORRADOR --> PUBLICADO : publicar() [dueño]
    PUBLICADO --> CERRADO : validarCierre(aprobar) [dueño]
    BORRADOR --> CANCELADO : cancelar() [dueño]
    PUBLICADO --> CANCELADO : cancelar() [dueño]
  }
```

Transiciones rechazadas, cada una con su prueba: decidir una postulación ya decidida (`ESTADO_INVALIDO`), publicar dos veces, cancelar un reto cerrado o ya cancelado, y postular a un reto que no está `PUBLICADO`.
