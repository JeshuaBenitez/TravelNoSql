# Modelos NoSQL

- **MongoDB:** `accommodations` admite `extras` heterogéneos sin forzar columnas nulas o tablas auxiliares por cada atributo opcional. La API valida los campos comunes; `_id` se mapea a `id` públicamente.
- **Neo4j:** los nodos `User` y `Restaurant` se conectan con aristas dirigidas. Una amistad requiere dos relaciones `FOLLOWS`; las recomendaciones excluyen al usuario y a amistades directas, deduplican personas y agrupan `connectedVia`.
- **Valkey:** el carrito completo se serializa en la clave `cart:user:{userId}` con TTL de 3600 segundos. No requiere joins ni un esquema relacional complejo para recuperarlo por clave.
