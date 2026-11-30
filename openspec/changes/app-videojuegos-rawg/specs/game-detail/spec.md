# Spec Delta

## Purpose

Muestra la información ampliada de un videojuego de forma segura y con una forma clara de volver al listado.

## ADDED Requirements

### Requirement: Ficha de detalle
Cada juego MUST tener una dirección propia con nombre, imagen, descripción, fecha de lanzamiento, Metacritic, géneros y plataformas.

#### Scenario: Acceso directo
- **WHEN** se abre o recarga la dirección de una ficha
- **THEN** la ficha se muestra correctamente

#### Scenario: Juego inexistente
- **WHEN** el identificador no corresponde a ningún juego
- **THEN** se muestra "Juego no encontrado" con un enlace al inicio

#### Scenario: Volver al listado
- **WHEN** se vuelve desde una ficha abierta desde una búsqueda
- **THEN** se conservan la búsqueda, los filtros y la página

### Requirement: Descripción y enlaces externos seguros
La descripción MUST mostrarse como texto plano. Los enlaces externos MUST mostrarse solo si usan `http` o `https` y MUST abrirse sin dar acceso a la página de origen.

#### Scenario: Descripción con HTML
- **WHEN** la descripción recibida contiene etiquetas HTML o scripts
- **THEN** no se interpretan ni se ejecutan

#### Scenario: Enlace con esquema peligroso
- **WHEN** la web del juego es `javascript:alert(1)`
- **THEN** no se muestra ningún enlace
