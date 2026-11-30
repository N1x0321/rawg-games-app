# Entrega

Estado a 30 de noviembre de 2026.

## Entregables

| # | Entregable | Estado | Dónde |
| --- | --- | --- | --- |
| 1 | Repositorio con ramas `feature/*` y fusiones a `main` | Publicado | <https://github.com/N1x0321/rawg-games-app> |
| 1 | Tablero GitHub Project | **Pendiente** | — |
| 2 | Carpeta `openspec/` con la seguridad en spec, diseño y tareas | Publicada; tarea de seguridad 3 sin marcar | <https://github.com/N1x0321/rawg-games-app/tree/main/openspec> |
| 3 | URL pública de la aplicación | **Pendiente** | — |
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

### B. Tablero Kanban (tarea 5.5)

1. Concede el permiso: `gh auth refresh -s project`.
2. En la pestaña *Projects* del repositorio, crea un proyecto de tipo *Board*.
3. Deja las columnas `To Do`, `In Progress`, `Review / Testing` y `Done`.
4. Añade una tarjeta por módulo y colócala según su estado real:

| Tarjeta | Columna actual |
| --- | --- |
| API segura (`feature/api-security`) | Review / Testing |
| Tarjetas (`feature/game-cards`) | Done |
| Búsqueda y filtros (`feature/search-filters`) | Done |
| Ficha de detalle (`feature/game-detail`) | Done |
| Auditoría de seguridad | Review / Testing |
| Despliegue en Vercel | To Do |

### C. Despliegue (tareas 5.2 y 5.6)

1. Entra en <https://vercel.com/new> con tu cuenta de GitHub.
2. Importa `N1x0321/rawg-games-app`.
3. Antes de pulsar *Deploy*, añade la variable de entorno `RAWG_API_KEY`.
4. Despliega y copia la URL pública en este archivo y en el `README.md`.
5. Verifica: cargan los juegos, recargar una ficha funciona, las cabeceras de seguridad aparecen y la clave no
   se ve en F12.
6. Completa la sección de verificación del [informe](informe-decision.md).
