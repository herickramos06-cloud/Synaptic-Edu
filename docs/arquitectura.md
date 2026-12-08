# Arquitectura

## Mapa del monorepo

```
apps/
  web/                 App del estudiante (Next.js 16, App Router) + vista /facilitador + API del tutor
packages/
  content/             Contenido como datos: esquemas (zod) + Álgebra M1. Validado por tests
  engine/              Motor pedagógico puro (sin React): etapas, dominio, repaso, diagnóstico,
                       verificador de expresiones. Tests con Vitest
  tutor/               Tutor socrático: interfaz TutorProvider, adaptador Claude, adaptador simulado,
                       instrucciones del sistema
  ui/                  Tokens de diseño (CSS variables), fuentes, componentes base
  eslint-config/       Configuración compartida de ESLint
  typescript-config/   Configuración compartida de TypeScript
```

Dependencias entre paquetes: `web → ui, engine, content, tutor`; `engine → content` (solo tipos);
`tutor → content` (solo tipos). `engine` y `content` no dependen de React ni de Next.

## Decisiones (ADR resumidas)

### ADR-001 · Un solo stack TypeScript
La auditoría sugería Node + Python. Hasta que el espaciado use ML no hay nada que Python haga mejor. Un
runtime menos = menos costo y menos puntos de falla. Se revisa en la Fase 4.

### ADR-002 · Contenido como datos
El contenido vive en `packages/content` como objetos TypeScript validados con zod. Las pantallas lo
renderizan; no lo contienen. Permite revisión docente, tests automáticos (cada opción incorrecta tiene
feedback, cada ejercicio tiene pista, el mapa de prerrequisitos no tiene ciclos) y reutilizar el motor
para otras disciplinas.

### ADR-003 · Motor puro y determinista
`packages/engine` son funciones puras: reciben estado y devuelven estado. Sin `Date.now()` ni azar
ocultos (se inyectan). Así se testea todo sin navegador y se podrá mover al servidor sin reescribir.

### ADR-004 · IA detrás de una interfaz
`TutorProvider` define `reply(contexto, mensajes)`. Implementaciones: `ClaudeTutor` (Anthropic SDK) y
`MockTutor` (respuestas guionadas por error típico). La app usa Claude solo si existe
`ANTHROPIC_API_KEY`; si no, el simulado. La clave vive solo en el servidor (Route Handler), nunca en el
navegador.

### ADR-005 · Prototipo sin datos personales
Sesión anónima (identificador aleatorio), progreso en `localStorage`, sin cuentas ni base de datos. Se
puede probar con menores con consentimiento parental en papel. Cuentas, consentimiento digital y base de
datos (PostgreSQL + Drizzle) llegan en la Fase 2.

### ADR-006 · Estilos sin framework
CSS Modules + variables CSS de `packages/ui`. Sin Tailwind por ahora: menos dependencias en una máquina
de desarrollo lenta y tokens explícitos que siguen la dirección visual de la auditoría.

### ADR-007 · Verificador de expresiones propio
Un analizador pequeño (suma, resta, multiplicación implícita y explícita, división, potencias,
paréntesis) que decide si dos expresiones son equivalentes evaluándolas en varios valores. Evita una
dependencia pesada (mathjs) y permite detectar errores típicos comparando contra expresiones incorrectas
conocidas.

## Datos que se registran (eventos)

```ts
{ id, sessionId, at /* ISO */, moduleId, stage, type, payload }
// type: stage-enter | stage-exit | answer | hint | tutor-message | misconception
//       | connection-understood | review-scheduled | review-done | project-submitted
```

Sin nombre, sin correo, sin texto libre del estudiante fuera de las respuestas a ejercicios y del chat
con el tutor (que se queda en el dispositivo).

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `ANTHROPIC_API_KEY` | `apps/web/.env.local` | Activa el tutor con Claude. Sin ella: modo simulado |
| `TUTOR_MODEL` | `apps/web/.env.local` (opcional) | Cambiar el modelo de Claude |
