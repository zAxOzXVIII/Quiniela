# API interna

## Autenticación

Todas las rutas (excepto login y cron) requieren sesión Supabase válida.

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
| POST | `/api/admin/sync` | Forzar sincronización con SoccersAPI |

## SoccersAPI (externa)

Base: `https://api.soccersapi.com/v2.2`

Autenticación por query string:
```
user={SOCCERS_API_USER}&token={SOCCERS_API_TOKEN}
```

Endpoints usados:
- `GET /leagues/?t=list` — ligas disponibles en el plan
- `GET /fixtures/?t=season&season_id={id}` — calendario y resultados de la temporada

Documentación: [docs.soccersapi.com](https://docs.soccersapi.com/)

## Webhook / Cron

`GET /api/cron/sync-matches` — protegido con `Authorization: Bearer {CRON_SECRET}` (Vercel Cron).
