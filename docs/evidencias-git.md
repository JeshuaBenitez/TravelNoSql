# Evidencias Git

La infraestructura se construye en `chore/infraestructura-docker`. Los escenarios deben desarrollarse desde `main` en `feat/escenario-documentos`, `feat/escenario-grafos` y `feat/escenario-clave-valor`, cada uno con Pull Request, pruebas ejecutadas y una revisión auténtica documentada antes de integrar. No se inventarán aprobaciones.

## Integración del frontend de AI Studio

Se prepararon las siguientes ramas locales sin modificar `main`:

- `feat/frontend-ai-studio-base`: sistema visual, rutas, assets y cliente API compartido (`37a59d7`).
- `feat/escenario-documentos`: catálogo y detalle conectados a MongoDB (`12c0ce9`).
- `feat/escenario-grafos`: red y recomendaciones conectadas a Neo4j (`0b8b351`).
- `feat/escenario-clave-valor`: carrito y TTL conectados a Valkey (`4ad46b8`).
- `feat/integracion-mockups`: composición y verificación conjunta de las tres ramas.

Las ramas se publican en el repositorio de GitHub del proyecto. Los Pull Requests requieren una revisión auténtica antes de su integración; no se registran aprobaciones simuladas. La rama de integración reúne los escenarios para facilitar la comprobación conjunta.

Validaciones ejecutadas en la rama de integración: `npm run lint`, `npm run build`, `npm test`, rutas HTTP del frontend, seed idempotente, filtros/detalle de alojamientos, recomendación `user-001` + `rest-001`, deduplicación con `connectedVia`, y ciclo de alta/eliminación del carrito con TTL.
