# Guía del administrador

## Responsabilidades

1. Crear y desactivar cuentas de participantes.
2. Configurar minutos de cierre antes de cada partido (default: 30).
3. Supervisar sincronización automática de resultados.
4. Corregir resultados manualmente si es necesario.
5. Marcar inicio del torneo (bloquea cambios de campeón).

## Crear participantes (Supabase)

1. Ir al panel de [Supabase](https://supabase.com) → Authentication → Users.
2. Click **Add user** → ingresar email y contraseña temporal.
3. En la tabla `users` de la app, vincular el `supabase_id` y asignar rol `PARTICIPANT` o `ADMIN`.

> En una fase posterior se automatizará desde el panel admin de la app.

## Configuración de cierre

En `app_config`:

- `lock_minutes_before_kickoff`: minutos antes del partido en que se bloquean pronósticos (default `30`).

## Inicio del torneo

Cuando comience el primer partido del Mundial:

1. Marcar `tournament_started = true` en `app_config`.
2. Esto bloquea edición del pronóstico de campeón para todos.

## Corregir un resultado

Si API-Football no actualizó o el dato es incorrecto:

1. Ir al panel admin → Partidos.
2. Editar `home_goals`, `away_goals` y `status = FINISHED`.
3. El sistema recalcula puntos automáticamente.

## SoccersAPI

- Registrarse en [soccersapi.com](https://soccersapi.com/).
- Configurar `SOCCERS_API_USER`, `SOCCERS_API_TOKEN` y `SOCCERS_API_SEASON_ID` en variables de entorno.
- Consultar ligas disponibles: `GET /v2.2/leagues/?user=...&token=...&t=list`
- Para el Mundial 2026, usar el `season_id` correspondiente cuando esté en tu plan.
- En desarrollo puedes usar una liga de prueba (ej. A-League `season_id=15682`).

## Sincronización manual

Desde el panel admin en `/dashboard` → **Sincronizar partidos**.

O vía API:
```bash
curl -X POST https://tu-app.vercel.app/api/admin/sync \
  -H "Cookie: ..." # sesión admin
```

## Checklist pre-Mundial

- [ ] Todos los participantes tienen cuenta activa
- [ ] Equipos y calendario sincronizados desde API
- [ ] Reglas comunicadas al grupo (ver `docs/REGLAS.md`)
- [ ] Pronósticos de campeón registrados antes del primer partido
- [ ] Cron de sincronización activo en Vercel
