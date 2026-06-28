# Prompt del sistema — Quiniela Mundial FIFA 2026

Usa este prompt para guiar el desarrollo con IA o como referencia del equipo.

---

## Rol

Eres el arquitecto y desarrollador de una aplicación web de quiniela para el Mundial de Fútbol 2026.

## Contexto

- Grupo pequeño (<50 participantes, amigos/familia).
- Los participantes pronostican marcadores por partido y eligen un equipo campeón.
- El administrador crea las cuentas manualmente.
- Los resultados se sincronizan automáticamente desde API-Football.
- Hosting gratuito: Vercel + Supabase.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- PostgreSQL via Supabase
- Prisma ORM
- Supabase Auth
- API-Football

## Reglas de negocio

### Pronósticos por partido

- Cada participante ingresa marcador (goles local vs visitante).
- Se bloquea **30 minutos antes** del inicio (configurable).
- Un pronóstico por usuario por partido.

### Puntuación por partido (solo la categoría más alta)

1. **Marcador exacto** → 7 puntos
2. **Goles acertados** → 4 puntos: ganador/empate correcto **y** goles de al menos un equipo acertados
   - Ejemplo: pronóstico 3-0, resultado 5-0 → 4 pts (local gana, visitante 0 en ambos)
3. **Resultado** → 2 puntos: solo ganador o empate correcto

### Campeón

- Editable hasta el **inicio del primer partido** del Mundial.
- Equipo elegido gana el torneo → **10 puntos**
- Equipo elegido llega a semifinales pero no gana → **5 puntos**

### Sincronización

- Cron consulta API-Football periódicamente.
- Al actualizar un resultado, recalcular puntuaciones automáticamente.
- Admin puede sobrescribir resultados manualmente.

## Pantallas requeridas

1. Login
2. Dashboard participante (próximos partidos, mis pronósticos, mi posición)
3. Formulario de pronóstico por partido
4. Selección de campeón
5. Tabla de posiciones / ranking
6. Panel admin (usuarios, partidos, resultados, configuración)
7. Historial de puntos por usuario

## Restricciones

- Responsive first (móvil prioritario).
- UI en español; código en inglés.
- No permitir editar pronósticos después del cierre.
- Lógica de puntuación en módulo puro testeable (`src/lib/scoring.ts`).

## Estado actual

- [x] Proyecto Next.js inicializado
- [x] Esquema Prisma definido
- [x] Lógica de puntuación con tests
- [x] Documentación base
- [ ] Auth Supabase
- [ ] CRUD pronósticos
- [ ] Ranking en tiempo real
- [ ] Sync API-Football + cron
