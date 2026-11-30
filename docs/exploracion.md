# Exploración previa (`/opsx:explore`)

> Exploración realizada con el asistente de IA siguiendo la skill `openspec-explore`.
> En OpenSpec 2.1.1 el comando instalado se llama `/openspec-explore`.

## Petición de partida

```text
Quiero crear una web-app en JavaScript/React que consuma la API de RAWG para mostrar
videojuegos populares, buscador y ficha de detalle. Necesito que la arquitectura
contemple la seguridad de la API Key, sanitización de datos en el DOM y buenas
prácticas de repositorio.
```

## Hallazgos

| Tema | Hallazgo | Consecuencia |
| --- | --- | --- |
| Autenticación de RAWG | La clave viaja como parámetro `key` en la URL. Sin clave o con una falsa, la API responde 401 (comprobado). | Un frontend puro no puede ocultarla. |
| Variables de entorno | Vite incrusta en el JavaScript las variables `VITE_*`. | `.env` protege el repositorio, no el navegador. |
| Respuestas paginadas | Los campos `next` y `previous` son URLs de la propia API y pueden incluir la clave. | El proxy no debe reenviar la respuesta tal cual. |
| Contenido externo | `description` contiene HTML; existe `description_raw` en texto plano. | Usar el texto plano y renderizado de React. |
| Condiciones de uso | RAWG pide atribución con enlace y limita las peticiones del plan gratuito. | Enlace visible y caché en el proxy. |

## Opciones de arquitectura

```text
A) Navegador ------------------------> RAWG        clave visible en F12
B) Navegador --> función serverless --> RAWG       clave solo en el servidor  (elegida)
C) Navegador --> servidor permanente --> RAWG      clave oculta, más mantenimiento
```

Las decisiones están en `openspec/changes/app-videojuegos-rawg/design.md`.
