# Reporte de la noche — 7 al 8 de diciembre de 2026

**En una frase:** M1 de Álgebra se puede jugar completo, de principio a fin, en una pantalla de
celular, sin clave de API. Además quedaron el kit para tus entrevistas, el plan hasta el 1 de enero y
una base de código con 127 tests en verde.

Todo está en la rama `feat/m1-jugable` (no toqué `main`).

---

## Cómo probarlo (5 minutos)

En la carpeta del proyecto:

```powershell
pnpm --filter web build
```

```powershell
pnpm --filter web start
```

Abre <http://localhost:3000>. Para probarlo en tu celular: misma red Wi-Fi y
`http://IP-DE-TU-PC:3000` (la IP sale con `ipconfig`). Windows puede pedir permiso de firewall.

Para empezar de cero: <http://localhost:3000/facilitador> → **Nueva sesión**.

> Uso la versión de producción porque en tu equipo el modo desarrollo tarda 40–100 segundos en
> compilar cada página la primera vez.

---

## Qué quedó hecho

| Bloque | Qué es | Commit |
|---|---|---|
| Documentación | Plan definitivo con fases y puertas, metodología, especificación de M1, guiones de los 2 videos, arquitectura, propuesta de nombres | `95c9e85` |
| Kit de validación | Guion de entrevista (estudiantes y padres), guion de prueba del prototipo, plantilla de síntesis, modelo de consentimiento parental | `95c9e85` |
| Contenido de M1 | Diagnóstico (6), reto de activación, historia en 5 tarjetas, 3 interactivos, 16 ejercicios con feedback por error típico (13 errores catalogados), 3 conexiones, proyecto | `37b4b57` |
| Motor pedagógico | Verificador de expresiones, calificación, control de dominio, repaso 1/3/7/14, diagnóstico con refuerzos, eventos, proyecto | `37b4b57` |
| Tutor socrático | Claude (Opus 5.5) y versión simulada, salvaguarda para menores, límites | `f0c3882` |
| App web | Las 7 etapas jugables, `/repaso`, `/facilitador`, ruta del tutor, sistema de diseño | `b3020e7` |

### Las 7 etapas, como las vive el estudiante

1. **Diagnóstico**: 6 preguntas, sin nota. Si falla un prerrequisito, aparece un repaso rápido justo
   antes del contenido que lo necesita (probado: falló «orden de operaciones» y el refuerzo apareció
   antes de «Calcular el valor de una expresión»).
2. **Activación**: el reto de la batería → «acabas de hacer álgebra» (`80 − 2v = 30`) → el tutor
   pregunta cómo lo pensó.
3. **Exploración**: historia de la x en 5 tarjetas, la máquina misteriosa (descubre `2n + 1`), el
   traductor de fichas y el deslizador (`2n + 3 = 15`).
4. **Verificación**: ejercicios elegidos por el motor según lo que falta. Pista = medio punto, nunca
   error. Al segundo error seguido, el tutor abre la conversación con una pregunta sobre el error
   detectado. Con 10 ejercicios sin dominio, pausa amable en vez de bloqueo.
5. **Conexiones**: física (GPS, `d = v · t`), química (H₂O, `2n` átomos), historia (de «una
   cantidad» a la x).
6. **Repaso**: se programan 4 repasos (1, 3, 7 y 14 días) que aparecen en el inicio.
7. **Proyecto**: «Tu propia fórmula» en 5 pasos, con verificación de cálculos, comentario del tutor
   y una tarjeta para compartir (imagen sin datos personales).

Capturas en [`capturas/`](capturas/).

---

## Verificación

| Qué | Resultado |
|---|---|
| Tests (Vitest) | **127 en verde**: 15 de contenido, 93 del motor, 19 del tutor |
| Tipos (TypeScript) | En verde en los 4 paquetes y la app |
| Lint (ESLint) | En verde, sin advertencias, en todo el monorepo |
| Build de producción | Compila. Probé el servidor de producción: las páginas responden, el tutor simulado contesta, la salvaguarda de riesgo responde con el mensaje de cuidado y una solicitud inválida se rechaza (400) |
| Recorrido completo en el navegador | Hecho dos veces en pantalla de 375 px, de la portada al resumen final, más el repaso con el reloj adelantado 1 día y la vista del facilitador |

### Fallos que encontré probando, y que ya corregí

1. **El tutor se quedaba «Pensando» para siempre** cuando abría él la conversación (pasaba en modo
   desarrollo: React montaba dos veces el componente y cancelaba el primer pedido). Corregido y
   probado.
2. **Las fuentes no se aplicaban** (se veía una fuente con serifa): las variables de las fuentes
   estaban en `<body>` y los colores en `:root`. Corregido: ahora se ven Space Grotesk e Inter.
3. **La fórmula resuelta se salía de la máquina** en pantallas chicas. Corregido.
4. Detalles: fechas con «De» en mayúscula, etiquetas que se partían en dos líneas, la fórmula sin
   formato en el resumen, eventos duplicados en modo desarrollo y 4 advertencias del lint (variables
   con un nombre que Next.js reserva).

---

## Decisiones que tomé (puedes cambiarlas)

| Decisión | Por qué |
|---|---|
| Hasta **3 intentos** por ejercicio; acierto en el 2.º o 3.er intento = 0,5 puntos | El plan decía «tutor al 2.º error»: con solo 2 intentos el tutor aparecía cuando el ejercicio ya había terminado |
| Dominio exige además **1 punto en cada concepto** | Sin esto, alguien podía «dominar» M1 sin haber acertado nunca un ejercicio de evaluar |
| El diagnóstico **no dice si acertaste** | Para que no se sienta como examen; el resultado se muestra al final empezando por lo que sí sabe |
| Tutor real con **`claude-opus-5-5`, esfuerzo bajo** | Es el modelo por defecto recomendado; esfuerzo bajo porque son mensajes cortos y la espera importa. Se cambia con `TUTOR_MODEL` y `TUTOR_EFFORT` |
| **Respaldo automático** del servidor si el modelo declina responder (`fallbacks: "default"`) | Si Claude rechaza un mensaje, la API reintenta con otro modelo en la misma llamada. Si toda la cadena declina, el tutor responde con una frase neutra |
| La pantalla solo manda ids al servidor; **el contexto del tutor se arma en el servidor** | Nadie puede cambiar las instrucciones del tutor desde el navegador ni usarlo para otra cosa |
| Salvaguarda de riesgo **antes** de llamar a la IA | Si un estudiante escribe algo como «me quiero morir», la respuesta es siempre la misma, cuidadosa, y no depende del modelo |
| Línea de ayuda **genérica** («línea de emergencias de tu país») | No quise poner números concretos sin verificarlos país por país |
| Nombre provisional **«Ecosistema»** | El nombre es tuyo; se cambia en `apps/web/lib/brand.ts` |
| La historia de la x **no afirma** que «viene del árabe» | Es una historia popular no demostrada; el contenido cita lo documentado (Descartes, 1637) |

---

## Lo que NO está probado

- **El tutor con Claude real.** No hay clave en el proyecto, así que solo lo probé con una conexión
  simulada en los tests (verifica modelo, esfuerzo, respaldo y streaming). Cuando pongas tu clave en
  `apps/web/.env.local`, revisa en `/facilitador` que diga «Claude (real)» y haz una conversación de
  prueba.
- **Un celular real por la red local.** Probé en el navegador de la app con pantalla de 375 px, no en
  un teléfono.
- Los **videos** no existen: están los guiones y en la app se muestran como tarjetas.
- **Lectores de pantalla**: hay etiquetas de accesibilidad básicas, no una auditoría completa.

---

## Lo que te toca

1. **Esta semana:** entrevistas con el kit de [`validacion/`](validacion/) (empieza por
   [`guion-entrevista.md`](validacion/guion-entrevista.md)).
2. **Para las pruebas de M1:** que un abogado revise el
   [`consentimiento-padres.md`](validacion/consentimiento-padres.md).
3. **Cuando quieras el tutor real:** tu clave de API de Anthropic en `apps/web/.env.local`.
4. **Nombre:** revisa [`nombres.md`](nombres.md) y verifica dominio y marca.

## Lo siguiente en código (según el plan)

- Ajustar M1 con lo que digan tus entrevistas y pruebas (primero esto).
- Cuentas, consentimiento parental digital y base de datos (PostgreSQL + Drizzle).
- Despliegue en una dirección propia (necesita tus cuentas de hosting).
- M2 «La balanza» cuando M1 pase la puerta de la Fase 1.

## Notas técnicas

- Tu equipo es lento para compilar: `pnpm install` tardó 10 min, `pnpm lint` unos 6 min y cada
  página en modo desarrollo 40–100 s la primera vez. Para pruebas usa la versión de producción.
- `next/font` descarga las fuentes de Google al compilar: el build necesita internet.
- El progreso vive en el navegador (`localStorage`): si el estudiante borra los datos del navegador,
  se pierde. Es intencional en el prototipo (sin datos personales).
