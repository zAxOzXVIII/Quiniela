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

## API-Football

- Registrarse en [api-football.com](https://www.api-football.com/).
- Plan gratuito: ~100 requests/día (suficiente con sync cada 15–30 min en grupo pequeño).
- Configurar `API_FOOTBALL_KEY` y `API_FOOTBALL_LEAGUE_ID` (Mundial 2026) en variables de entorno.

## Checklist pre-Mundial

- [ ] Todos los participantes tienen cuenta activa
- [ ] Equipos y calendario sincronizados desde API
- [ ] Reglas comunicadas al grupo (ver `docs/REGLAS.md`)
- [ ] Pronósticos de campeón registrados antes del primer partido
- [ ] Cron de sincronización activo en Vercel
