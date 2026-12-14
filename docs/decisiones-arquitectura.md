# Decisiones de arquitectura

La API Express es la única puerta de acceso a MongoDB, Neo4j y Valkey. Cada módulo conserva su repositorio o lógica de persistencia aislada. No hay transacciones distribuidas: el carrito guarda una instantánea mínima del alojamiento para poder mostrarse sin joins entre motores.

La demostración usa `user-001` sin autenticación y únicamente datos sintéticos. El TTL no representa una reserva ni bloquea inventario.
