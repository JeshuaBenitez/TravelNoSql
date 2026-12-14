# Pruebas

Ejecutar `npm test` para reglas unitarias del carrito y `npm run lint` para validación TypeScript. Tras levantar los servicios y cargar semillas, comprobar los endpoints en el README, incluidos el caso positivo `user-001` + `rest-001`, un restaurante sin coincidencias y el TTL del carrito.

Para validar la integración visual ejecutar también `npm run build --workspace=frontend`. El recorrido manual mínimo es: filtrar el catálogo, abrir un detalle, agregarlo al carrito, comprobar contador y TTL, eliminarlo, y consultar `rest-001` verificando que una persona con varios caminos aparezca una sola vez con todos sus valores `connectedVia`.

## Comprobación del 14 de diciembre de 2026

- `docker compose up -d --build`: cinco servicios iniciados; las tres bases y el backend informaron estado saludable.
- `/api/health`: MongoDB, Neo4j y Valkey respondieron correctamente.
- La consulta de alojamientos en Orizaba devolvió `acc-001`.
- La recomendación de `rest-001` devolvió a Carmen una sola vez, conectada por Ana y Bruno; `rest-002` devolvió una lista vacía.
- Un usuario aislado de prueba agregó `acc-001` al carrito, obtuvo total 4050 y TTL 3600, eliminó el elemento y borró su carrito de prueba.
- Al cerrar la conexión del backend a Valkey, el proceso permaneció activo, se reconectó y `/api/health` volvió a responder correctamente. No se probó una caída prolongada del servicio.
- `npm run lint`, `npm test` (dos pruebas) y `npm run build` finalizaron correctamente. La página inicial respondió HTTP 200; no se realizó una prueba visual interactiva en navegador en esta comprobación.

## Verificación de interfaz posterior

Con Brave en modo automatizado, en tamaños de escritorio (1365 × 900) y móvil (390 × 844), se comprobó el filtro por ciudad, el detalle, el alta y la eliminación de un alojamiento en un carrito de prueba aislado, el contador de expiración, la recomendación de Carmen con dos amigos en común y el estado vacío para Verde Olivo. No se detectaron errores de JavaScript ni desbordamiento horizontal en la pantalla de recomendaciones. Esta prueba no constituye una revisión completa de accesibilidad ni una comparación visual exhaustiva con los mockups.

## Actualización de seguridad y accesibilidad

Después de actualizar los controladores de MongoDB y Zod, `npm audit --omit=dev` no notificó vulnerabilidades. Con bases y volúmenes aislados se ejecutó el seed, se comprobó el arranque de Docker y se repitieron los recorridos de catálogo, carrito y recomendaciones en escritorio y móvil. Se comprobaron errores 404 y 422, así como los estados de carga y error de la interfaz.

Tras oscurecer los botones de inicio y detalle, el análisis automatizado axe de reglas WCAG 2 A/AA y 2.1 A/AA no reportó infracciones en las cinco rutas principales en escritorio y móvil. Esta prueba no garantiza accesibilidad completa; quedan pendientes una revisión manual exhaustiva y pruebas con tecnologías de asistencia.
