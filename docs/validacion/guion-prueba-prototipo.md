# Guion de prueba del prototipo M1

**Objetivo:** ver dónde se confunden, se aburren o se enganchan al usar M1, sin ayudarles.
**Duración:** 35–45 min · **Participantes:** 3–5 estudiantes de 13–16 años, de a uno · **Requisito:**
consentimiento parental firmado.

## Antes de la sesión

1. En tu PC, dentro de la carpeta del proyecto:
   ```powershell
   pnpm --filter web build
   ```
   ```powershell
   pnpm --filter web start
   ```
   (La versión de producción es más rápida que `pnpm dev` en tu equipo.)
2. Abre `http://localhost:3000/facilitador` y pulsa **"Nueva sesión"** para empezar de cero.
3. Si el estudiante usará su celular: que esté en la misma red Wi-Fi y abra `http://IP-DE-TU-PC:3000`
   (la IP la ves con `ipconfig`, en "Dirección IPv4"). Windows puede pedir permiso de firewall la
   primera vez.
4. Ten a mano papel o la plantilla de síntesis para anotar.

## Durante la sesión

### Introducción (3 min) — leer casi textual
> "Gracias por ayudarme. Estoy probando una forma nueva de aprender matemáticas y quiero ver qué
> funciona y qué no. **No te estoy evaluando a ti, estoy evaluando la app.** Si algo es confuso, es
> culpa de la app, no tuya. Te voy a pedir que pienses en voz alta: di lo que estás mirando, lo que
> piensas hacer y lo que te sorprende. Yo casi no voy a hablar."

### Uso libre (25–30 min)
- Que empiece desde la pantalla de inicio y avance solo/a.
- Si se queda callado/a más de 20 s: "¿Qué estás pensando ahora?"
- Si pregunta algo: devuélvele la pregunta. "¿Tú qué crees que pasa si...?"
- **Solo intervén** si se traba más de 2 minutos sin avanzar o se frustra visiblemente. Anota el
  momento exacto: es el hallazgo más valioso.

### Qué observar
| Momento | Pregunta clave |
|---|---|
| Activación (reto de la batería) | ¿Lo resolvió? ¿Reaccionó a "acabas de hacer álgebra"? |
| Historia | ¿La leyó o la pasó rápido? |
| Interactivos | ¿Entendió qué hacer sin explicación? ¿Cuál disfrutó más? |
| Verificación | ¿Pidió pistas? ¿El feedback le ayudó o le molestó? ¿Se sintió examinado/a? |
| Conexiones | ¿Hubo algún "ah, mira"? ¿En cuál? |
| Proyecto | ¿Supo qué situación elegir? ¿Se trabó en escribir la fórmula? |

### Preguntas finales (5 min)
1. En una palabra, ¿cómo describirías lo que acabas de usar?
2. ¿Qué fue lo más confuso?
3. ¿Qué fue lo que más te gustó?
4. Explícame con tus palabras qué es una variable. (**Clave para la puerta de la Fase 1.**)
5. ¿Te acuerdas de alguna conexión con otra materia? ¿Cuál?
6. Si esto existiera mañana, ¿lo usarías sin que nadie te obligue? ¿Por qué sí o por qué no?

## Después de la sesión

1. En `/facilitador`, pulsa **"Exportar"** y guarda el archivo con un código (P1, P2...), nunca con el
   nombre del estudiante.
2. Completa la [`plantilla-sintesis.md`](plantilla-sintesis.md) en los 15 minutos siguientes.
3. Pulsa **"Nueva sesión"** antes del siguiente participante.
