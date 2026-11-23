# TravelNoSQL

Demo educativa que usa MongoDB para alojamientos heterogéneos, Neo4j para recomendaciones sociales y Valkey para un carrito temporal. El contrato vigente es `PROJECT_SPEC_v1.0.1.md`.

## Requisitos

Docker Compose v2 y Docker. Para ejecutar fuera de contenedores se requiere Node.js 24 LTS-compatible y npm. La primera construcción descarga las imágenes y paquetes, por lo que necesita conectividad a los registros correspondientes.

## Arranque

1. Copiar `.env.example` a `.env` y sustituir la contraseña de demostración de Neo4j si se desea.
2. Ejecutar `docker compose up --build -d`.
3. Cargar datos idempotentes: `docker compose exec backend npm run seed`.
4. Abrir `http://localhost:5173`. La API queda en `http://localhost:3000/api`.

Verificar con `docker compose ps` y `curl http://localhost:3000/api/health`.

## Comprobaciones de API

```sh
curl 'http://localhost:3000/api/accommodations?city=Orizaba&limit=5'
curl 'http://localhost:3000/api/recommendations/restaurants?userId=user-001&restaurantId=rest-001'
curl -X POST http://localhost:3000/api/cart/user-001/items -H 'content-type: application/json' -d '{"accommodationId":"acc-001","checkIn":"2026-12-10","checkOut":"2026-12-13","guests":2}'
curl http://localhost:3000/api/cart/user-001
```

El resultado de recomendaciones para `rest-001` contiene a Carmen una vez, conectada por Ana y Bruno. Los servicios de MongoDB y Valkey no publican puertos al host. Neo4j se expone solo por `127.0.0.1` para inspección local.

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
