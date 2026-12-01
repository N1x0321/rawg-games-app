# Catálogo de videojuegos (RAWG)

Aplicación web en React para descubrir videojuegos populares, buscarlos, filtrarlos y ver su ficha.
La clave de la API de RAWG **nunca llega al navegador**: la añade una función serverless.

**Repositorio:** <https://github.com/N1x0321/rawg-games-app>

**Demostración pública:** <https://n1x0321.github.io/rawg-games-app/> usa **juegos inventados**. GitHub Pages no puede ejecutar el proxy que protege
la clave, así que la versión con datos reales aún no está publicada. Para usarla en local, sigue la
[puesta en marcha](#puesta-en-marcha). El estado de la entrega está en [docs/entrega.md](docs/entrega.md).

## Funciones

- Juegos populares con portada, Metacritic y plataformas, paginados de 20 en 20.
- Búsqueda por nombre y filtros por género y plataforma, reflejados en la dirección.
- Ficha de detalle con descripción en texto plano.
- Vista compacta, tema claro y oscuro, uso con teclado.

## Puesta en marcha

Requisitos: Node.js 22.12 o superior y una [API Key de RAWG](https://rawg.io/apidocs).

1. Instala las dependencias:

   ```powershell
   npm ci
   ```

2. Crea tu archivo de entorno a partir de la plantilla (no sobrescribe uno existente):

   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

3. Abre `.env` y pega tu clave después de `RAWG_API_KEY=`.

4. Arranca el servidor de desarrollo y abre <http://localhost:5173>:

   ```powershell
   npm run dev
   ```

No hace falta una cuenta de Vercel en local: Vite atiende `/api` con el mismo código que se publica.

## Variables de entorno

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `RAWG_API_KEY` | Sí | Clave personal de RAWG. Solo la lee el servidor. **No** uses el prefijo `VITE_`. |

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Desarrollo con recarga automática. |
| `npm run build` | Compila en `dist/`. |
| `npm run preview` | Sirve el compilado con `/api`. |
| `npm test` | Pruebas (no llaman a RAWG). |
| `npm run lint` | Revisión estática; prohíbe insertar HTML sin escapar. |
| `npm run build:pages` | Compila la demostración sin clave para GitHub Pages. |
| `npm run security:check` | Busca la clave en archivos, historial y compilado, sin imprimirla. |
| `npm audit` | Vulnerabilidades de las dependencias. |

## Arquitectura

```mermaid
flowchart LR
  B[Navegador] -- "GET /api/games" --> F[Función serverless]
  F -- "GET /games?key=…" --> R[RAWG]
  R -- "JSON completo" --> F
  F -- "JSON recortado, sin clave" --> B
```

```text
api/        Funciones serverless (adaptadores mínimos)
server/     Núcleo del proxy: validación, llamada a RAWG, recorte y errores
src/        Aplicación React: api/, components/, features/, pages/, lib/
scripts/    Auditoría de seguridad
openspec/   Propuesta, specs, diseño y tareas
docs/       Exploración, auditoría e informe de decisión
```

### API del proxy

Solo admite `GET`. Los errores tienen la forma `{ "error": { "code", "message" } }`.

| Ruta | Parámetros | Respuesta |
| --- | --- | --- |
| `/api/games` | `page` (1-500), `search` (máx. 100), `genre` (slug), `platform` (número) | `{ results, count, page, hasNext }` |
| `/api/games/{id}` | identificador en minúsculas, cifras y guiones | ficha del juego |
| `/api/genres` | — | `{ results: [{ id, name, slug }] }` |
| `/api/platforms` | — | `{ results: [{ id, name, slug }] }` |

Códigos: 400 petición no válida, 404 no existe, 405 método, 429 límite de RAWG, 502 fallo o clave rechazada,
503 clave sin configurar, 504 tiempo agotado.

## Despliegue en Vercel

1. Sube el repositorio a GitHub después de pasar `npm run security:check` y `npm audit`.
2. En Vercel, importa el repositorio (detecta Vite automáticamente).
3. En *Settings → Environment Variables*, añade `RAWG_API_KEY`.
4. Despliega. Cada fusión en `main` publica una versión nueva.
5. Verifica la URL pública con F12 → *Network*: las peticiones van a `/api/...` y la clave no aparece.

Si cambias la variable de entorno, vuelve a desplegar para que se aplique.

## Si algo falla

| Síntoma | Causa probable |
| --- | --- |
| «El servicio de datos no está disponible» | Falta `RAWG_API_KEY` o RAWG la rechaza. Mira la terminal o los registros de Vercel. |
| «Se han hecho demasiadas peticiones» | Límite de RAWG. Espera y reintenta. |
| La clave se ha subido a GitHub | Genera una nueva en RAWG. Borrar el commit no es suficiente. |

## Créditos

Datos e imágenes de [RAWG](https://rawg.io/).
