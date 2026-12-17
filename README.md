# Playlog

Catálogo personal de juegos terminados, jugando y abandonados. Sitio estático en Astro, publicado en GitHub Pages.

## Uso

1. Clona este repositorio.
2. Corre `npm install`.
3. Copia `games.example.json` a `games.json` y edita tus juegos.
4. Corre `npm run dev` para ver el sitio en local.
5. Corre `npm run export` para generar `dist/`.
6. Haz push a `main`: el workflow `.github/workflows/deploy.yml` compila y publica en `https://g2309.github.io/playlog/`.

Para exportar la plantilla vacía, deja `games.json` como `[]`.

## Datos

Cada juego lleva `id`, `title`, `platform`, `status`, `year`, `hours`, `hoursEstimated`, `rating`, `comment`, `cover` y `screenshots`. El `id` se usa como URL: sin espacios ni acentos, único por juego. Las horas se pueden ajustar desde la ficha del juego y se guardan en el navegador.

Las portadas y capturas optimizadas van en `src/assets/` y se referencian por su ruta relativa. Los archivos en `public/` se sirven sin optimizar.

## Personalizar

- `src/config.js`: título, autor, descripción, URL y ruta base.
- `src/styles/themes.css`: toda la paleta en variables CSS para los temas claro y oscuro.
- `src/styles/custom.css`: ajustes propios sin tocar la lógica.
- `DESIGN.md`: referencia de diseño seguida para la interfaz.

El enlace al recap aparece solo en diciembre; cambia el año en la URL `/recap/2026/`.
