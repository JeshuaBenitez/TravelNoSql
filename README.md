# TravelNoSQL

Demo educativa que usa MongoDB para alojamientos heterogéneos, Neo4j para recomendaciones sociales y Valkey para un carrito temporal. El contrato vigente es `PROJECT_SPEC_v1.0.1.md`.

## Objetivo académico y arquitectura

TravelNoSQL demuestra tres modelos NoSQL aplicados a necesidades distintas:

| Necesidad | Base de datos | Modelo |
| --- | --- | --- |
| Alojamientos con atributos variables | MongoDB | Documentos |
| Amigos y recomendaciones | Neo4j | Grafo |
| Carrito temporal | Valkey | Clave-valor |

```text
Navegador -> Frontend React :5173 -> Backend Express :3000
                                      |-- MongoDB (alojamientos)
                                      |-- Neo4j (amigos y recomendaciones)
                                      `-- Valkey (carrito temporal)
```

El navegador solo consume la API REST; no se conecta directamente a las bases de datos.

## Requisitos

Docker Compose v2 y Docker. Para ejecutar fuera de contenedores se requiere Node.js 24 LTS-compatible y npm. La primera construcción descarga las imágenes y paquetes, por lo que necesita conectividad a los registros correspondientes.

## Arranque

1. Si no existe `.env`, copiar `.env.example` a `.env` y definir una contraseña local de Neo4j. No uses una contraseña reutilizada de otros servicios ni publiques `.env`.
2. Ejecutar `docker compose up --build -d`.
3. Cargar datos idempotentes: `docker compose exec backend npm run seed`.
4. Abrir `http://localhost:5173`. La API queda en `http://localhost:3000/api`.

Verificar con `docker compose ps` y `curl http://localhost:3000/api/health`.

### Instalación paso a paso

```sh
test -e .env || cp .env.example .env
# Edita .env y establece NEO4J_PASSWORD antes de continuar.
docker compose up --build -d
docker compose ps
docker compose exec backend npm run seed
```

El archivo `.env` debe definir `NEO4J_PASSWORD`. Neo4j conserva la contraseña en su volumen persistente; cambiar la variable después de crear el volumen no modifica automáticamente la contraseña existente. Cambia la contraseña desde Neo4j antes de actualizar `.env` si necesitas rotarla; no elimines el volumen para cambiarla si contiene datos que deseas conservar.

Detener sin perder datos:

```sh
docker compose down
```

Eliminar también los volúmenes de MongoDB y Neo4j (destructivo):

```sh
docker compose down -v
```

Si algún servicio no inicia, consultar sus registros con `docker compose logs -f neo4j` o `docker compose logs -f backend`.

## Comprobaciones de API

```sh
curl 'http://localhost:3000/api/accommodations?city=Orizaba&limit=5'
curl 'http://localhost:3000/api/recommendations/restaurants?userId=user-001&restaurantId=rest-001'
curl -X POST http://localhost:3000/api/cart/user-001/items -H 'content-type: application/json' -d '{"accommodationId":"acc-001","checkIn":"2027-12-10","checkOut":"2027-12-13","guests":2}'
curl http://localhost:3000/api/cart/user-001
```

El resultado de recomendaciones para `rest-001` contiene a Carmen una vez, conectada por Ana y Bruno. Los servicios de MongoDB y Valkey no publican puertos al host. Neo4j se expone solo por `127.0.0.1` para inspección local.

## Funcionamiento de las bases de datos

### MongoDB: catálogo documental

MongoDB almacena documentos JSON/BSON. Es adecuado para alojamientos porque cada documento puede tener atributos opcionales distintos, como chimenea, piscina, spa o entrada accesible. La colección `accommodations` usa campos como `name`, `location`, `pricePerNight`, `capacity`, `amenities` y `extras`; la API valida los campos esenciales y utiliza índices para las consultas principales.

Abrir la consola:

```sh
docker compose exec mongodb mongosh travelnosql
```

```javascript
show collections
db.accommodations.find().pretty()
db.accommodations.find({ "location.city": "Orizaba" }).pretty()
db.accommodations.find({ pricePerNight: { $lte: 1500 } }).pretty()
db.accommodations.countDocuments()
db.accommodations.getIndexes()
```

MongoDB evita muchas columnas opcionales o tablas auxiliares cuando las características evolucionan.

### Neo4j: red social y recomendaciones

Neo4j representa nodos, relaciones dirigidas y propiedades:

```text
(User)-[:FOLLOWS]->(User)
(User)-[:LIKES]->(Restaurant)
```

La aplicación considera amistad únicamente cuando existe seguimiento mutuo. Neo4j Browser está disponible en `http://localhost:7474`, usando el usuario `neo4j` y la contraseña de `NEO4J_PASSWORD`.

```cypher
MATCH (n) RETURN n LIMIT 100;
MATCH (u:User)-[r:FOLLOWS]->(v:User) RETURN u, r, v;
MATCH (u:User)-[r:LIKES]->(restaurant:Restaurant) RETURN u, r, restaurant;
CALL db.schema.visualization();
```

Para ejecutar la consulta académica en Neo4j Browser, primero define sus parámetros:

```cypher
:param userId => 'user-001';
:param restaurantId => 'rest-001';
```

Después ejecuta la consulta de amigos de amigos a quienes les gustó el restaurante:

```cypher
MATCH (me:User {id: $userId})-[:FOLLOWS]->(friend:User)
MATCH (friend)-[:FOLLOWS]->(me)
MATCH (friend)-[:FOLLOWS]->(friendOfFriend:User)
MATCH (friendOfFriend)-[:FOLLOWS]->(friend)
MATCH (friendOfFriend)-[:LIKES]->(r:Restaurant {id: $restaurantId})
WHERE friendOfFriend <> me
  AND NOT ((me)-[:FOLLOWS]->(friendOfFriend)
           AND (friendOfFriend)-[:FOLLOWS]->(me))
RETURN DISTINCT friendOfFriend.id AS id,
                friendOfFriend.name AS name,
                r.name AS restaurantName
ORDER BY name;
```

### Valkey: carrito temporal

Valkey es un almacén de clave-valor en memoria. El carrito usa `cart:user:{userId}` y guarda un JSON serializado. Su expiración es de 3,600 segundos; el TTL no representa una reserva real ni retiene inventario.

```sh
docker compose exec valkey valkey-cli
```

```redis
PING
KEYS cart:user:*
GET cart:user:user-001
TTL cart:user:user-001
DEL cart:user:user-001
```

Para observar operaciones en tiempo real: `docker compose exec valkey valkey-cli MONITOR`.

Valkey es adecuado porque el carrito se recupera directamente por una clave y no requiere relaciones ni un esquema complejo.

## Cargar más datos para la demostración

Los datos reproducibles están en `backend/seeds/index.ts`. Para agregar un alojamiento, añade un documento con un `_id` nuevo al arreglo `accommodations` y ejecuta `docker compose exec backend npm run seed`.

Para agregar amigos, añade un usuario al arreglo `users`:

```ts
{ id: 'user-006', name: 'Elena' },
```

Agrega estos pares al arreglo `follows` existente para crear relaciones en ambas direcciones:

```ts
['user-002', 'user-006'],
['user-006', 'user-002'],
['user-003', 'user-006'],
['user-006', 'user-003']
```

Para agregar un gusto, añade otra ejecución junto a la consulta `LIKES` existente dentro de la sesión:

```ts
await session.run(
  'MATCH (u:User {id: $userId}), (r:Restaurant {id: $restaurantId}) MERGE (u)-[:LIKES]->(r)',
  { userId: 'user-006', restaurantId: 'rest-001' }
);
```

Ejecuta de nuevo el seed. Este limpia las relaciones `FOLLOWS` y `LIKES`, por lo que las relaciones creadas manualmente desde Neo4j deben incorporarse al archivo para conservarlas.

## Guion de demostración para clase

1. Mostrar `compose.yaml` y explicar la separación entre frontend, backend y motores.
2. Ejecutar `docker compose up --build -d` y enseñar `docker compose ps`.
3. Ejecutar `docker compose exec backend npm run seed`.
4. Abrir `http://localhost:5173`.
5. Mostrar documentos y filtros desde `mongosh`.
6. Mostrar nodos, relaciones y recomendaciones en Neo4j Browser.
7. Agregar un alojamiento al carrito desde la interfaz.
8. Mostrar la clave, el JSON y el TTL con `valkey-cli`.
9. Consultar `/api/health` y explicar que el backend conecta los tres motores.

La idea central es que cada motor se utiliza por su modelo de acceso: MongoDB para documentos flexibles, Neo4j para recorridos entre relaciones y Valkey para estado temporal recuperado por clave.

## Desarrollo y calidad

```sh
npm install
npm run lint
npm test
npm run build
```

Las imágenes fijadas son `mongo:8.0.5`, `neo4j:5.26.4-community`, `valkey/valkey:8.0.2-alpine` y Node 24 Alpine para las aplicaciones.

## Frontend integrado

El frontend implementa el sistema visual aprobado de Google AI Studio mediante componentes React reutilizables, rutas reales y estados de carga, error y vacío conectados a la API. No incluye controles internos del visor de mockups ni las páginas opcionales de Arquitectura y Sistema visual.

- `/alojamientos` consulta filtros y paginación de MongoDB.
- `/alojamientos/:id` consulta el detalle y agrega una estancia al carrito temporal.
- `/recomendaciones` obtiene restaurantes, red social y recomendaciones de segundo grado desde Neo4j.
- `/carrito` consulta el TTL, elimina elementos por `itemId` y permite vaciar la clave de Valkey.

Las imágenes esenciales están incluidas localmente; las pantallas no dependen de recursos externos.

## Apagado

`docker compose down` detiene los servicios conservando MongoDB y Neo4j. `docker compose down -v` elimina los volúmenes y los datos locales: es destructivo.
