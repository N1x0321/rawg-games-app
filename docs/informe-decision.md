# Informe de decisión

> Borrador preparado con el asistente de IA. Revísalo y adáptalo con tus palabras antes de entregarlo.
> Las condiciones de los planes se consultaron el 30 de noviembre de 2026 y pueden cambiar.

## Comparativa de plataformas

| Plataforma | Alojamiento ideal | ¿Backend o serverless para ocultar claves? | Plan gratuito | Cuándo elegirla |
| --- | --- | --- | --- | --- |
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Sitios estáticos | No | Sí, en repositorios públicos. Sitio de hasta 1 GB y 100 GB al mes (límite orientativo). | Documentación, portafolios o webs sin secretos. |
| [Vercel](https://vercel.com/docs/plans/hobby) | Frontend (React, Vite, Next.js) y funciones | Sí | Hobby, solo para uso personal no comercial; incluye funciones y 100 GB de transferencia. | Un frontend que necesita unas pocas funciones, como este. |
| [Railway](https://docs.railway.com/pricing/plans) | Servidores, contenedores y bases de datos | Sí | Prueba con 5 $ una sola vez (30 días); después, plan Free con 1 $ de uso al mes. Hobby: 5 $/mes. | Un backend permanente con base de datos. |
| [Netlify](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) | Sitios estáticos y Netlify Functions | Sí | 300 créditos al mes; al agotarse, el proyecto se pausa hasta el mes siguiente. | Alternativa equivalente a Vercel para frontend con funciones. |
| [Render](https://render.com/docs/free) | Estáticos, servicios web y bases de datos | Sí | Estáticos gratis; los servicios web gratuitos se duermen tras 15 minutos sin tráfico (750 horas al mes). | Un servidor Node o Python propio sin coste, si se tolera el arranque en frío. |

## 1. ¿Qué plataforma elegí y por qué descarté las otras?

**Vercel.** El proyecto es un frontend de Vite más cuatro funciones pequeñas que ocultan la clave.
Vercel sirve ambas cosas desde el mismo repositorio y dominio (sin configurar CORS), guarda la variable de
entorno en su panel y publica en cada fusión a `main`.

**Estado:** Vercel es la elección para datos reales, pero ese despliegue está **pendiente**. En GitHub Pages hay
publicada una [demostración con juegos inventados](https://n1x0321.github.io/rawg-games-app/), que confirma el límite: Pages no ejecuta el proxy.

| Descartada | Motivo |
| --- | --- |
| GitHub Pages | No ejecuta código de servidor: la clave tendría que ir en el navegador. |
| Netlify | Es válida y la más parecida. Habría que adaptar las funciones a su formato, y su plan gratuito funciona con créditos que, al agotarse, pausan el proyecto. |
| Render | Un servicio web gratuito se duerme tras 15 minutos: la primera visita sería lenta. No necesito un servidor permanente. |
| Railway | Está orientado a servicios permanentes; su crédito gratuito es limitado. |

Límite asumido: el plan Hobby de Vercel no permite uso comercial.

## 2. ¿Cómo protegí la `API_KEY` y qué se ve en producción con F12?

**En el repositorio**

- `.gitignore` bloquea `.env` desde el primer commit; `.env.example` está vacío.
- La variable no usa el prefijo `VITE_`, así que Vite no la incrusta en el JavaScript.
- `npm run security:check` busca la clave en archivos, historial y compilado.

**En el navegador**

- Las peticiones van a `/api/...` del propio dominio; la llamada a RAWG la hace la función en el servidor.
- La función reconstruye la respuesta campo a campo y no reenvía `next` ni `previous`.
- Se ven los datos de los juegos, los parámetros de búsqueda y la existencia del proxy. No se ve la clave.
- Límite conocido: el proxy es público, así que otra persona podría usarlo y gastar la cuota. Lo reducen la
  validación de parámetros y la caché de 5 minutos; no hay límite por IP.

**Estado de la verificación**

- [x] En local, con RAWG simulado: la clave no aparece en las respuestas ni en el compilado.
- [ ] En local, con la clave real (tarea 1.5).
- [ ] En producción, con F12 → *Network* (tarea 5.6). **No verificado:** no hay despliegue. Lo descrito para
  producción es el comportamiento previsto por el diseño.

## 3. ¿Qué fallo de seguridad evité al incluir la seguridad en OpenSpec antes de programar?

La fuga de la clave **a través de la propia respuesta de la API**. Ocultar la clave en un proxy no basta si
este reenvía el JSON de RAWG tal cual: los enlaces de paginación (`next`, `previous`) son direcciones de la
API que pueden incluir `key=...`. Al escribir el escenario «Enlaces de paginación de RAWG» en la spec antes
de programar, el proxy nació reconstruyendo la respuesta y con una prueba que falla si la clave aparece.

> Confirmar con la clave real que RAWG incluye la clave en `next` antes de presentarlo como observado.

También quedó fijado de antemano que el contenido externo se pinta como texto (se usa `description_raw`, sin
`dangerouslySetInnerHTML`) y que los enlaces `javascript:` se descartan, lo que evita XSS.
