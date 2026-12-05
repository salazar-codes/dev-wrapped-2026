# Esquema de datos del perfil

Toda la experiencia se alimenta de **un único objeto JSON** por perfil. El esquema formal está en
[`public/data/schema.json`](../public/data/schema.json) (JSON Schema 2020-12, sirve para autocompletado en VS Code).

- Archivo por defecto: `public/data/profiles/default.json`
- Valida tus datos con: `npm run validate:data`

## Ejemplo mínimo

```json
{
  "schemaVersion": 1,
  "year": 2026,
  "profile": { "username": "tu-usuario" },
  "commits": { "total": 0 },
  "languages": [],
  "topRepos": [],
  "activity": { "byWeekday": [0,0,0,0,0,0,0], "byHour": [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0] },
  "streak": { "longest": { "days": 0 } }
}
```

## Campos

| Campo | Tipo | Descripción |
|---|---|---|
| `schemaVersion` | `1` | Versión del esquema. |
| `year` | número | Año del resumen. |
| `generatedAt` | fecha `YYYY-MM-DD` | Cuándo se generaron los datos (opcional). |
| **profile** | | |
| `profile.username` | texto | **Obligatorio.** Usuario de GitHub. |
| `profile.name` | texto | Nombre visible. Si falta se usa el usuario. |
| `profile.avatarUrl` | URL o ruta | Avatar. `null` = iniciales. Debe permitir CORS (los de `avatars.githubusercontent.com` lo permiten) o estar dentro de `/public`. |
| `profile.bio`, `location` | texto | Opcionales (reservados para futuras cards). |
| `profile.followers`, `following`, `publicRepos` | número | Opcionales. |
| `profile.joinedAt` | fecha | Opcional. |
| **commits** | | |
| `commits.total` | número | Commits del año. |
| `commits.previousYearTotal` | número o `null` | Para mostrar el % de crecimiento. |
| `commits.byMonth` | 12 números | Enero → diciembre. Alimenta el gráfico de barras y "mejor mes". |
| **contributions** | | |
| `pullRequests`, `issues`, `reviews`, `reposContributedTo` | número | Mini-estadísticas de la card de commits. |
| **languages[]** | | Se ordenan por `percent` automáticamente. |
| `name` | texto | Nombre del lenguaje. |
| `percent` | 0–100 | % del código. |
| `color` | `#rrggbb` | Color de la barra (los colores de GitHub Linguist quedan bien). |
| **topRepos[]** | | Se ordenan por `stars` automáticamente. |
| `name`, `description`, `language`, `url` | texto | |
| `stars`, `forks` | número | |
| **activity** | | |
| `byWeekday` | 7 números | Commits por día. **Índice 0 = domingo** … 6 = sábado. |
| `byHour` | 24 números | Commits por hora local. Índice 0 = 00:00 … 23 = 23:00. |
| **streak** | | |
| `longest.days` | número | Racha más larga (días seguidos). |
| `longest.start`, `longest.end` | fecha | Rango de la racha. |
| `current` | número | Racha actual (reservado). |
| `activeDays` | número | Días con al menos una contribución. |
| **personality** | | |
| `personality.override` | id o `null` | Fuerza una personalidad. Si es `null` se calcula con las reglas de `src/config/personalities.js`. |

## Valores derivados (los calcula la app)

`src/data/normalize.js` agrega: `activity.mostActiveWeekday`, `activity.mostActiveHour`,
`commits.growthPercent`, `commits.bestMonth` y `personality` (`id` + `glyph`).

## Personalidades disponibles

`streakMachine`, `nightOwl`, `earlyBird`, `weekendWarrior`, `polyglot`, `openSourceStar`, `architect` (por defecto).
Gana la primera regla que se cumpla, en el orden de `src/config/personalities.js`. Sus textos están en `src/i18n/locales/*.json` → `personalities`.
