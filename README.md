# Playlog

Catálogo personal de juegos terminados, jugando y abandonados. Sitio estático en Astro, publicado en GitHub Pages.

## Uso

1. Clona este repositorio.
2. Corre `npm install`.
3. Corre `npm run add` para agregar un juego con un asistente de preguntas. También puedes editar `games.json` directamente; `games.example.json` muestra el formato.
4. Corre `npm run dev` para ver el sitio en local.
5. Corre `npm run export` para generar `dist/`.
6. Activa GitHub Pages en **Settings → Pages → Source: GitHub Actions** y haz push a `main`. El workflow `.github/workflows/deploy.yml` compila y publica el sitio en la URL de tu propio repositorio (`https://<usuario>.github.io/<repositorio>/`).

Para exportar la plantilla vacía, deja `games.json` como `[]`. El `id` de cada juego se usa como URL: sin espacios ni acentos, único por juego.

## Recap

El enlace al recap aparece solo en diciembre. La página `/recap/2026/` se genera con los juegos terminados en ese año, distribución por consola, gráfico por mes, nota promedio, juego del año y galería. El campo `finishedAt` (AAAA-MM-DD) indica cuándo terminaste cada juego; si no existe, se usa `year`.

## Metadatos

Copia las variables de `.env.example` a tu entorno y corre `npm run metadata`. El script consulta IGDB, TheGamesDB y SteamGridDB, y guarda `metadata.json` con título canónico, géneros, portadas y confianza. Ninguna key se escribe en el repo y ninguna llamada ocurre desde el navegador. Si faltan credenciales, el script deja `metadata.json` vacío y el sitio sigue compilando.

Tus `titleOverride` y `coverOverride` siempre ganan sobre los metadatos; los metadatos ganan sobre los datos escritos a mano.

## Datos

Cada juego lleva `id`, `title`, `platform`, `status`, `year`, `hours`, `hoursEstimated`, `rating`, `comment`, `cover` y `screenshots`. Las horas se pueden ajustar desde la ficha del juego y se guardan en el navegador. Las portadas y capturas optimizadas van en `src/assets/`; los archivos en `public/` se sirven sin optimizar.

## Personalizar

- `src/config.js`: título, autor, descripción, URL y ruta base. Si clonas la plantilla con otro nombre de repositorio, actualiza `site` y `base` ahí.
- `src/styles/themes.css`: toda la paleta en variables CSS para los temas claro y oscuro.
- `src/styles/custom.css`: ajustes propios sin tocar la lógica.
