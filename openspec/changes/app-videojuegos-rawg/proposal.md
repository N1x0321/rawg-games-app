# Proposal

## Why

Se necesita una aplicación web para descubrir videojuegos con datos de la API de RAWG sin exponer la clave privada que esa API exige. Los requisitos de seguridad se fijan antes de programar porque una clave filtrada en el repositorio o en el navegador no se puede "des-publicar".

## What Changes

- Aplicación web en React con tres vistas de uso: listado de juegos populares paginado, búsqueda con filtros y ficha de detalle.
- Proxy propio bajo `/api` que añade la clave de RAWG en el servidor: el navegador nunca la recibe.
- Gestión de secretos con `.env` (ignorado por Git) y plantilla `.env.example` vacía.
- Prevención de XSS: el contenido externo se pinta siempre como texto.
- Manejo visible de errores de la API (clave inválida, límite de peticiones, juego inexistente, fallo de red).
- Auditoría previa a publicar: búsqueda de la clave en código y compilado, y `npm audit`.
- Despliegue continuo desde GitHub a una plataforma con funciones serverless.

## Capabilities

### New Capabilities
- `api-security`: acceso a RAWG a través del proxy, protección de la clave, validación de entradas, errores y paginación.
- `game-cards`: listado de juegos populares con tarjetas (portada, Metacritic, plataformas) y renderizado seguro.
- `search-filters`: búsqueda por nombre y filtros por género y plataforma.
- `game-detail`: ficha de detalle de un juego.

### Modified Capabilities

Ninguna (proyecto nuevo).

## Impact

- Código nuevo: frontend (React + Vite), funciones serverless en `api/` y lógica compartida en `server/`.
- API externa: RAWG (`https://api.rawg.io/api`). Requiere clave personal, atribución con enlace a RAWG y respetar la cuota del plan gratuito.
- Plataforma: Vercel (variable de entorno `RAWG_API_KEY`).
- Repositorio: GitHub con ramas `feature/*`, fusiones a `main` y tablero GitHub Project.
- Fuera de alcance: cuentas de usuario, favoritos, base de datos y comentarios.
