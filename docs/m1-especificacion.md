# M1 — La x: ponerle nombre a lo desconocido

Disciplina: Álgebra · Público: 12–16 años (sirve hasta 25 como repaso) · Duración: 25–35 min en
micro-sesiones de 5–10 min.

> Fuente de verdad del contenido: [`packages/content/src/algebra/m1.ts`](../packages/content/src/algebra/m1.ts).
> Este documento explica el diseño; el archivo de contenido tiene cada texto, ejercicio y feedback.

## Objetivos (conceptos)

| ID | Concepto | El estudiante puede... |
|---|---|---|
| `variable` | Variable | Explicar que una letra representa un número desconocido o que cambia, y que `2n` significa `2 · n` |
| `traducir` | Traducir | Pasar frases a expresiones: "el doble de un número más tres" → `2n + 3` |
| `evaluar` | Evaluar | Calcular una expresión dado el valor de la letra, respetando el orden de operaciones |

## Prerrequisitos (diagnóstico)

| ID | Prerrequisito | Pregunta de ejemplo |
|---|---|---|
| `enteros` | Suma y resta con negativos | −3 + 8 |
| `orden-operaciones` | Multiplicación antes que suma; paréntesis primero | 2 + 3 · 4 |
| `numero-faltante` | Hallar el número que falta | □ + 7 = 12 |
| `patrones` | Continuar un patrón aritmético | 3, 7, 11, 15, ... |
| `doble-mitad` | Doble, triple, mitad | La mitad de 18 |

Mapa (grafo sin ciclos): `numero-faltante → variable`; `patrones → variable`;
`variable → traducir`; `doble-mitad → traducir`; `variable → evaluar`; `orden-operaciones → evaluar`;
`enteros → evaluar`.

Si el diagnóstico detecta un prerrequisito flojo, M1 muestra una **tarjeta de refuerzo** justo antes del
contenido que lo necesita. Nunca bloquea.

## Errores típicos que M1 detecta

| ID | Error típico | Ejemplo |
|---|---|---|
| `letra-objeto` | La letra como objeto o abreviatura | "3m son 3 mangos" (en vez de 3 veces el precio) |
| `letra-ignorada` | Ignorar la letra o darle valor 0 | "n + 4 vale 4" |
| `yuxtaposicion` | Leer `2x` como dígitos pegados | x = 5 → 2x = 25 |
| `multiplicacion-como-suma` | Leer `2x` como `2 + x` | x = 5 → 2x = 7 |
| `falta-de-cierre` | Creer que `n + 4` "no está terminado" | "hay que escribir n4" |
| `letra-alfabeto` | La letra vale su lugar en el alfabeto | a = 1, b = 2 |
| `letras-distintas` | Letras distintas deben valer distinto | x e y no pueden ser iguales |
| `orden-operaciones` | Sumar antes de multiplicar | 2n + 3 con n = 4 → 20 |
| `orden-literal` | Traducir en el orden en que se lee | "cinco menos que un número" → 5 − n |
| `doble-cuadrado` | Confundir doble con cuadrado | "el doble de n" → n² |
| `parentesis-omitido` | Olvidar agrupar | "el triple de la suma de n y 1" → 3n + 1 |
| `operacion-inversa` | Aplicar la operación en vez de deshacerla | n + 7 = 12 → n = 19 |
| `juntar-terminos` | Sumar un número con un término que tiene letra | 10 + 2g → 12g |

Referencia académica de los primeros: Küchemann (1981), interpretaciones de la letra en álgebra
escolar; MacGregor y Stacey (1997), errores de traducción.

## Etapas

### 0. Diagnóstico (una vez)
6 preguntas sobre los 5 prerrequisitos (orden de operaciones tiene 2). Menos de 3 minutos. Resultado:
lista de refuerzos a mostrar y un mensaje que siempre empieza por lo que sí sabe.

### 1. Activación
**Reto:** "Tu celular está al 80% y cada video gasta 2%. Quieres llegar a la noche con al menos 30%.
¿Cuántos videos puedes ver como máximo?" (Respuesta: 25.)
**Revelación:** "Lo que hiciste se escribe así: 80 − 2 · v = 30. La v son los videos que no sabías.
Acabas de hacer álgebra."
**Tutor:** pregunta "¿Cómo lo pensaste?" y conversa hasta 3 intercambios.

### 2. Exposición
1. **Historia (guion del video 1, en tarjetas):** 3.000 años buscando un nombre corto para lo
   desconocido: papiro de Rhind ("una cantidad"), al-Juarismi ("cosa", *shay'*), los algebristas
   italianos ("cosa"), Descartes (x, 1637).
2. **La máquina misteriosa** (interactivo): el estudiante mete números, ve lo que sale y descubre la
   regla `2n + 1`.
3. **Tarjeta concepto:** una letra, muchos valores; `2n` es `2 · n`.
4. **El traductor** (interactivo): arma con fichas `2n + 3`, `n − 5` y `3(n + 1)` desde frases.
5. **El deslizador** (interactivo, guion del video 2): mueve n en `2n + 3` y mira cambiar el valor;
   reto: encontrar n para que dé 15.
6. **Tarjeta concepto:** cómo evaluar (sustituir y multiplicar antes de sumar).

### 3. Verificación
Banco de 16 ejercicios (5 de variable, 5 de traducir, 6 de evaluar) de 4 tipos: opción múltiple, número, expresión, traducción.
Reglas del control de dominio en [`metodologia.md`](metodologia.md). En M1 además se exige al menos un
acierto en cada uno de los 3 conceptos.

### 4. Conexión
| Disciplina | Conexión | Pregunta de comprobación |
|---|---|---|
| Física | `d = v · t`: el GPS usa letras para calcular cuánto tardas | Si vas el doble de rápido el mismo tiempo, ¿qué pasa con d? |
| Química | En n moléculas de agua (H₂O) hay `2n` átomos de hidrógeno | ¿Cuántos átomos de hidrógeno hay en 50 moléculas? |
| Historia | De "una cantidad" a la x: 3.000 años para inventar una notación | ¿Qué ventaja tiene escribir x en vez de "una cantidad"? |

### 5. Espaciado
Al terminar se programan repasos a 1, 3, 7 y 14 días, de 3 preguntas cada uno, priorizando los
conceptos donde hubo errores.

### 6. Proyecto: "Tu propia fórmula"
1. Elige una situación (plan de celular, receta para n personas, ahorro, tiempo de pantalla u otra).
2. Elige la letra y escribe qué representa.
3. Escribe la fórmula.
4. Calcula su valor para 3 números.
5. Recibe una tarjeta para compartir (imagen, sin nombre).

Rúbrica: (a) la letra está definida y aparece en la fórmula — automático; (b) la fórmula tiene sentido
para la situación — tutor; (c) los cálculos son correctos — automático.

## Criterios de aceptación

- Se recorre de principio a fin en una pantalla de 375 px sin clave de API.
- Cada opción incorrecta muestra un feedback específico; pedir pista nunca cuenta como fallo.
- Las expresiones equivalentes se aceptan (`2n+3`, `3+2n`, `n+n+3`).
- Cada etapa se puede retomar después de cerrar el navegador.
- Todas las acciones quedan registradas y se ven en `/facilitador`.
