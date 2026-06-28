# Arquitectura — Quiniela Mundial 2026

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend + API | Next.js 16 (App Router) + TypeScript |
| Estilos | Tailwind CSS v4 |
| Base de datos | PostgreSQL (Supabase) |
| ORM | Prisma |
| Auth | Supabase Auth (admin crea usuarios) |
| API fútbol | API-Football |
| Deploy | Vercel + Supabase |

## Diagrama

```mermaid
flowchart TB
    subgraph clientes [Clientes]
        WEB[Web responsive]
    end

    subgraph vercel [Vercel]
        NEXT[Next.js App]
        API[API Routes]
        CRON[Cron sync partidos]
    end

    subgraph supabase [Supabase]
        DB[(PostgreSQL)]
        AUTH[Auth]
    end

    subgraph externo [Externo]
        FOOTBALL[API-Football]
    end

    WEB --> NEXT
    NEXT --> API
    API --> DB
    API --> AUTH
    CRON --> FOOTBALL
    CRON --> DB
    API --> FOOTBALL
```

## Módulos principales

```
src/
├── app/              # Rutas y páginas (App Router)
├── lib/
│   ├── scoring.ts    # Lógica de puntuación (pura, testeable)
│   ├── prisma.ts     # Cliente Prisma singleton
│   └── constants.ts  # Constantes de la app
├── types/            # Tipos compartidos
prisma/
└── schema.prisma     # Modelo de datos
docs/
├── REGLAS.md         # Reglas de negocio
├── ARQUITECTURA.md   # Este archivo
├── ADMIN.md          # Guía del administrador
└── API.md            # Contratos de API interna
```

## Flujo de pronóstico

1. Participante inicia sesión.
2. Ve partidos próximos con estado (abierto / cerrado).
3. Ingresa marcador antes del cierre.
4. Al finalizar el partido, la API actualiza el resultado.
5. `scoring.ts` calcula puntos y se persisten en `score_events`.
6. El ranking se actualiza automáticamente.

## Flujo de sincronización (cron)

1. Cada N minutos durante el Mundial, consultar API-Football.
2. Actualizar partidos con estado `FINISHED` y marcador.
3. Para cada partido nuevo finalizado, recalcular puntuaciones.
4. Registrar eventos en `score_events` (idempotente por usuario + partido + tipo).

## Roles

| Rol | Permisos |
|-----|----------|
| `PARTICIPANT` | Pronosticar, ver ranking, ver historial propio |
| `ADMIN` | Todo lo anterior + gestionar usuarios, corregir resultados, configurar cierre |

## Decisiones de diseño

- **Lógica de puntuación separada**: `scoring.ts` no depende de Prisma ni de React; se prueba con Vitest.
- **Monorepo Next.js**: API y frontend en un solo deploy en Vercel (gratis para este volumen).
- **Admin crea usuarios**: sin registro público; reduce fricción y abuso en grupo pequeño.
