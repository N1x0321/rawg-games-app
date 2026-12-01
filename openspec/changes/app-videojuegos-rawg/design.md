# Design

## Context

Proyecto nuevo e individual (ver `proposal.md`). La API de RAWG exige la clave como parámetro `key` en la URL de cada petición. Debe desplegarse en un plan gratuito con despliegue continuo desde GitHub.

## Goals / Non-Goals

**Goals:**
- Que la clave exista solo en el servidor (`.env` local y variables de entorno de la plataforma).
- Una arquitectura modular que encaje con una rama `feature/*` por módulo.
- Poder desarrollar y probar en local sin cuenta en la plataforma.

**Non-Goals:**
- Autenticación, base de datos o servidor permanente.
- Limitación de peticiones por IP (requiere almacenamiento externo).

## Requisitos de Seguridad

| Requisito | Cómo se cumple | Cómo se comprueba | Detalle |
| --- | --- | --- | --- |
| **Gestión de secretos:** la clave no se escribe en el código ni se sube a GitHub | Se lee de `RAWG_API_KEY`; `.env` está en `.gitignore`; `.env.example` va vacío | `git check-ignore .env` y `npm run security:check` | Decisión 5 |
| **Prevención de XSS:** prohibido `innerHTML` sin sanitizar | Renderizado de React, descripción en texto plano y URLs validadas | Pruebas con marcado malicioso, ESLint y `security:check` | Decisión 7 |
| **Arquitectura:** en un frontend puro la clave viaja en la petición y se ve con F12, aunque se use `.env` | **No se asume ese límite:** un proxy serverless añade la clave en el servidor | Pruebas de fuga y revisión de F12 → *Network* en producción | Decisiones 1 y 6 |

## Decisions

### 1. Seguridad de arquitectura: proxy serverless, no frontend puro

Un frontend estático que llame a RAWG directamente **no puede ocultar la clave**. `.env` solo evita subirla a Git: al compilar, Vite sustituye las variables `VITE_*` dentro del JavaScript, y la petición `https://api.rawg.io/api/games?key=...` es visible en F12 → Network.

```
Navegador --GET /api/games?search=zelda--> Función serverless --GET ...&key=SECRETO--> RAWG
Navegador <----- JSON recortado --------- Función serverless <---------- JSON ---------- RAWG
                                          (RAWG_API_KEY solo existe aquí)
```

**Decisión:** funciones serverless como proxy. Alternativas descartadas: frontend puro (expone la clave); servidor Express propio (más mantenimiento y, en planes gratuitos, arranques en frío o crédito limitado).

### 2. Plataforma: Vercel

Sirve el compilado de Vite y las funciones de `api/` desde el mismo repositorio y origen, sin configurar CORS, con despliegue en cada push a `main`. Netlify es equivalente y sería la alternativa. GitHub Pages queda descartado por no ejecutar código de servidor; Render y Railway están orientados a un servidor permanente que este proyecto no necesita. Las condiciones de cada plan gratuito se verifican en la fase de despliegue.

### 3. Stack

React + Vite en JavaScript, `react-router-dom` para rutas, CSS propio, Vitest y Testing Library. Sin librería de estado ni de componentes: el estado de búsqueda vive en la URL. Alternativa descartada: Next.js (aporta renderizado en servidor que no se necesita).

### 4. Estructura

```
api/            Adaptadores mínimos: games, games/[id], genres, platforms
server/         Núcleo del proxy: validación, llamada a RAWG, recorte, errores
src/api/        Cliente del navegador hacia /api
src/pages/      Listado y ficha
src/features/   game-cards, search-filters, game-detail
src/components/ Piezas compartidas (paginación, estados)
src/lib/        Saneado de URLs y utilidades
scripts/        Auditoría de seguridad
```

El núcleo recibe `{ método, ruta, parámetros }` y el entorno, y devuelve `{ estado, cabeceras, cuerpo }`. Así lo usan igual Vercel y un middleware del servidor de desarrollo de Vite, y se prueba sin red. Alternativa descartada: depender de `vercel dev` (obliga a iniciar sesión).

### 5. Gestión de secretos

- Variable `RAWG_API_KEY`, **sin** prefijo `VITE_`.
- `.gitignore` bloquea `.env` y `.env.*`, con la excepción `.env.example`.
- Solo `server/` y la configuración de desarrollo leen la variable; nada en `src/` puede referenciarla.
- Si la clave llegara a subirse, se debe regenerar en RAWG: borrar el commit no basta.

### 6. Defensa del proxy

- Destino fijo (`https://api.rawg.io/api`) y rutas fijas: no es un proxy abierto.
- Lista blanca: `page` (entero 1-500), `search` (máx. 100), `genre` (slug), `platform` (entero), `id` (`^[a-z0-9-]{1,100}$`). `page_size` fijo en 20.
- La respuesta se **reconstruye campo a campo**. En particular, `next` y `previous` de RAWG pueden contener la clave, así que se convierten en `hasNext`.
- Errores propios `{ error: { code, message } }`: 400 entrada inválida, 404 no existe, 405 método, 429 límite (con `Retry-After`), 502 fallo o clave rechazada, 503 clave sin configurar, 504 tiempo agotado (8 s).
- No se registran URLs ni cuerpos de RAWG.
- `Cache-Control: s-maxage=300, stale-while-revalidate=600` solo en respuestas correctas, para cuidar la cuota.

### 7. Prevención de XSS

- Solo renderizado de React (equivale a `textContent`). Prohibidos `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML` e `insertAdjacentHTML`; una prueba lo comprueba sobre `src/`.
- Se usa `description_raw`, no el campo con HTML. Por eso no hace falta una librería de saneado.
- URLs externas validadas: enlaces solo `http`/`https` con `rel="noopener noreferrer"`; imágenes solo `https://media.rawg.io`.
- Cabeceras en `vercel.json`: CSP (`default-src 'self'`, `img-src 'self' https://media.rawg.io`, `script-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff` y `Referrer-Policy`.

### 8. Demostración estática en GitHub Pages

GitHub Pages no ejecuta el proxy. Publicar la clave en el navegador contradice las decisiones 1 y 5, así que la
compilación `pages` sustituye el proxy por datos inventados (`src/demo/`), avisa en pantalla y no contiene la
clave. La compilación normal no incluye esos datos. La política de contenido va en una etiqueta `meta` porque Pages
no admite cabeceras propias. Se publica con GitHub Actions en cada cambio de `main`. No sustituye al despliegue con
datos reales (tarea 5.6). Alternativa descartada: llamar a RAWG desde el navegador.

## Risks / Trade-offs

- [El proxy es público: terceros pueden gastar la cuota] → validación estricta, tope de página y caché. No hay límite por IP; si ocurre abuso, activar las reglas de cortafuegos de la plataforma o rotar la clave.
- [Parámetros inventados crean entradas de caché distintas y consumen cuota] → se ignoran antes de llamar a RAWG, pero no evitan la petición; se asume en el plan gratuito.
- [La caché sirve datos con unos minutos de retraso] → aceptable para un catálogo.
- [RAWG cambia campos o límites] → el recorte tolera campos ausentes y los errores se muestran con reintento.
- [El middleware local y Vercel se comportan distinto] → adaptadores mínimos y verificación en un despliegue de vista previa.

## Migration Plan

1. Crear el repositorio en GitHub y subir `main` y las ramas `feature/*` tras la auditoría.
2. Importar el repositorio en Vercel y definir `RAWG_API_KEY` en *Settings → Environment Variables*.
3. Desplegar y verificar la URL pública con F12 → Network.
4. Reversión: promover en Vercel el despliegue anterior o revertir el commit en `main`.
