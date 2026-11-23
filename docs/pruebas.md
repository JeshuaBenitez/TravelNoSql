# Pruebas

Ejecutar `npm test` para reglas unitarias del carrito y `npm run lint` para validación TypeScript. Tras levantar los servicios y cargar semillas, comprobar los endpoints en el README, incluidos el caso positivo `user-001` + `rest-001`, un restaurante sin coincidencias y el TTL del carrito.

Para validar la integración visual ejecutar también `npm run build --workspace=frontend`. El recorrido manual mínimo es: filtrar el catálogo, abrir un detalle, agregarlo al carrito, comprobar contador y TTL, eliminarlo, y consultar `rest-001` verificando que una persona con varios caminos aparezca una sola vez con todos sus valores `connectedVia`.
