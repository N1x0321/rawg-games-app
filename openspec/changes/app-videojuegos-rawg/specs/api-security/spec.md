# Spec Delta

## Purpose

Define cómo la aplicación obtiene datos de RAWG sin exponer la clave privada, validando entradas y comunicando los errores de forma segura. Los requisitos que empiezan por «Seguridad» forman el bloque obligatorio de seguridad.

## ADDED Requirements

### Requirement: Seguridad - Gestión de secretos
La clave de RAWG MUST leerse de la variable de entorno `RAWG_API_KEY` y MUST NOT aparecer en el código fuente ni en el historial de Git. El repositorio MUST ignorar `.env` y sus variantes, e incluir `.env.example` con la variable vacía.

#### Scenario: Archivo de entorno local ignorado
- **WHEN** existe un `.env` con la clave real y se ejecuta `git status`
- **THEN** `.env` no aparece como archivo versionable
- **AND** `.env.example` sí está versionado y no contiene ningún valor

#### Scenario: Auditoría antes de publicar
- **WHEN** se ejecuta la auditoría de seguridad con una clave configurada
- **THEN** la clave no se encuentra en archivos versionados, en el historial de Git ni en el compilado
- **AND** la auditoría falla si la encuentra, sin imprimir su valor

### Requirement: Seguridad - Prevención de XSS
Los nombres, descripciones y demás textos de la API externa MUST pintarse como texto o con el renderizado seguro de componentes. La aplicación MUST NOT usar `innerHTML` ni equivalentes sin sanitizar.

#### Scenario: Texto externo con marcado
- **WHEN** RAWG entrega un nombre o una descripción con etiquetas HTML o scripts
- **THEN** se muestran como texto y no se ejecutan

#### Scenario: Revisión del código
- **WHEN** se ejecuta la auditoría de seguridad
- **THEN** falla si el código del navegador inserta HTML sin escapar

### Requirement: Seguridad - Arquitectura con proxy
El navegador MUST comunicarse solo con el proxy `/api` de la aplicación para obtener datos. Ninguna URL, cabecera, cuerpo de respuesta ni archivo JavaScript entregado al navegador MUST contener la clave.

#### Scenario: Inspección en las DevTools
- **WHEN** una persona usuaria navega por la aplicación con la pestaña Network abierta
- **THEN** las peticiones de datos van a `/api/...` del mismo origen
- **AND** ni las URLs, ni las cabeceras, ni las respuestas contienen la clave

#### Scenario: Enlaces de paginación de RAWG
- **WHEN** RAWG responde con URLs de paginación que incluyen la clave
- **THEN** el proxy no las reenvía y solo indica si existe una página siguiente

### Requirement: El proxy solo admite peticiones previstas
El proxy MUST aceptar únicamente el método GET, sus rutas definidas y parámetros validados, y MUST NOT permitir elegir el servidor ni la ruta de destino. Los parámetros no previstos MUST ignorarse.

#### Scenario: Parámetro inválido
- **WHEN** se pide una página no numérica o fuera de rango, un texto de más de 100 caracteres o un identificador con caracteres no permitidos
- **THEN** el proxy responde 400 sin llamar a RAWG

#### Scenario: Intento de sustituir la clave
- **WHEN** la petición incluye un parámetro `key` o `page_size` propio
- **THEN** el proxy lo ignora y usa sus propios valores

#### Scenario: Método no permitido
- **WHEN** se envía una petición POST, PUT o DELETE
- **THEN** el proxy responde 405

### Requirement: Errores de RAWG manejados sin filtrar información
El sistema MUST traducir los fallos de RAWG a un error con código propio y mensaje comprensible, y MUST NOT reenviar al navegador ni escribir en registros la URL con la clave, el cuerpo del error externo o trazas internas.

#### Scenario: Clave ausente o rechazada (401)
- **WHEN** falta `RAWG_API_KEY` o RAWG responde 401 o 403
- **THEN** la interfaz informa de que el servicio no está disponible, sin detalles de la clave

#### Scenario: Límite de peticiones (429)
- **WHEN** RAWG responde 429
- **THEN** el proxy responde 429 y la interfaz pide esperar antes de reintentar

#### Scenario: RAWG lento o caído
- **WHEN** RAWG no responde en 8 segundos o devuelve un error 5xx
- **THEN** la interfaz muestra el error con la opción de reintentar

### Requirement: Resultados paginados
Los listados MUST entregarse en páginas de 20 juegos con navegación a la página anterior y siguiente.

#### Scenario: Cambio de página
- **WHEN** la persona usuaria pulsa "Siguiente"
- **THEN** se muestran los siguientes juegos y la dirección refleja el número de página

#### Scenario: Última página
- **WHEN** no existen más resultados
- **THEN** el control "Siguiente" está deshabilitado

### Requirement: Seguridad - Demostración estática sin clave
Una publicación sin servidor MUST usar datos inventados, avisarlo de forma visible y MUST NOT incluir la clave ni llamar a RAWG.

#### Scenario: Visita a la demostración
- **WHEN** se abre la demostración publicada
- **THEN** un aviso indica que los juegos son inventados
- **AND** no se realiza ninguna petición a RAWG ni a un proxy
