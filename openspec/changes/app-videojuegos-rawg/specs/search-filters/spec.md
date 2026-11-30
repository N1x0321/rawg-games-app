# Spec Delta

## Purpose

Permite encontrar videojuegos por nombre y acotar los resultados por género o plataforma.

## ADDED Requirements

### Requirement: Búsqueda por nombre
La aplicación MUST buscar juegos por nombre a medida que se escribe, esperando una pausa antes de consultar y descartando respuestas de consultas anteriores.

#### Scenario: Escritura continuada
- **WHEN** la persona usuaria escribe varias letras seguidas
- **THEN** se realiza una sola consulta tras la pausa

#### Scenario: Sin resultados
- **WHEN** la búsqueda no coincide con ningún juego
- **THEN** se muestra un mensaje de "sin resultados" con la opción de limpiar

#### Scenario: Texto de búsqueda con marcado
- **WHEN** se busca `<script>alert(1)</script>`
- **THEN** el texto se trata como texto y no se ejecuta

### Requirement: Filtros por género y plataforma
La aplicación MUST permitir filtrar por un género y una plataforma, combinables con la búsqueda. Al cambiar búsqueda o filtros MUST volver a la página 1.

#### Scenario: Filtros combinados
- **WHEN** se selecciona un género y una plataforma con un texto de búsqueda activo
- **THEN** los resultados cumplen las tres condiciones

#### Scenario: Fallo al cargar los filtros
- **WHEN** no se pueden obtener los géneros o plataformas
- **THEN** el listado sigue funcionando y se indica que los filtros no están disponibles

### Requirement: Estado de búsqueda en la dirección
La búsqueda, los filtros y la página MUST reflejarse en la URL.

#### Scenario: Recargar o compartir
- **WHEN** se abre una URL con búsqueda y filtros
- **THEN** la interfaz recupera ese estado y muestra los mismos criterios
