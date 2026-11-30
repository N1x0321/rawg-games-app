# Spec Delta

## Purpose

Presenta los videojuegos populares como tarjetas claras y accesibles, tratando todo el contenido externo como no confiable.

## ADDED Requirements

### Requirement: Listado de juegos populares
La página inicial MUST mostrar los juegos ordenados por popularidad cuando no hay búsqueda activa.

#### Scenario: Carga inicial
- **WHEN** se abre la aplicación
- **THEN** se muestra un estado de carga y después las tarjetas de juegos populares

### Requirement: Contenido de la tarjeta
Cada tarjeta MUST mostrar nombre, portada, puntuación Metacritic y plataformas, y MUST enlazar a la ficha del juego. Los datos ausentes MUST sustituirse por un indicador neutro.

#### Scenario: Juego sin portada ni puntuación
- **WHEN** RAWG no devuelve imagen o puntuación
- **THEN** la tarjeta muestra un marcador de posición y "Sin nota" sin romper el diseño

#### Scenario: Uso con teclado
- **WHEN** la persona usuaria recorre el listado con el tabulador
- **THEN** cada tarjeta recibe foco visible y se abre con Enter

### Requirement: Renderizado seguro de contenido externo
Todo texto procedente de RAWG MUST pintarse como texto y MUST NOT interpretarse como HTML. Las imágenes MUST cargarse solo desde direcciones HTTPS del dominio de medios de RAWG.

#### Scenario: Nombre con marcado malicioso
- **WHEN** un juego se llama `<img src=x onerror=alert(1)>`
- **THEN** la cadena aparece literalmente en pantalla y no se ejecuta nada

#### Scenario: Imagen de origen no permitido
- **WHEN** la dirección de la portada no es HTTPS o es de otro dominio
- **THEN** se muestra el marcador de posición

### Requirement: Atribución a RAWG
Todas las páginas que muestran datos MUST incluir un enlace visible a RAWG como fuente.

#### Scenario: Pie de página
- **WHEN** se muestra cualquier página de la aplicación
- **THEN** aparece el enlace a RAWG

### Requirement: Vista compacta
La aplicación MUST ofrecer una vista compacta opcional del listado, que muestre más tarjetas sin ocultar información, y recordarla en el navegador.

#### Scenario: Preferencia recordada
- **WHEN** la persona usuaria activa la vista compacta y recarga la página
- **THEN** el listado sigue en vista compacta
