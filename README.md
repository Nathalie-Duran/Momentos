# Momentos

Web de los 32 relatos de Lisette Durán Gadea. Incluye la portada, la sinopsis, la muestra oficial del primer relato, enlaces de compra a Amazon España y un editor de dedicatorias.

## Ejecutar

Con Node.js 22.13 o posterior, ejecuta `npm start` y abre `http://localhost:3000`. No hay dependencias externas. El puerto se configura con `PORT`.

## Medición del embudo

El servidor agrega por fecha, canal de entrada y acción las visitas, las aperturas de la muestra y los clics hacia Amazon. Usa enlaces con `?utm_source=instagram`, `?utm_source=linkedin` o `?utm_source=whatsapp`. Ejecuta `npm run metricas` en el servidor para leer los totales. El volumen persistente se indica con `DATA_DIR`; por defecto se usa la carpeta local `data`. Para conservar el histórico entre despliegues, configura almacenamiento persistente en el alojamiento.

Los pedidos se consultan en la cuenta de ventas de la autora. El texto de las dedicatorias se edita en el navegador y no se envía al servidor. El sitio puede abrirse en un servidor estático para revisar su aspecto; los contadores se activan cuando se sirve con Node.js.

[Ver el libro en Amazon España](https://www.amazon.es/dp/B0GVQY5QK1)
