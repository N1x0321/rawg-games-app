# Auditoría de seguridad (Tarea de Seguridad 3)

**Estado: pendiente de repetir con la clave real antes de subir a GitHub.**

## Ejecución del 30 de noviembre de 2026 (sin clave configurada)

| Comprobación | Resultado |
| --- | --- |
| `npm run security:check` | Sin fugas según patrones. No pudo buscar el valor de la clave porque `.env` está vacío. |
| `npm audit` | 0 vulnerabilidades. |
| `npm test` | Correcto. |
| `npm run lint` | Correcto. |

## Comprobaciones manuales con RAWG simulado

| Prueba | Resultado |
| --- | --- |
| Juego llamado `<img src=x onerror=…>` en listado y ficha | Se ve como texto; no se ejecuta. |
| Descripción con `<script>` y `<b>` | Se ve como texto. |
| Web del juego `javascript:alert(1)` | No se muestra el enlace. |
| Pedir `/.env` al servidor de desarrollo | 403. |
| Política de contenido en `preview` | Bloquea un script en línea; la aplicación funciona sin otras infracciones. |

## Para completar la tarea

1. Pega la clave en `.env`.
2. Ejecuta `npm run build`, `npm run security:check` y `npm audit`.
3. Anota los resultados aquí y marca la tarea 5.3 en `tasks.md`.

## Ejecución antes de publicar en GitHub (30 de noviembre de 2026)

| Comprobación | Resultado |
| --- | --- |
| `npm run security:check` (incluye mensajes y fusiones del historial) | Sin fugas según patrones; sin clave configurada. |
| `npm audit` | 0 vulnerabilidades. |
| `.env` en el repositorio publicado | No está; solo `.env.example`. |
| Correo de los commits | Dirección privada de GitHub. |

La clave real nunca ha estado en este repositorio. La tarea 5.3 sigue sin marcar hasta repetir la búsqueda con ella.
