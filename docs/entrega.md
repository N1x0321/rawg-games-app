# Entrega

Estado a 1 de diciembre de 2026.

## Entregables

| # | Entregable | Estado | Dónde |
| --- | --- | --- | --- |
| 1 | Repositorio con ramas `feature/*` y fusiones a `main` | Publicado | <https://github.com/N1x0321/rawg-games-app> |
| 1 | Tablero GitHub Project | Creado y público | <https://github.com/users/N1x0321/projects/1> |
| 2 | Carpeta `openspec/` con la seguridad en spec, diseño y tareas | Publicada; tarea de seguridad 3 sin marcar | <https://github.com/N1x0321/rawg-games-app/tree/main/openspec> |
| 3 | URL pública de la aplicación | **Parcial:** demostración con juegos inventados, sin datos de RAWG | <https://n1x0321.github.io/rawg-games-app/> |
| 4 | Informe de decisión | Borrador; falta verificar producción | [informe-decision.md](informe-decision.md) |

Historial de ramas y fusiones: <https://github.com/N1x0321/rawg-games-app/network>

## Pasos que faltan

### A. Clave de RAWG (tareas 1.5 y 5.3)

1. Consigue la clave en <https://rawg.io/apidocs>.
2. Pégala en el archivo local `.env`, después de `RAWG_API_KEY=`.
3. Ejecuta `npm run dev` y comprueba que se cargan juegos.
4. En F12 → *Network*, revisa que `/api/games` no contiene la clave.
5. Ejecuta `npm run build`, `npm run security:check` y `npm audit`; anota el resultado en
   [auditoria.md](auditoria.md) y marca las tareas.

### B. Tablero Kanban (tarea 5.5, hecha)

El tablero «RAWG Games App - Kanban» está enlazado al repositorio, con estas tarjetas:

| Tarjeta | Columna |
| --- | --- |
| API segura (`feature/api-security`) | Review / Testing |
| Tarjetas (`feature/game-cards`) | Done |
| Búsqueda y filtros (`feature/search-filters`) | Done |
| Ficha de detalle (`feature/game-detail`) | Done |
| Auditoría de seguridad (`feature/security-audit`) | Review / Testing |
| Despliegue en Vercel | To Do |

Es público: cualquiera puede verlo con el enlace.
Mueve cada tarjeta cuando completes su verificación.

### Demostración en GitHub Pages (tarea 5.7, hecha)

GitHub Actions publica <https://n1x0321.github.io/rawg-games-app/> en cada cambio de `main`. No usa clave ni llama a RAWG. Al recargar una ficha
la página funciona, aunque GitHub la sirve con estado HTTP 404 (limitación de Pages con rutas de una sola página).

### C. Despliegue con datos reales (tareas 5.2 y 5.6, pendiente)

Estado a 1 de diciembre de 2026: el proyecto `rawg-games-app` existe en Vercel (equipo Nsound, plan Hobby), conectado
a la rama `main` y con `RAWG_API_KEY` guardada allí. El primer despliegue aún no se ha comprobado: Vercel pidió
verificar el correo de la cuenta. Hasta verlo funcionar, las tareas 5.2 y 5.6 siguen sin marcar.

1. Entra en <https://vercel.com/new> con tu cuenta de GitHub.
2. Importa `N1x0321/rawg-games-app`.
3. Antes de pulsar *Deploy*, añade la variable de entorno `RAWG_API_KEY`.
4. Despliega y copia la URL pública en este archivo y en el `README.md`.
5. Verifica: cargan los juegos, recargar una ficha funciona, las cabeceras de seguridad aparecen y la clave no
   se ve en F12.
6. Completa la sección de verificación del [informe](informe-decision.md).
