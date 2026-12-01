# Tasks

Cada tarea se ejecuta y se prueba por separado. Se marca `[x]` solo cuando su verificación pasa.

## 1. Base y API segura (rama `feature/api-security`)

- [x] 1.1 **Tarea de Seguridad 1:** configurar `.gitignore` y `.env.example` antes del primer commit con código de API. Verificar: `git check-ignore .env` lo confirma y `.env.example` no tiene valores.
- [x] 1.2 Crear el proyecto React + Vite con Vitest. Verificar: `npm run build` y `npm test` terminan sin errores.
- [x] 1.3 **Tarea de Seguridad 2:** implementar el núcleo del proxy en `server/` leyendo `RAWG_API_KEY` del entorno, con validación de parámetros y manejo de 401, 429, 404, 5xx y tiempo agotado. Verificar: pruebas de cada caso con RAWG simulado.
- [x] 1.4 Recortar las respuestas y convertir `next`/`previous` en `hasNext`. Verificar: prueba que falla si la clave aparece en cualquier respuesta, incluidas las de error.
- [ ] 1.5 Añadir los adaptadores `api/` y el middleware de desarrollo. Verificar con la clave real: `/api/games` devuelve juegos en local y la respuesta no contiene la clave.
- [x] 1.6 Implementar el cliente del navegador y la paginación básica. Verificar: pruebas de anterior/siguiente y de los mensajes de error con reintento.

## 2. Tarjetas de videojuegos (rama `feature/game-cards`)

- [x] 2.1 Crear el saneado de URLs de imagen y enlaces. Verificar: pruebas que rechazan `javascript:`, `data:`, HTTP y otros dominios.
- [x] 2.2 Crear la tarjeta (portada, Metacritic, plataformas, datos ausentes) y la rejilla de populares. Verificar: pruebas de datos completos, incompletos y nombre con marcado malicioso.
- [x] 2.3 Añadir diseño adaptable, foco visible, estados de carga y atribución a RAWG. Verificar en el navegador a 375 px y 1280 px, recorriendo con teclado.

## 3. Búsqueda y filtros (rama `feature/search-filters`)

- [x] 3.1 Implementar el buscador con pausa y cancelación de consultas anteriores. Verificar: prueba de una sola consulta y de respuestas fuera de orden.
- [x] 3.2 Añadir filtros de género y plataforma combinables, con reinicio a la página 1. Verificar: pruebas de la consulta generada y del fallo de carga de filtros.
- [x] 3.3 Reflejar búsqueda, filtros y página en la URL, con estado "sin resultados". Verificar: recargar una URL filtrada reproduce el estado.

## 4. Ficha de detalle (rama `feature/game-detail`)

- [x] 4.1 Implementar la ruta de detalle con descripción en texto plano y enlaces validados. Verificar: pruebas con HTML en la descripción y enlace `javascript:`.
- [x] 4.2 Gestionar juego inexistente, recarga directa y vuelta conservando filtros. Verificar en el navegador los tres casos.

## 5. Auditoría y publicación

- [x] 5.1 Crear la comprobación `security:check` (clave en archivos versionados, historial y `dist/`; APIs de HTML inseguras en `src/`) sin imprimir la clave. Verificar: falla con una fuga simulada y pasa sin ella.
- [ ] 5.2 Añadir cabeceras de seguridad y reescritura de rutas en `vercel.json`. Verificar en el despliegue: las cabeceras aparecen y recargar una ficha funciona.
- [ ] 5.3 **Tarea de Seguridad 3:** auditoría personal antes de subir a GitHub: `npm run security:check` y `npm audit`, anotando resultados. Verificar: sin fugas y sin vulnerabilidades altas o críticas sin resolver o justificar.
- [x] 5.4 Escribir `README.md` y el informe de decisión (comparativa verificada y las tres preguntas). Verificar: los pasos de instalación funcionan tal como están escritos.
- [x] 5.5 Crear el repositorio en GitHub, subir `main` y ramas, y crear el tablero Project con `To Do`, `In Progress`, `Review / Testing` y `Done`. Verificar: visible en GitHub y sin `.env`.
- [ ] 5.6 Desplegar en Vercel con `RAWG_API_KEY` y despliegue continuo. Verificar: la URL pública carga juegos y en Network no aparece la clave.
- [ ] 5.7 Publicar en GitHub Pages la demostración sin clave. Verificar: la URL carga los juegos de ejemplo, recargar una ficha funciona y no hay peticiones a RAWG.
