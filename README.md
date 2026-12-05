# Dev Wrapped

Un resumen anual al estilo *Wrapped* pero para developers: commits, lenguajes, repos, rachas y tu "personalidad dev", con una intro animada y una imagen resumen descargable.

> MVP · Vanilla JS + Vite + GSAP · fondo WebGL propio (sin dependencias) · ES / EN · responsive

_English summary at the bottom._

## Empezar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera /dist (estático, base relativa)
npm run preview    # sirve /dist
npm run validate:data
```

`/dist` se puede subir tal cual a GitHub Pages, Netlify, Vercel o cualquier hosting estático.

## Flujo

1. **Intro**: loader 0→100 %, marca brillante `</>` y título sobre un gradiente iridiscente animado (se puede saltar con un toque, Enter o Esc).
2. **Usuario**: vista con campo de GitHub. Si se deja vacío se usa `config.data.defaultUsername`. En el MVP (`lockToDefault: true`) siempre se carga el JSON configurado.
3. **Historias**: barras de progreso, avance automático, toca izquierda/derecha, desliza, flechas del teclado, mantén presionado para pausar, espacio para pausar.
   `opening → commits → languages → repos → activity → streak → personality → summary`
4. **Compartir**: genera una imagen PNG 1080×1920 en canvas, la muestra en un modal y permite descargarla.

## Dónde cambiar cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Datos del perfil | `public/data/profiles/default.json` ([esquema](docs/DATA_SCHEMA.md)) |
| Usuario por defecto, proveedor de datos, tiempos, orden de slides, colores, escenas del fondo | `src/config/app.config.js` |
| Textos (ES / EN) | `src/i18n/locales/es.json`, `en.json` |
| Reglas de personalidad | `src/config/personalities.js` |
| Diseño de la imagen para compartir | `src/share/renderSummary.js` |
| Cada slide | `src/slides/*.js` |

### Agregar un idioma
1. Copia `src/i18n/locales/en.json` a `xx.json` y traduce.
2. Regístralo en `src/i18n/index.js` (`dictionaries`) y en `config.i18n.supportedLocales`.

### Agregar una slide
Crea `src/slides/mi-slide.js` exportando `{ id, scene, accent, teaser, build(data), animate(content, timeline) }`, regístrala en `src/slides/index.js` y añade su `id` a `config.story.slides`.

## Arquitectura

```
src/
  config/        app.config.js (todo lo configurable), personalities.js
  i18n/          t(), cambio de idioma, locales/*.json
  data/          getProfile() → provider → normalizeProfile()
    providers/   static.js (JSON) · github.js (pendiente)
  gl/            fondo WebGL (shader de ondas iridiscentes y anillos)
  core/          parallax (puntero / inclinación)
  views/         intro, setup (usuario), story (reproductor)
  slides/        una card por archivo
  share/         render de la imagen (canvas) + modal
  styles/        CSS por vista, tokens en base.css
public/data/     schema.json + profiles/*.json
```

**Capa de datos**: la UI solo llama a `getProfile(username)`. Para pasar a la API de GitHub basta con implementar `src/data/providers/github.js` devolviendo el mismo formato del JSON y cambiar `config.data.provider = 'github'`.

**Efectos**: el fondo es un shader WebGL propio (con fallback CSS si no hay WebGL), las tarjetas usan glassmorphism (`backdrop-filter`), hay parallax con el puntero/giroscopio y grano de película para el look vintage. Se respeta `prefers-reduced-motion`.

## Notas

- El diseño es original e inspirado en el concepto de los resúmenes anuales; no usa logos ni marcas de terceros.
- El avatar se carga con CORS para poder dibujarlo en la imagen. Si falla, se usan iniciales.

---

## English

Dev Wrapped is a Wrapped-style yearly recap for developers built from a GitHub profile. Data comes from a JSON file (`public/data/profiles/default.json`, schema in `docs/DATA_SCHEMA.md`); a GitHub API provider can be plugged in later via `src/data/providers/github.js`. All copy lives in `src/i18n/locales`, all settings in `src/config/app.config.js`. Run `npm install && npm run dev`.

Licensed under MIT.
