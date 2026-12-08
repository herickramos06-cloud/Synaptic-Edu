# Ecosistema Educativo Adaptativo

Plataforma de aprendizaje para jóvenes de 12 a 25 años de Latinoamérica: aprender entendiendo, con un
tutor socrático que pregunta en vez de responder, control de dominio, repaso espaciado y conexiones
entre disciplinas. *Todo está conectado. Ahora lo verás.*

> Estado: **prototipo de validación de M1 (Álgebra)**. Ver [`docs/plan.md`](docs/plan.md).

## Probarlo

Requisitos: Node 18+ y pnpm 9.

```powershell
pnpm install
```

```powershell
pnpm dev
```

Abre <http://localhost:3000>. Para pruebas con estudiantes, la versión de producción es más rápida:

```powershell
pnpm --filter web build
```

```powershell
pnpm --filter web start
```

| Ruta | Qué es |
|---|---|
| `/` | Inicio |
| `/m1` | Álgebra M1 completo (7 etapas) |
| `/repaso` | Repasos espaciados pendientes |
| `/facilitador` | Vista del facilitador: resumen, tiempos, errores típicos, exportar, adelantar el reloj |

### Tutor con Claude

Sin configuración, el tutor funciona en **modo simulado** (respuestas guionadas, sin internet ni
costo). Para el tutor real, crea `apps/web/.env.local` con tu clave de API de Anthropic:

```
ANTHROPIC_API_KEY=...
```

Opcional: `TUTOR_MODEL` (por defecto `claude-opus-5-5`), `TUTOR_EFFORT` (`low` por defecto) y
`TUTOR_PROVIDER=simulado` para forzar el modo simulado. La clave solo se usa en el servidor.

## Estructura

```
apps/web             App del estudiante (Next.js 16) + /facilitador + /api/tutor
packages/content     Contenido como datos (zod) — Álgebra M1
packages/engine      Motor pedagógico puro: expresiones, dominio, repaso, diagnóstico, eventos
packages/tutor       Tutor socrático: Claude + simulado, salvaguardas para menores
packages/ui          Tokens y estilos del sistema de diseño
docs/                Plan, metodología, especificación de M1, arquitectura, kit de validación
```

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm test` | Tests de contenido, motor y tutor (Vitest) |
| `pnpm lint` | ESLint en todo el monorepo |
| `pnpm check-types` | TypeScript en todo el monorepo |
| `pnpm build` | Build de producción |

## Documentación

Empieza por [`docs/README.md`](docs/README.md).
