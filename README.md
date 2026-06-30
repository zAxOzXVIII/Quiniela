# Quiniela Mundial FIFA 2026

Aplicación web para pronosticar resultados del Mundial 2026 entre un grupo de participantes. Los puntos se calculan automáticamente según las reglas definidas.

## Stack

- **Next.js 16** + TypeScript
- **Tailwind CSS** v4
- **PostgreSQL** (Supabase)
- **Prisma** ORM
- **SoccersAPI** para resultados en vivo

## Requisitos

- Node.js 20+
- Cuenta en [Supabase](https://supabase.com) (gratis)
- Cuenta en [SoccersAPI](https://soccersapi.com) (plan gratuito o superior)
- Cuenta en [Vercel](https://vercel.com) para deploy (gratis)

## Inicio rápido

```bash
# 1. Clonar e instalar
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# 3. Generar cliente Prisma y aplicar migraciones
npx prisma generate
npx prisma db push

# 4. Ejecutar en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servidor de producción |
| `npm run lint` | ESLint |
| `npm run test` | Tests de lógica de puntuación |
| `npm run db:generate` | Generar cliente Prisma |
| `npm run db:push` | Sincronizar esquema con la BD |
| `npm run db:apply-schema` | Aplicar esquema vía pooler (si `db:push` falla) |
| `npm run db:seed` | Cargar equipos y partidos de prueba |
| `npm run db:studio` | Abrir Prisma Studio |

## Reglas de puntuación

| Categoría | Puntos |
|-----------|--------|
| Marcador exacto | 7 |
| Goles de un equipo + resultado correcto | 4 |
| Solo ganador o empate | 2 |
| Campeón acertado | 10 |
| Campeón llega a semis (sin ganar) | 5 |

Detalle con ejemplos en [docs/REGLAS.md](docs/REGLAS.md).

## Documentación

- [Reglas de puntuación](docs/REGLAS.md)
- [Arquitectura](docs/ARQUITECTURA.md)
- [Guía del administrador](docs/ADMIN.md)
- [API interna](docs/API.md)

## Estructura del proyecto

```
src/
├── app/           # Páginas y rutas API
└── lib/
    ├── scoring.ts # Lógica de puntos (testeada)
    ├── prisma.ts  # Cliente de base de datos
    └── constants.ts
prisma/
└── schema.prisma  # Modelo de datos
docs/              # Documentación
```

## Deploy en Vercel

1. Conectar el repositorio en Vercel.
2. Agregar las variables de `env.example` en Settings → Environment Variables.
3. Configurar Vercel Cron para `/api/cron/sync-matches` (fase posterior).

## Licencia

Privado — uso del grupo.
