# API interna (borrador)

Endpoints planificados para las siguientes fases de desarrollo.

## Autenticación

Todas las rutas (excepto login) requieren sesión Supabase válida.

## Participante

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/matches` | Partidos con estado y si el pronóstico está abierto |
| GET | `/api/matches/[id]/prediction` | Mi pronóstico para un partido |
| PUT | `/api/matches/[id]/prediction` | Crear/actualizar pronóstico (si no está bloqueado) |
| GET | `/api/champion` | Mi pronóstico de campeón |
| PUT | `/api/champion` | Elegir/cambiar campeón (si torneo no inició) |
| GET | `/api/ranking` | Tabla de posiciones |
| GET | `/api/me/scores` | Historial de puntos del usuario |

## Admin

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/admin/users` | Listar usuarios |
| POST | `/api/admin/users` | Crear usuario |
| PATCH | `/api/admin/matches/[id]` | Corregir resultado |
| PATCH | `/api/admin/config` | Actualizar configuración |
| POST | `/api/admin/sync` | Forzar sincronización con API-Football |

## API-Football (externa)

Base: `https://v3.football.api-sports.io`

Headers:
```
x-apisports-key: {API_FOOTBALL_KEY}
```

Endpoints usados:
- `GET /fixtures?league={id}&season=2026` — calendario
- `GET /fixtures?live=all` — partidos en vivo (durante el mundial)

## Webhook / Cron

`GET /api/cron/sync-matches` — protegido con `CRON_SECRET` (Vercel Cron).
