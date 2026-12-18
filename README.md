# Playlog

Catálogo personal de juegos terminados, jugando y abandonados. Sitio estático en Astro, publicado en GitHub Pages.

## Plantilla pública

Este repositorio es la plantilla: **no contiene datos personales**. `games.json`, `metadata.json` y `src/assets/` están en `.gitignore`, así que GitHub Pages publica un sitio vacío y quien clona arranca de 0.

1. Clona este repositorio.
2. Corre `npm install`.
3. Corre `npm run add` para agregar un juego con un asistente de preguntas. También puedes crear `games.json` a partir de `games.example.json`.
4. Corre `npm run dev` para ver el sitio en local.
5. Corre `npm run export` para generar `dist/`.
6. Activa GitHub Pages en **Settings → Pages → Source: GitHub Actions** y haz push a `main`. El workflow `.github/workflows/deploy.yml` compila y publica en la URL de tu repositorio (`https://<usuario>.github.io/<repositorio>/`).

El `id` de cada juego se usa como URL: sin espacios ni acentos, único por juego.

## Tu copia personal con un fork

1. Haz **fork** de este repositorio a tu cuenta y clona tu fork.
2. Actualiza `site` y `base` en `src/config.js` con tu usuario y nombre de repositorio.
3. Corre `npm run add` para llenar tu `games.json`. Tus datos quedan locales e ignorados por git.
4. Para publicar tu colección en **tu fork**, incluye los datos en el commit:

```bash
git add -f games.json metadata.json
git commit -m "feat: agregar mi colección"
git push origin main
```

También puedes quitar `games.json`, `metadata.json` y `src/assets/` del `.gitignore` en tu fork y hacer `git add -A` normal. Las portadas y capturas personales van en `src/assets/`; agrégalas con `-f` si quieres que se publiquen.

Así el repositorio principal sigue siendo una plantilla limpia y tu fork conserva tus juegos.

## Recap

El enlace al recap aparece solo en diciembre. La página `/recap/2026/` se genera con los juegos terminados en ese año, distribución por consola, gráfico por mes, nota promedio, juego del año y galería. El campo `finishedAt` (AAAA-MM-DD) indica cuándo terminaste cada juego; si no existe, se usa `year`.

## Metadatos

Copia las variables de `.env.example` a tu entorno y corre `npm run metadata`. El script consulta IGDB, TheGamesDB y SteamGridDB, y guarda `metadata.json` con título canónico, géneros, portadas y confianza. Ninguna key se escribe en el repo y ninguna llamada ocurre desde el navegador. Si faltan credenciales, el script deja `metadata.json` vacío y el sitio sigue compilando.

Tus `titleOverride` y `coverOverride` siempre ganan sobre los metadatos; los metadatos ganan sobre los datos escritos a mano.

## Datos

Cada juego lleva `id`, `title`, `platform`, `status`, `year`, `hours`, `hoursEstimated`, `rating`, `comment`, `cover` y `screenshots`. Las horas se pueden ajustar desde la ficha del juego y se guardan en el navegador. Las portadas y capturas optimizadas van en `src/assets/`; los archivos en `public/` se sirven sin optimizar.

## Personalizar

- `src/config.js`: título, autor, descripción, URL y ruta base. Ajusta `site` y `base` si el repositorio tiene otro nombre.
- `src/styles/themes.css`: toda la paleta en variables CSS para los temas claro y oscuro, con opciones sepia.
- `src/styles/custom.css`: ajustes propios sin tocar la lógica.
