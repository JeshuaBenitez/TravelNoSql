# TravelNoSQL — Especificación maestra del proyecto

**Versión:** 1.0.1  
**Fecha:** 2026-11-23  
**Estado:** Línea base propuesta para implementación  
**Modalidad:** Desarrollo individual con flujo Git basado en ramas y Pull Requests  
**Propósito:** Contrato compartido para Google AI Studio (diseño) y Codex (arquitectura, implementación e integración)

> **Regla principal:** Este documento es la fuente de verdad. Si alguno de los agentes identifica un conflicto, debe documentarlo antes de cambiar contratos, entidades o comportamiento. Los mockups deben respetar las capacidades definidas aquí; la API debe responder a los contratos acordados. No presentar prototipos simulados como consultas reales.

## 1. Contexto y objetivo

Se diseñará e implementará **TravelNoSQL**, una demostración web de turismo global que expone tres necesidades de persistencia con patrones de acceso distintos:

1. **Alojamientos heterogéneos:** documentos flexibles en **MongoDB**.
2. **Amigos y recomendaciones:** relaciones y recorridos en **Neo4j**.
3. **Carrito temporal de reservaciones:** acceso directo por clave en **Valkey**, alternativa compatible con operaciones comunes del ecosistema Redis.

El objetivo académico es justificar y demostrar el uso del modelo NoSQL apropiado en cada caso, diseñar las interfaces correspondientes y mantener evidencia de desarrollo mediante Git.

### 1.1 Requisitos de la práctica (obligatorios)

| ID | Requisito | Evidencia esperada |
|---|---|---|
| R-01 | Diseñar interfaces del catálogo de alojamientos | Vistas ejecutables/capturas |
| R-02 | Diseñar modelo orientado a documentos | JSON, explicación e implementación MongoDB |
| R-03 | Explicar dificultad relativa de modelo relacional ante atributos variables | Documento de decisiones |
| R-04 | Diseñar interfaces de amigos y recomendaciones | Vistas ejecutables/capturas |
| R-05 | Identificar nodos, aristas dirigidas y etiquetas | Modelo de grafo y datos de ejemplo |
| R-06 | Resolver pregunta «¿A qué amigos de mis amigos les gustó el restaurante que quiero visitar hoy?» | Consulta Cypher y resultado verificable |
| R-07 | Diseñar interfaz de carrito temporal | Vista ejecutable/capturas |
| R-08 | Definir clave y valor del carrito | Contrato y comandos Valkey |
| R-09 | Explicar por qué clave-valor no requiere esquemas complejos | Documento de decisiones |
| R-10 | Trabajar por escenario en ramas independientes y unir mediante PR | Historial Git y URL/capturas de PR |
| R-11 | Al menos una revisión por PR | Evidencia auténtica de revisión; ver §11 |
| R-12 | Conventional Commits pequeños y atómicos | `git log` |

### 1.2 Ampliaciones acordadas (decisiones de implementación)

Aplicación funcional con backend real, tres motores de base de datos, datos sintéticos reproducibles, contenedores Docker para todos los servicios, pruebas automatizadas, y frontend React derivado de mockups de Google AI Studio.

### 1.3 Fuera de alcance

Pagos reales, confirmaciones de reserva reales, vuelos integrados, autenticación productiva, proveedores externos, despliegue público, notificaciones, procesamiento de datos personales reales, analítica a gran escala y coordinación distribuida entre las tres bases de datos. La aplicación es una **demo educativa**; no garantiza disponibilidad de hoteles ni precios reales.

## 2. Usuarios, navegación y comportamiento global

**Persona principal:** viajero que explora hospedajes, descubre restaurantes recomendados y prepara un carrito de reservación temporal.

**Usuario de demostración:** `user-001` (identidad ficticia y fija para el MVP). No se implementará autenticación; el backend puede recibir un ID de usuario de demostración para ilustrar el acceso por clave. La interfaz debe advertir que es una demostración.

**Rutas de frontend:**

- `/` — inicio y explicación resumida de los tres escenarios.
- `/alojamientos` — catálogo, filtros y tarjetas.
- `/alojamientos/:id` — detalle de alojamiento y agregar al carrito.
- `/recomendaciones` — red social y sugerencias de restaurantes.
- `/carrito` — carrito de reservas temporal.
- `/arquitectura` — vista explicativa opcional de cada modelo NoSQL (puede ser documentación, no es requisito de pantalla).

**Componentes compartidos:** navegación principal, encabezado, pie, tarjetas, chips, filtros, estados de carga, error y vacío, modales de confirmación cuando correspondan, y avisos accesibles de operación exitosa. Diseño en español, responsivo y accesible por teclado. Evitar dependencias del backend para renderizar la estructura de navegación.

## 3. Arquitectura y límites

```text
Navegador
   |
   v
[frontend: React + Vite, contenedor Docker]
   | REST/JSON (base URL /api por proxy de desarrollo o configuración)
   v
[backend: Node.js + Express + TypeScript, contenedor Docker]
   |-- módulo accommodations --> MongoDB (documentos)
   |-- módulo recommendations --> Neo4j (grafo)
   `-- módulo carts ---------> Valkey (clave-valor)
```

**Principios:** API única; módulos aislados por caso de uso; DTOs y validación de entradas; controladores sin lógica compleja; repositorios por base de datos; no acceder a las bases desde el navegador; no asumir transacciones entre motores. El catálogo referencia alojamientos por su ID en el carrito, pero el carrito mantiene una **instantánea mínima** para visualizarse sin un join entre motores.

### 3.1 Stack base

- **Frontend:** React, Vite, TypeScript, CSS responsivo (puede usar una biblioteca de componentes si se documenta y evita complejidad excesiva).
- **Backend:** Node.js LTS compatible, Express y TypeScript.
- **Persistencia:** MongoDB, Neo4j Community y Valkey.
- **Infraestructura:** Docker, Docker Compose v2, volúmenes persistentes para MongoDB y Neo4j; Valkey temporal sin obligación de persistencia.
- **Calidad:** scripts de lint, pruebas de unidades para lógica de negocio, pruebas HTTP e integración con contenedores.

**Versionado:** usar etiquetas de imágenes explícitas y compatibles, sin `latest` en la entrega final. Registrar versiones concretas y fecha de verificación en README. No afirmar compatibilidad universal Redis–Valkey: utilizar únicamente comandos comunes y probados.

## 4. Escenario 1 — Catálogo documental (MongoDB)

### 4.1 Problema y decisión

Los alojamientos comparten algunos atributos básicos, pero pueden añadir instalaciones y políticas distintas. Una colección MongoDB permite documentos con campos opcionales y subdocumentos sin obligar a que todos tengan la misma estructura. Se mantiene validación de campos esenciales a nivel API. El argumento contra un esquema relacional no es que SQL sea incapaz, sino que el número de atributos opcionales y su evolución pueden requerir muchas columnas nulas, tablas auxiliares o JSON adicional y consultas con más joins/mantenimiento según el diseño escogido.

### 4.2 Funciones del MVP

- Listar alojamientos con imagen, nombre, ubicación, precio por noche y características principales.
- Filtrar por ciudad, capacidad, mascota permitida y precio máximo; paginar resultados.
- Ver detalles de un alojamiento con características opcionales.
- Agregar alojamiento al carrito con fechas y número de huéspedes.
- Mostrar al menos tres documentos con conjuntos de atributos distintos.

### 4.3 Colección `accommodations`

```json
{
  "_id": "acc-001",
  "name": "Casa del Bosque",
  "type": "cabana",
  "location": { "country": "México", "city": "Orizaba" },
  "pricePerNight": 1350,
  "currency": "MXN",
  "capacity": 4,
  "amenities": ["wifi", "parking"],
  "petsAllowed": true,
  "images": ["/assets/accommodations/casa-bosque.webp"],
  "extras": {
    "fireplace": true,
    "breakfastIncluded": false
  },
  "active": true
}
```

IDs de cadena controlados por la aplicación para simplificar ejemplos. Se permiten `extras` diferentes por documento, por ejemplo `pool`, `theme`, `spa` o `accessibleEntrance`. No almacenar datos ambiguos que cambien tipo entre documentos para un mismo campo básico. `pricePerNight` es un número no negativo, demostrativo.

**Índices:** `location.city`, `pricePerNight`, `capacity` y, si la consulta lo requiere, `petsAllowed`. Evitar añadir índices sin demostrar una consulta que los use.

## 5. Escenario 2 — Red social y recomendaciones (Neo4j)

### 5.1 Nodos y relaciones

**Nodos:**

- `User {id, name}`
- `Restaurant {id, name, city, cuisine}`
- `Place {id, name, city}` (opcional para lugares turísticos)
- `LocalGuide {id, name, city}` (opcional para la proximidad social a guías)

**Relaciones dirigidas:**

- `(User)-[:FOLLOWS]->(User)` — sigue a otro usuario.
- `(User)-[:LIKES]->(Restaurant)` — le gustó un restaurante.
- `(User)-[:VISITED]->(Place)` — visitó un lugar.
- `(User)-[:KNOWS]->(LocalGuide)` — conoce a un guía.

Para expresar «amigos de mis amigos» sin ambigüedad, **el MVP considera amigos únicamente si existe seguimiento mutuo**, `FOLLOWS` en ambas direcciones. No confundir seguidores unidireccionales con amistad. No incluir al usuario actual ni a sus amigos directos en el resultado de segundo grado; usar `DISTINCT` para evitar duplicados por múltiples caminos. Documentar esta regla en la UI.

### 5.2 Consulta académica prioritaria

> ¿A qué amigos de mis amigos les gustó el restaurante que quiero visitar hoy?

**Parámetros:** `$userId` y `$restaurantId`.

```cypher
MATCH (me:User {id: $userId})-[:FOLLOWS]->(friend:User)
MATCH (friend)-[:FOLLOWS]->(me)
MATCH (friend)-[:FOLLOWS]->(friendOfFriend:User)
MATCH (friendOfFriend)-[:FOLLOWS]->(friend)
MATCH (friendOfFriend)-[:LIKES]->(r:Restaurant {id: $restaurantId})
WHERE friendOfFriend <> me
  AND NOT (
    (me)-[:FOLLOWS]->(friendOfFriend)
    AND (friendOfFriend)-[:FOLLOWS]->(me)
  )
RETURN DISTINCT friendOfFriend.id AS id,
                friendOfFriend.name AS name,
                r.id AS restaurantId,
                r.name AS restaurantName
ORDER BY name
```

**Datos semilla obligatorios:** una red donde `user-001` tiene al menos un amigo recíproco; este amigo tiene una amistad recíproca con una segunda persona que marcó `LIKES` en `rest-001`. Deben existir casos de personas sin coincidencias y caminos duplicados para demostrar deduplicación.

### 5.3 Funciones de interfaz

- Selección de restaurante de demostración (con `rest-001` disponible).
- Visualización accesible de la red o una lista de conexiones con profundidad indicada.
- Presentación de amigos de amigos a quienes les gustó el restaurante seleccionado.
- Estado sin resultados y explicación de la regla de amistad recíproca.

El grafo visual interactivo es una mejora opcional; la respuesta correcta de Cypher y su representación verificable son obligatorias.

## 6. Escenario 3 — Carrito temporal (Valkey)

### 6.1 Decisión

Valkey se utiliza como motor de almacenamiento **clave-valor** en memoria, compatible con las operaciones Redis comunes que emplea este proyecto. La aplicación no requiere relaciones complejas para recuperar el carrito: lo obtiene por clave. No se requiere módulo RedisJSON: el objeto se almacena como cadena JSON serializada.

### 6.2 Estructura

- **Clave:** `cart:user:{userId}`; ejemplo `cart:user:user-001`.
- **Valor:** cadena JSON con los productos temporales de ese usuario.
- **Expiración:** 3,600 segundos (una hora), renovada al modificar correctamente el carrito. Leer el carrito **no** renueva el TTL.
- **Falta de clave:** se interpreta como carrito vacío y no como error.

```json
{
  "userId": "user-001",
  "items": [
    {
      "itemId": "item-001",
      "accommodationId": "acc-001",
      "name": "Casa del Bosque",
      "checkIn": "2026-12-10",
      "checkOut": "2026-12-13",
      "guests": 2,
      "nights": 3,
      "pricePerNight": 1350,
      "currency": "MXN",
      "subtotal": 4050
    }
  ],
  "total": 4050,
  "currency": "MXN",
  "updatedAt": "2026-11-23T16:00:00.000Z"
}
```

**Reglas:** rango de fechas válido (`checkOut` posterior a `checkIn`); huéspedes entre 1 y `capacity`; un mismo alojamiento con fechas idénticas no debe duplicarse accidentalmente; el total lo calcula el backend, nunca se acepta como valor autoritativo del cliente. Para simplificar, todos los datos semilla emplean MXN y no se realizan conversiones de moneda. La demo no comprueba disponibilidad real. Para el flujo de modificación concurrente se documentará que el MVP está orientado a un solo usuario de demostración y no ofrece garantías transaccionales de carrito multi-dispositivo.

**Comandos ilustrativos:**

```text
SET cart:user:user-001 '<JSON_SERIALIZADO>' EX 3600
GET cart:user:user-001
TTL cart:user:user-001
DEL cart:user:user-001
```

El TTL no representa una reserva real ni retención de inventario; simplemente elimina el estado temporal.

## 7. Contrato REST inicial (v1)

Base: `/api`. Respuestas JSON, nombres de propiedades en `camelCase`, fechas `YYYY-MM-DD`, marcas de tiempo ISO 8601 UTC, IDs string. Códigos HTTP convencionales (`200`, `201`, `204`, `400`, `404`, `422`, `500`), con error uniforme:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Fechas inválidas", "details": [] } }
```

| Método | Endpoint | Solicitud | Respuesta principal |
|---|---|---|---|
| `GET` | `/api/health` | — | estado del servicio y dependencias (sin secretos) |
| `GET` | `/api/accommodations` | `city?`, `maxPrice?`, `minCapacity?`, `petsAllowed?`, `page?`, `limit?` | `{items, page, limit, total}` |
| `GET` | `/api/accommodations/:id` | — | documento público de alojamiento |
| `GET` | `/api/restaurants` | — | `{items}` para selección de restaurante |
| `GET` | `/api/users/:userId/network` | — | `{user, directFriends, secondDegreeFriends}` |
| `GET` | `/api/recommendations/restaurants` | `userId`, `restaurantId` | `{restaurant, likedBySecondDegreeFriends}` |
| `GET` | `/api/cart/:userId` | — | `{cart, ttlSeconds}`; carrito vacío si expiró |
| `POST` | `/api/cart/:userId/items` | `{accommodationId, checkIn, checkOut, guests}` | `{cart, ttlSeconds}` |
| `DELETE` | `/api/cart/:userId/items/:itemId` | — | `{cart, ttlSeconds}` |
| `DELETE` | `/api/cart/:userId` | — | `204 No Content` |

**`itemId`:** ID estable del elemento generado por backend al agregarlo, devuelto en cada objeto `cart.items[]`. La interfaz debe utilizar ese identificador al eliminar y nunca el índice del arreglo.

**Identificadores de alojamientos:** MongoDB almacena `_id` (por ejemplo `"acc-001"`), pero **la API pública expone exclusivamente `id`**. El repositorio/mapper del backend traduce `_id` a `id` antes de serializar la respuesta; el frontend nunca depende de `_id`.

**DTOs concretos para el grafo (TypeScript):**

```typescript
interface UserSummary { id: string; name: string }
interface Restaurant { id: string; name: string; city: string; cuisine: string }
interface SecondDegreeFriend extends UserSummary { connectedVia: UserSummary[] }
interface NetworkResponse {
  user: UserSummary;
  directFriends: UserSummary[];
  secondDegreeFriends: SecondDegreeFriend[];
}
interface RestaurantRecommendationResponse {
  restaurant: Restaurant;
  likedBySecondDegreeFriends: SecondDegreeFriend[];
}
```

`GET /api/restaurants` devuelve `{ items: Restaurant[] }`. `connectedVia` es obligatorio e incluye los amigos directos recíprocos que conectan al usuario con esa persona; la persona se devuelve una sola vez, aunque existan varios caminos. El backend debe deduplicar por `id` y reunir los intermediarios, tanto en `secondDegreeFriends` como en `likedBySecondDegreeFriends`. La consulta Cypher del §5.2 sigue siendo la **consulta académica mínima** y puede complementarse con otra consulta para reunir `connectedVia`. La regla de exclusión del propio usuario y de amigos directos permanece intacta.

**Política de seguridad demo:** no exponer los servicios de BD públicamente; no introducir contraseñas en código; habilitar CORS solo para el origen local configurado; sanitizar errores. Los IDs del demo no son autenticación: cualquier usuario que acceda al entorno local podría solicitar datos sintéticos usando esos IDs. No usar datos reales.

## 8. Diseño UX: contrato para Google AI Studio

**Objetivo:** producir componentes React/TypeScript listos para integrar con API, sin acoplar directamente vistas con bases de datos.

**Dirección visual propuesta:** sitio turístico moderno, claro, confiable y accesible; fotografía de destinos y alojamientos; jerarquía visual evidente, navegación coherente y diseño responsivo. Evitar un diseño excesivamente decorativo que dificulte demostrar los modelos NoSQL.

### 8.1 Pantallas obligatorias

1. **Inicio:** explicación concisa de los tres escenarios y acceso a cada uno.
2. **Alojamientos:** búsqueda, filtros, tarjetas, estados de carga/vacío/error.
3. **Detalle del alojamiento:** campos comunes, extras variables, formulario de fechas y huéspedes, acción de agregar.
4. **Recomendaciones:** selección de restaurante, lista o visualización de conexiones, resultados de amigos de amigos.
5. **Carrito:** productos, noches, subtotal/total, eliminación, limpieza y aviso de expiración.

### 8.2 Entregables de AI Studio

- Código fuente y archivos de estilos de componentes/páginas, preferiblemente exportables como proyecto React.
- Capturas para escritorio y móvil.
- Descripción breve del sistema visual: colores, tipografía, espacios y componentes compartidos.
- Mapa de navegación y estados de interfaz.
- Datos mock alineados con ejemplos de este documento, marcados claramente como simulados.
- Lista de dependencias extra requeridas para integrar.

**Implementación de navegación y medios:** usar `react-router-dom` como dependencia declarada para las rutas del §2; entregar imágenes y recursos locales dentro de `frontend/public/assets/` (o equivalentes exportables) con respaldo local accesible si falta una imagen. No depender de URLs externas para que las pantallas esenciales funcionen. El frontend puede usar Tailwind CSS si AI Studio lo exporta, pero debe declararlo expresamente y Codex debe reproducir la configuración al integrar.

**Restricciones:** no inventar pagos, autenticación real o nuevas APIs; no codificar valores de precios como definitivos; no incorporar secretos ni claves API; no depender de servicios externos para cargar pantallas esenciales; usar textos de interfaz en español; respetar los DTOs definidos. En caso de incompatibilidad, señalarla por escrito.

## 9. Infraestructura Docker

### 9.1 Servicios

| Servicio Compose | Implementación | Puerto host de desarrollo sugerido | Persistencia |
|---|---|---|---|
| `frontend` | React + Vite | `5173` | código montado o build |
| `backend` | Node + Express | `3000` | stateless |
| `mongodb` | MongoDB | **no expuesto por defecto** (interno `27017`) | volumen `mongo_data` |
| `neo4j` | Neo4j Community | opcional `7474` / `7687` solo para inspección local | volúmenes `neo4j_data`, `neo4j_logs` |
| `valkey` | Valkey | **no expuesto por defecto** (interno `6379`) | sin persistencia obligatoria |

**Conectividad interna:** `mongodb:27017`, `neo4j:7687`, `valkey:6379`. Configuración por variables de entorno en `.env`, con `.env.example` en Git y `.env` ignorado. Utilizar imágenes oficiales con etiquetas verificadas, nunca `latest` como especificación de entrega.

### 9.2 Requisitos operativos

- `docker compose up --build -d` levanta los cinco servicios.
- `docker compose ps` permite verificar estado; las dependencias deben contar con healthchecks cuando sea posible.
- Seed reproducible, idempotente y ejecutable mediante comando documentado (script de backend, no editar datos manualmente en la consola).
- `docker compose down` detiene el entorno; `docker compose down -v` borra volúmenes y debe advertirse como destructivo.
- README documenta variables, puertos, arranque, carga de semillas, pruebas, solución de problemas y apagado.
- Limitación de recursos razonable y registro del consumo observado en una máquina con 16 GB de RAM; no prometer consumo exacto sin medirlo.
- No abrir MongoDB, Valkey ni Bolt de Neo4j a redes externas; si se publican para depurar, vincular exclusivamente a `127.0.0.1`.
- Los comandos de `docker compose` y de seed deben estar probados, no solo descritos.

## 10. Calidad, validación y criterios de aceptación

| ID | Prueba verificable | Criterio de aceptación |
|---|---|---|
| T-01 | Arranque con Docker Compose | Cinco contenedores operativos, conexiones exitosas |
| T-02 | Datos semilla MongoDB | Tres alojamientos heterogéneos recuperables |
| T-03 | Filtros MongoDB | Filtrado y paginación con respuestas correctas |
| T-04 | Consulta Neo4j de segundo grado | `user-001` obtiene el caso positivo esperado para `rest-001` |
| T-05 | Deduplificación del grafo | Una persona no se repite pese a caminos múltiples |
| T-06 | Caso negativo de recomendaciones | Respuesta vacía sin excepción |
| T-07 | Valkey GET/SET | Carrito se conserva durante la sesión |
| T-08 | TTL de carrito | Existe TTL y la clave expira; se documenta mecanismo de prueba con TTL reducido |
| T-09 | Edición de carrito | Se recalcula subtotal/total en backend |
| T-10 | Validación | Fechas/capacidad/precios inválidos se rechazan |
| T-11 | Estados UI | Carga, error y vacío visibles en los tres escenarios |
| T-12 | Calidad estática | Lint y build pasan para frontend/backend |
| T-13 | Historial Git | Ramas, PRs, revisión auténtica y Conventional Commits documentados |

Guardar evidencia de comandos ejecutados, resultados HTTP, capturas, datos semilla y capturas/enlaces de PR. No inventar métricas, capturas ni revisiones.

## 11. Git, ramas y Pull Requests

**Repositorio:** `travel-nosql` (nombre sugerido). **Rama estable:** `main`.

**Flujo:**

1. Crear base de documentación e infraestructura en `chore/infraestructura-docker`; fusionarla tras revisión correspondiente.
2. Desde `main`, crear `feat/escenario-documentos`, `feat/escenario-grafos` y `feat/escenario-clave-valor` por separado.
3. Realizar commits pequeños por cambio comprobable.
4. Abrir un PR por escenario hacia `main`; documentar qué se probó y el resultado.
5. Integrar mediante PR, actualizar ramas pendientes desde `main` cuando corresponda y volver a probar.

**Conventional Commits:** `feat(documentos): ...`, `feat(grafos): ...`, `feat(carrito): ...`, `fix(...)`, `test(...)`, `docs(...)`, `chore(...)`, `refactor(...)`. Commits atómicos, mensajes descriptivos, sin un commit único para todo el trabajo.

**Regla académica de revisión:** en trabajo individual, el autor puede hacer una autoevaluación y documentarla, pero una aprobación propia no equivale a una revisión independiente válida de GitHub si el repositorio requiere una aprobación. Pedir revisión auténtica al docente o persona autorizada si el requisito exige un reviewer diferente. No inventar identidades ni evidencia.

**Plantilla breve de PR:** objetivo, cambios, pruebas ejecutadas, evidencias/capturas, riesgos/limitaciones, revisor y resultado de revisión.

## 12. Estrategia de agentes en paralelo

### 12.1 Trabajo A — Google AI Studio

**Entrada:** este archivo, especialmente §§2, 4–8.  
**Salida:** mockups React exportables, estilos, capturas, navegación, variantes responsivas y estados UI.  
**No debe hacer:** cambiar modelos de datos o contratos REST sin reportarlo.

### 12.2 Trabajo B — Codex (primera iteración)

**Entrada:** este archivo completo.  
**Salida:** repositorio, Docker, conexión a tres motores, API, validaciones, seeds, pruebas y README; frontend provisional mínimo solo para comprobar rutas si hace falta.  
**No debe hacer:** inventar el diseño final ni bloquearse esperando los mockups.

### 12.3 Integración — Codex (segunda iteración)

**Entrada:** componentes exportados por AI Studio y código de la primera iteración.  
**Salida:** UI integrada, adaptadores cliente HTTP, sustitución de mocks por datos reales, pruebas UI, ajustes responsivos, PR por escenario y evidencias.

### 12.4 Protocolo ante cambios

Cualquier ajuste de ruta, DTO, nombre de campo, regla de amigos, claves Valkey o regla de negocio debe reflejarse primero en `PROJECT_SPEC.md` con nota de cambio, para que ambos trabajos permanezcan sincronizados.

## 13. Estructura propuesta del repositorio

```text
travel-nosql/
├── PROJECT_SPEC.md
├── README.md
├── .env.example
├── .gitignore
├── compose.yaml
├── frontend/
│   ├── Dockerfile
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── api/
│       └── styles/
├── backend/
│   ├── Dockerfile
│   ├── src/
│   │   ├── modules/
│   │   │   ├── accommodations/
│   │   │   ├── recommendations/
│   │   │   └── carts/
│   │   ├── config/
│   │   └── app.ts
│   ├── seeds/
│   └── tests/
├── docs/
│   ├── modelos-nosql.md
│   ├── decisiones-arquitectura.md
│   ├── pruebas.md
│   └── evidencias-git.md
└── diagrams/
    └── arquitectura.md
```

## 14. Definición de terminado

El proyecto está listo para entrega cuando: (a) cada escenario tiene una interfaz usable, modelo documentado y operación sobre su respectivo motor; (b) el entorno completo arranca desde Docker Compose con instrucciones reproducibles; (c) los tests y ejemplos académicos pasan; (d) las explicaciones responden directamente las preguntas de la práctica; (e) el historial Git contiene ramas independientes, Conventional Commits, PRs y evidencia de revisión auténtica; y (f) se diferencia claramente la funcionalidad implementada de cualquier mejora opcional.

---

### Control de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0.0 | 2026-11-23 | Primera línea base; se selecciona Valkey para el escenario 3 y Docker Compose como infraestructura |
| 1.0.1 | 2026-11-23 | Aclaración de itemId, mapping _id → id, DTOs y caminos connectedVia de Neo4j; recursos locales y react-router-dom |
