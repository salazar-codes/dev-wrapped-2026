<p align="center">
  <img src="docs/banner.jpg" alt="Dev Wrapped 2026" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript ES2022" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white" alt="Vite 8.4" />
  <img src="https://img.shields.io/badge/GSAP-3.15-0AE448?logo=greensock&logoColor=black" alt="GSAP 3.15" />
  <img src="https://img.shields.io/badge/WebGL-990000?logo=webgl&logoColor=white" alt="WebGL" />
  <img src="https://img.shields.io/badge/Node.js-%E2%89%A520-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 20+" />
</p>

<p align="center">
  <a href="https://github.com/salazar-codes/dev-wrapped-2026/actions/workflows/deploy.yml"><img src="https://github.com/salazar-codes/dev-wrapped-2026/actions/workflows/deploy.yml/badge.svg" alt="Deploy" /></a>
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License" />
  <img src="https://img.shields.io/badge/i18n-ES%20%7C%20EN-c9f45b" alt="ES | EN" />
  <img src="https://img.shields.io/badge/uso-educativo-ff7a6b" alt="Uso educativo" />
</p>

<h1 align="center">Dev Wrapped 2026</h1>

Un resumen anual al estilo *Wrapped* pero para developers: commits, lenguajes, repos, rachas y tu "personalidad dev", con una intro animada y una imagen resumen descargable.

> MVP · Vanilla JS + Vite + GSAP · fondo WebGL propio (sin dependencias) · ES / EN · responsive

_English summary at the bottom._

> Prueba el sitio desde aquí: https://salazar-codes.github.io/dev-wrapped-2026/

## Crea tu propio Wrapped paso a paso

¿Es tu primera vez con un proyecto así? Sigue estos pasos en orden. No necesitas saber JavaScript.

### 0. Lo que necesitas

- Una cuenta de [GitHub](https://github.com/).
- [Git](https://git-scm.com/downloads) instalado. Compruébalo con `git --version`.
- [Node.js](https://nodejs.org/) **20 o superior** (descarga la versión LTS). Compruébalo con `node -v`.
- Un editor de código, por ejemplo [VS Code](https://code.visualstudio.com/).

### 1. Haz tu copia (fork)

Arriba a la derecha de este repositorio, pulsa **Fork → Create fork**. Tendrás una copia en `github.com/<tu-usuario>/dev-wrapped-2026`.

### 2. Descárgala a tu computadora

```bash
git clone https://github.com/<tu-usuario>/dev-wrapped-2026.git
cd dev-wrapped-2026
npm install
```

### 3. Dile a la app cuál es tu usuario

Crea tu archivo de configuración local copiando el ejemplo:

```bash
cp .env.example .env.local      # en Windows (cmd): copy .env.example .env.local
```

Ábrelo y reemplaza el valor por tu usuario de GitHub:

```
VITE_WRAPPED_USER=tu-usuario
```

> `.env.local` es solo tuyo: está en `.gitignore` y nunca se sube.

### 4. Genera tus datos

```bash
npm run generate -- tu-usuario
```

Si todo sale bien verás algo como `✔ Saved .../public/data/profiles/tu-usuario.json`. Ese archivo tampoco se sube al repo.

### 5. Míralo en tu navegador

```bash
npm run dev
```

Abre http://localhost:5173. Para detenerlo, pulsa `Ctrl + C` en la terminal.

### 6. Publícalo gratis en GitHub Pages

1. Sube tus cambios si hiciste alguno (`git add .`, `git commit -m "mi wrapped"`, `git push`).
2. En tu fork, ve a **Settings → Pages → Build and deployment → Source** y elige **GitHub Actions**.
3. En **Settings → Secrets and variables → Actions → Variables → New repository variable**, crea `WRAPPED_USER` con tu usuario.
4. Abre la pestaña **Actions**. En los forks, GitHub las trae apagadas: pulsa **"I understand my workflows, go ahead and enable them"**.
5. Elige **Deploy to GitHub Pages → Run workflow**. En 1 o 2 minutos tu sitio estará en `https://<tu-usuario>.github.io/dev-wrapped-2026/`.

### Problemas frecuentes

| Problema | Solución |
|---|---|
| Sigo viendo el perfil de *octocat* | Revisa que el archivo se llame exactamente `.env.local`, que exista `public/data/profiles/<tu-usuario>.json` y reinicia `npm run dev`. |
| `npm run generate` dice `403` o `rate limit` | GitHub limita las consultas sin token. Espera una hora o usa un token personal (ver abajo, opción A). |
| `fetch is not defined` o errores raros de sintaxis | Tu Node es antiguo. Instala la versión LTS y vuelve a correr `npm install`. |
| No aparece el workflow en Actions | Activa las Actions del fork (paso 6.4). |
| El sitio publicado muestra *octocat* | Falta la variable `WRAPPED_USER` (paso 6.3). Créala y vuelve a ejecutar el workflow. |

## Comandos

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera /dist (estático, base relativa)
npm run preview    # sirve /dist
npm run validate:data
```

`/dist` se puede subir tal cual a GitHub Pages, Netlify, Vercel o cualquier hosting estático.

## Usa tu propio perfil

El repo solo trae un perfil **demo** (`public/data/profiles/default.json`). Tu JSON se genera en tu máquina y **no se sube** (está en `.gitignore`).

### Opción A · Script automático (recomendado)

```bash
cp .env.example .env.local                # y pon VITE_WRAPPED_USER=tu-usuario
npm run generate -- tu-usuario            # crea public/data/profiles/tu-usuario.json
npm run dev
```

`scripts/generate-profile.js` lee tus datos **públicos** de GitHub y arma el JSON por ti: perfil, repos, lenguajes
(bytes de los repos con actividad en el año), contribuciones diarias (total, meses, días, racha), hora de tus commits
y PRs/issues. Opcional: `GITHUB_TOKEN=ghp_xxx npm run generate -- tu-usuario` para tener más límite de peticiones,
o `npm run generate -- tu-usuario 2025` para otro año.

> "Contribuciones" es el número del calendario de GitHub (commits + PRs + issues…). La hora pico sale solo de commits públicos.

### Opción B · Con una IA

Copia este prompt en tu asistente favorito (con acceso a la web) y guarda la respuesta como `public/data/profiles/<tu-usuario>.json`:

<details>
<summary>Ver prompt</summary>

```text
Analiza el perfil público de GitHub https://github.com/<TU-USUARIO> para el año <AÑO>
y devuélveme SOLO un JSON válido que cumpla el esquema de public/data/schema.json de este repo
(toma como referencia public/data/profiles/default.json).

Reglas:
- commits.total = contribuciones del año en el calendario de GitHub; byMonth = 12 valores (ene→dic).
- activity.byWeekday = 7 valores, índice 0 = domingo. activity.byHour = 24 valores (hora local de los commits).
- languages = % de bytes de los repos con actividad en el año, con el color de GitHub Linguist.
- topRepos = 5 repos propios (no forks) ordenados por estrellas.
- streak.longest = días seguidos con contribuciones (con fechas start/end); activeDays = días con al menos una.
- Si un dato no se puede obtener, usa 0 o null. No inventes valores.
- personality.override = null.
```
</details>

### Opción C · A mano

Copia `default.json`, renómbralo a `<tu-usuario>.json` y llénalo siguiendo [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md).
Revisa el resultado con `npm run validate:data`.

**¿Qué perfil muestra la app?** Busca `profiles/<VITE_WRAPPED_USER>.json`; si no existe, muestra el demo.

## Modo dinámico (cualquier usuario)

Por defecto `config.data.provider = 'hybrid'`:

- **Input vacío** (o el usuario por defecto) → se carga el JSON de `public/data/profiles/` con datos exactos (calendario de contribuciones).
- **Cualquier otro usuario** → se consulta **en vivo** la API pública de GitHub desde el navegador del visitante (`src/data/providers/github.js`).

Detalles del modo en vivo:

- **Sin costo ni backend:** no usa tokens ni keys. El límite (60 consultas/hora por IP) es de **cada visitante**, no tuyo. Un Wrapped usa ~8 consultas y se guarda en caché (`localStorage`, 1 hora).
- **Datos aproximados:** desde el navegador no se puede leer el calendario de contribuciones, así que se calcula con los **commits públicos** del año (hasta 300 para horas, días y racha). Los lenguajes se estiman por tamaño de repo.
- **Errores controlados:** usuario inválido, usuario que no existe, límite de GitHub alcanzado, sin actividad pública en el año o sin conexión. En casi todos se ofrece "Ver perfil destacado".

Para usar solo JSON (sin consultas en vivo) pon `provider: 'static'`; para siempre en vivo, `'github'`.

## Desplegar en GitHub Pages

1. Sube el repo a GitHub (rama `main`).
2. **Settings → Pages → Source: GitHub Actions**.
3. **Settings → Secrets and variables → Actions → Variables → New variable**: `WRAPPED_USER` = tu usuario.
4. Haz push (o ejecuta el workflow desde **Actions**).

El workflow `.github/workflows/deploy.yml` genera tu JSON **durante el build** (no queda en el repo), valida, compila y
publica en `https://<usuario>.github.io/<repo>/`. También corre cada lunes para refrescar tus datos.
Si alguien hace fork sin definir `WRAPPED_USER`, su sitio muestra el demo.

## Flujo

1. **Intro**: loader 0→100 %, marca brillante `</>` y título sobre un gradiente iridiscente animado (se puede saltar con un toque, Enter o Esc).
2. **Usuario**: vista con campo de GitHub. Si se deja vacío se usa `config.data.defaultUsername`. En el MVP (`lockToDefault: true`) siempre se carga el JSON configurado.
3. **Historias**: barras de progreso, avance automático, toca izquierda/derecha, desliza, flechas del teclado, mantén presionado para pausar, espacio para pausar.
   `opening → commits → languages → repos → activity → streak → personality → summary`
4. **Compartir**: genera una imagen PNG 1080×1920 en canvas, la muestra en un modal y permite descargarla.

## Dónde cambiar cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Datos del perfil | `npm run generate -- <usuario>` o `public/data/profiles/<usuario>.json` ([esquema](docs/DATA_SCHEMA.md)) |
| Perfil que se muestra | `.env.local` → `VITE_WRAPPED_USER` |
| Usuario por defecto, proveedor de datos, tiempos, orden de slides, colores, escenas del fondo | `src/config/app.config.js` |
| Link al repo (ícono de GitHub) y crédito del footer ("by …") | `src/config/app.config.js` → `brand.repoUrl`, `brand.credit` |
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

## Tecnologías y librerías

| Librería | Uso en el proyecto | Licencia |
|---|---|---|
| [Vite](https://vitejs.dev/) | Servidor de desarrollo y build (dev dependency) | MIT |
| [GSAP](https://gsap.com/) | Animaciones: intro, transiciones de historias, contadores | [Licencia estándar de GSAP](https://gsap.com/standard-license/) (gratuita, incluso para uso comercial) |
| [@fontsource-variable/archivo](https://fontsource.org/fonts/archivo) | Tipografía Archivo (títulos condensados y texto) | Paquete MIT · fuente SIL OFL 1.1 |
| [@fontsource-variable/unbounded](https://fontsource.org/fonts/unbounded) | Tipografía Unbounded (números y títulos) | Paquete MIT · fuente SIL OFL 1.1 |

Sin librerías externas también se usan:

- **WebGL** nativo del navegador para el fondo animado (shader propio en `src/gl/`).
- **Canvas 2D** para generar la imagen PNG para compartir.
- **API REST pública de GitHub** y la página pública de contribuciones, solo desde `scripts/generate-profile.js` (Node 18+ con `fetch` nativo).
- **GitHub Actions** (`actions/checkout`, `actions/setup-node`, `actions/upload-pages-artifact`, `actions/deploy-pages`) para el despliegue.

## Aviso legal / Disclaimer

- **Proyecto educativo y sin fines de lucro.** Dev Wrapped es un proyecto personal de código abierto creado para aprender y experimentar con animaciones, WebGL y datos públicos. No se vende, no tiene publicidad y no busca generar ingresos.
- **Inspirado en Spotify Wrapped.** La idea y el formato de "resumen anual en historias" están inspirados en *Spotify Wrapped*. Este proyecto **no está afiliado, patrocinado ni respaldado por Spotify AB**. Spotify y Spotify Wrapped son marcas registradas de Spotify AB. No se usan logos, tipografías, música ni otros recursos de Spotify: el diseño, la marca `</>` y los gráficos son originales.
- **No afiliado a GitHub.** GitHub y el logo de Octocat son marcas de GitHub, Inc. Los datos se obtienen únicamente de información **pública** de los perfiles; el proyecto no accede a datos privados ni los almacena en servidores propios.
- **Datos de terceros.** Si generas el Wrapped de otra persona, respeta su privacidad y los [Términos de servicio de GitHub](https://docs.github.com/es/site-policy/github-terms/github-terms-of-service). Las métricas son aproximadas y pueden no coincidir exactamente con las de GitHub.
- **Sin garantías.** El software se ofrece "tal cual", sin garantías de ningún tipo, según la licencia MIT.

## English

Dev Wrapped is a Wrapped-style yearly recap for developers built from a GitHub profile. Only a demo profile is committed. Generate yours with `npm run generate -- <user>` and set `VITE_WRAPPED_USER` in `.env.local` (schema in `docs/DATA_SCHEMA.md`); for GitHub Pages set the `WRAPPED_USER` repo variable; a GitHub API provider can be plugged in later via `src/data/providers/github.js`. All copy lives in `src/i18n/locales`, all settings in `src/config/app.config.js`. Run `npm install && npm run dev`.

Licensed under MIT. Educational, non-commercial project inspired by Spotify Wrapped; not affiliated with or endorsed by Spotify AB or GitHub, Inc. All trademarks belong to their respective owners.
