# Punto Político

Web responsive para un periódico digital de actualidad política española. Incluye portada, navegación por secciones, calendario/hemeroteca y agregación de titulares mediante fuentes RSS.

## Requisitos
- Node.js 18 o superior
- Conexión a Internet para consultar las fuentes RSS

## Ejecutar en tu ordenador
1. Descomprime el ZIP.
2. Abre una terminal en la carpeta del proyecto.
3. Ejecuta `npm install`.
4. Copia `.env.example` a `.env` y cambia `ADMIN_TOKEN`.
5. Ejecuta `npm start`.
6. Abre http://localhost:3000

## Publicar en Internet
Sube la carpeta a un servicio que permita ejecutar aplicaciones Node.js de forma persistente (por ejemplo, Render, Railway o un VPS). Configura `PORT` y `ADMIN_TOKEN` como variables de entorno. Añade un dominio y HTTPS desde el proveedor.

## Noticias y calendario
- El servidor consulta las fuentes RSS al arrancar y después cada 30 minutos.
- La fecha del calendario filtra por fecha de publicación de los artículos que el servidor conserva en memoria.
- Para un archivo histórico persistente, portada editorial y selección de destacados se recomienda añadir una base de datos.
- Los feeds de ejemplo pueden cambiar, limitar el acceso o dejar de funcionar. Revisa permisos, términos y disponibilidad de cada fuente antes de publicarla.
- Los titulares y extractos pertenecen a los medios enlazados. Esta plantilla no reproduce artículos completos ni verifica automáticamente la exactitud de las noticias.

## Panel editorial (API)
La plantilla deja preparado un endpoint protegido para seleccionar hasta cinco IDs como destacados por fecha:
`POST /api/featured` con cabecera `Authorization: Bearer TU_ADMIN_TOKEN` y JSON `{ "date": "2026-12-07", "ids": ["id-articulo"] }`.

La ruta de actualización manual es `POST /api/refresh` con la misma cabecera. No hay un panel gráfico de administración en esta versión.
