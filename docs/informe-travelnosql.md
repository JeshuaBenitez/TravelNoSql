# Informe académico: TravelNoSQL

## Objetivo y alcance

TravelNoSQL demuestra cómo distintos modelos NoSQL responden a necesidades de una aplicación educativa de viajes. La aplicación no realiza pagos, reservas reales ni autenticación productiva; los datos son sintéticos y los precios son ilustrativos.

## Arquitectura

React presenta las pantallas y consulta una API Express mediante HTTP. El backend consulta MongoDB para alojamientos, Neo4j para relaciones sociales y Valkey para el carrito temporal. Docker Compose organiza los cinco servicios. MongoDB y Neo4j usan volúmenes persistentes; Valkey almacena el carrito temporal.

## Modelos y operaciones

### Documentos: MongoDB

La colección `accommodations` almacena documentos con campos comunes y atributos opcionales en `extras`. Esto permite representar alojamientos con características diferentes. La API consulta el catálogo, aplica filtros y recupera el detalle. Para observarlo, usar `mongosh` como indica el README y comparar los documentos de los tres alojamientos semilla.

### Grafos: Neo4j

Los nodos `User` y `Restaurant` se conectan mediante relaciones dirigidas `FOLLOWS` y `LIKES`. La amistad exige seguimiento recíproco. La consulta de segundo grado excluye al usuario y a sus amigos directos y elimina resultados duplicados. Con `user-001` y `rest-001`, Carmen aparece una vez y los caminos pasan por Ana y Bruno. Neo4j Browser permite visualizar el grafo y ejecutar la consulta Cypher documentada.

### Clave-valor: Valkey

El backend guarda el carrito como JSON serializado bajo `cart:user:{userId}`. Al modificarlo correctamente se establece un TTL de 3.600 segundos; leerlo no renueva la expiración. La ausencia de la clave representa un carrito vacío. Se pueden observar la clave y el tiempo restante mediante `valkey-cli`.

## Verificación realizada

En diciembre de 2026 se probó una instalación desde la rama publicada en una carpeta y volúmenes nuevos, con puertos alternos para evitar conflictos. Se ejecutaron el seed, la consulta de salud, filtros, recomendaciones y operaciones del carrito. En pruebas de navegador de escritorio y móvil se verificaron catálogo, detalle, carrito y estados de resultados. En el entorno aislado MongoDB y Neo4j conservaron datos tras reiniciarse; una clave Valkey con TTL reducido expiró y el backend recuperó la conexión después de una interrupción.

Las pruebas automatizadas locales comprenden dos pruebas unitarias del carrito; no sustituyen las comprobaciones integrales. El detalle y las limitaciones de las pruebas están en `docs/pruebas.md`.

## Evidencia y trabajo pendiente

El repositorio contiene ramas y solicitudes de cambio separadas por escenario. Las revisiones deben ser realizadas y registradas de forma auténtica. Para la exposición se deben adjuntar capturas propias de la interfaz, Neo4j Browser, consultas MongoDB, clave y TTL de Valkey y del estado de Docker. No se deben presentar capturas ni aprobaciones que no se hayan obtenido.

El incidente de GitGuardian señala una contraseña de ejemplo en un commit histórico; requiere revisión en el panel. Los PR pueden seguir mostrando ese hallazgo mientras incluyan el commit. Los resultados de SonarCloud requieren revisión en su panel antes de afirmar que el análisis pasó.
