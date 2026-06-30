# Reglas de puntuación — Quiniela Mundial 2026

## Por partido

Solo se otorga **la categoría más alta** que aplique. No se acumulan.

| Categoría | Puntos | Condición |
|-----------|--------|-----------|
| Marcador exacto | **7** | Aciertas goles del local y del visitante |
| Goles acertados | **4** | Aciertas ganador/empate **y** los goles de al menos un equipo |
| Resultado | **2** | Aciertas solo ganador o empate |

### Ejemplos

| Pronóstico | Resultado real | Puntos | Motivo |
|------------|----------------|--------|--------|
| 2-1 | 2-1 | 7 | Marcador exacto |
| 3-0 | 5-0 | 4 | Gana local en ambos; visitante 0 en ambos |
| 2-1 | 2-0 | 4 | Gana local; goles del local acertados (2) |
| 1-0 | 3-2 | 2 | Solo acierta que gana el local |
| 0-0 | 1-1 | 2 | Solo acierta el empate |

### Fases eliminatorias con empate

Si pronosticas empate en octavos, cuartos, semis o final, debes indicar **quién gana en penales**.

| Pronóstico | Resultado real | Puntos | Motivo |
|------------|----------------|--------|--------|
| 1-1 (local en penales) | 1-1 (local en penales) | 7 | Marcador exacto + penales |
| 1-1 (local en penales) | 1-1 (visitante en penales) | 2 | Empate al 90 correcto |
| 2-1 | 1-1 (cualquier penales) | 0 | Resultado incorrecto |

En fase de grupos, un empate no requiere penales.
| 2-0 | 0-2 | 0 | Resultado incorrecto |

## Campeón

Predicción única editable **hasta el inicio del primer partido** del Mundial.

| Condición | Puntos |
|-----------|--------|
| Tu equipo gana el torneo | **10** |
| Tu equipo llega a semifinales pero no gana | **5** |
| No llega a semifinales | **0** |

## Cierre de pronósticos

- Cada pronóstico de partido se bloquea **30 minutos antes** del inicio (configurable por el admin).
- Una vez bloqueado, no se puede editar.
- El pronóstico de campeón se bloquea al arrancar el torneo.

## Sincronización de resultados

Los resultados se obtienen automáticamente desde **API-Football**. El administrador puede corregir manualmente un resultado si la API falla o demora.

Tras cada actualización de resultado, el sistema recalcula los puntos de todos los participantes afectados.
