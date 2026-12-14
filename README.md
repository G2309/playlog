# Playlog

Diario personal de juegos terminados, jugando y abandonados. Sitio estático en Astro, publicado en GitHub Pages.

## Uso

1. Clona este repositorio.
2. Corre `npm install`.
3. Corre `npm run dev` para ver el sitio en local.
4. Edita `games.json` con tus juegos; `games.example.json` muestra el formato.
5. Corre `npm run export` para generar `dist/`.
6. Haz push a `main`: el workflow `.github/workflows/deploy.yml` compila y publica en `https://g2309.github.io/playlog/`.

## Personalizar

- `src/config.js`: título, autor, descripción, URL y ruta base.
- `src/styles/themes.css`: colores de los temas claro y oscuro.
- `src/styles/custom.css`: ajustes propios sin tocar la lógica.

Si cambias el nombre del repositorio, actualiza `site` y `base` en `src/config.js`.
