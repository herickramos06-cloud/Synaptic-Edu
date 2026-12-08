import type { ModuleInput } from "../schema";

/**
 * Álgebra · M1 — La x: ponerle nombre a lo desconocido.
 *
 * Contenido original. Diseño explicado en docs/m1-especificacion.md.
 * Expresiones en texto plano: "2n+3", "3(n+1)", "n/2-1", "n^2".
 */
export const algebraM1Input = {
  id: "algebra-m1",
  discipline: "Álgebra",
  number: 1,
  title: "La x: ponerle nombre a lo desconocido",
  subtitle: "Qué es una variable, cómo traducir frases a álgebra y cómo calcular su valor.",
  estimatedMinutes: 30,

  prerequisites: [
    {
      id: "enteros",
      name: "Números enteros",
      description: "Sumar y restar con números negativos.",
    },
    {
      id: "orden-operaciones",
      name: "Orden de operaciones",
      description: "Paréntesis primero, luego multiplicaciones y divisiones, luego sumas y restas.",
    },
    {
      id: "numero-faltante",
      name: "Número que falta",
      description: "Encontrar el número que completa una operación.",
    },
    {
      id: "patrones",
      name: "Patrones",
      description: "Descubrir la regla de una secuencia de números.",
    },
    {
      id: "doble-mitad",
      name: "Doble y mitad",
      description: "Duplicar, triplicar, sacar la mitad y deshacer esas operaciones.",
    },
  ],

  concepts: [
    {
      id: "variable",
      name: "Variable",
      objective:
        "Explicar que una letra representa un número desconocido o que cambia, y que 2n significa 2 · n.",
      requires: ["numero-faltante", "patrones"],
    },
    {
      id: "traducir",
      name: "Traducir",
      objective: "Pasar frases a expresiones algebraicas, como «el doble de un número más tres» → 2n + 3.",
      requires: ["variable", "doble-mitad"],
    },
    {
      id: "evaluar",
      name: "Evaluar",
      objective:
        "Calcular el valor de una expresión dado el valor de la letra, respetando el orden de operaciones.",
      requires: ["variable", "orden-operaciones", "enteros"],
    },
  ],

  misconceptions: [
    {
      id: "letra-objeto",
      name: "La letra como objeto",
      description: "Cree que la letra es una abreviatura de una cosa y no un número.",
      example: "«3m son 3 mangos» en vez de «3 veces el precio de un mango».",
    },
    {
      id: "letra-ignorada",
      name: "La letra ignorada",
      description: "Ignora la letra o le da valor cero porque «no es nada».",
      example: "«n + 4 vale 4».",
    },
    {
      id: "yuxtaposicion",
      name: "Dígitos pegados",
      description: "Lee un número junto a una letra como dígitos pegados.",
      example: "Si x = 5, entonces 2x = 25.",
    },
    {
      id: "multiplicacion-como-suma",
      name: "Multiplicar como sumar",
      description: "Lee un número junto a una letra como una suma.",
      example: "Si x = 5, entonces 2x = 7.",
    },
    {
      id: "falta-de-cierre",
      name: "Falta de cierre",
      description: "Cree que una expresión como n + 4 «no está terminada» y hay que juntarla o darle un valor.",
      example: "«n + 4 hay que escribirlo n4».",
    },
    {
      id: "letra-alfabeto",
      name: "La letra vale su lugar en el alfabeto",
      description: "Asigna a cada letra un valor fijo según su posición.",
      example: "a = 1, b = 2, x = 24.",
    },
    {
      id: "letras-distintas",
      name: "Letras distintas, valores distintos",
      description: "Cree que dos letras distintas no pueden tener el mismo valor.",
      example: "«x e y no pueden valer los dos 5».",
    },
    {
      id: "orden-operaciones",
      name: "Orden de operaciones",
      description: "Suma o resta antes de multiplicar, o ignora los paréntesis.",
      example: "2 + 3 · 4 = 20.",
    },
    {
      id: "orden-literal",
      name: "Traducción en el orden de lectura",
      description: "Escribe la expresión en el mismo orden en que se leen las palabras.",
      example: "«Cinco menos que un número» → 5 − n.",
    },
    {
      id: "doble-cuadrado",
      name: "Doble y cuadrado",
      description: "Confunde el doble (2n) con el cuadrado (n²).",
      example: "«El doble de n» → n².",
    },
    {
      id: "parentesis-omitido",
      name: "Paréntesis olvidado",
      description: "No agrupa lo que la frase o la expresión pide agrupar.",
      example: "«El triple de la suma de n y 1» → 3n + 1.",
    },
    {
      id: "operacion-inversa",
      name: "Operación en vez de su inversa",
      description: "Aplica la operación del enunciado en lugar de deshacerla.",
      example: "n + 7 = 12 → n = 19.",
    },
    {
      id: "juntar-terminos",
      name: "Juntar lo que no se junta",
      description: "Suma un número con un término que tiene letra.",
      example: "10 + 2g = 12g.",
    },
  ],

  diagnostic: {
    intro:
      "Antes de empezar, 6 preguntas rápidas para saber desde dónde partes. No es un examen: no hay nota y nadie más lo ve.",
    items: [
      {
        id: "d-enteros",
        type: "numeric",
        skill: "enteros",
        prompt: "¿Cuánto es −3 + 8?",
        hint: "Imagina un termómetro: estás en −3 y subes 8 grados.",
        explanation: "Desde −3, subir 8 te deja en 5.",
        answer: 5,
        wrongAnswers: [
          { value: 11, feedback: "Anotado." },
          { value: -11, feedback: "Anotado." },
          { value: -5, feedback: "Anotado." },
        ],
        fallbackFeedback: "Anotado.",
      },
      {
        id: "d-orden-1",
        type: "numeric",
        skill: "orden-operaciones",
        prompt: "¿Cuánto es 2 + 3 · 4?",
        hint: "¿Qué se hace primero: la suma o la multiplicación?",
        explanation: "Primero 3 · 4 = 12, luego 2 + 12 = 14.",
        answer: 14,
        wrongAnswers: [{ value: 20, misconception: "orden-operaciones", feedback: "Anotado." }],
        fallbackFeedback: "Anotado.",
      },
      {
        id: "d-orden-2",
        type: "numeric",
        skill: "orden-operaciones",
        prompt: "¿Cuánto es 3 · (2 + 4)?",
        hint: "Lo que está entre paréntesis va primero.",
        explanation: "Primero 2 + 4 = 6, luego 3 · 6 = 18.",
        answer: 18,
        wrongAnswers: [{ value: 10, misconception: "orden-operaciones", feedback: "Anotado." }],
        fallbackFeedback: "Anotado.",
      },
      {
        id: "d-faltante",
        type: "numeric",
        skill: "numero-faltante",
        prompt: "¿Qué número va en el cuadrado?  □ + 7 = 12",
        hint: "¿Qué número sumado a 7 da 12?",
        explanation: "5 + 7 = 12.",
        answer: 5,
        wrongAnswers: [{ value: 19, misconception: "operacion-inversa", feedback: "Anotado." }],
        fallbackFeedback: "Anotado.",
      },
      {
        id: "d-patron",
        type: "numeric",
        skill: "patrones",
        prompt: "¿Qué número sigue?  3, 7, 11, 15, …",
        hint: "¿Cuánto aumenta cada vez?",
        explanation: "Aumenta de 4 en 4: 15 + 4 = 19.",
        answer: 19,
        wrongAnswers: [],
        fallbackFeedback: "Anotado.",
      },
      {
        id: "d-doble",
        type: "numeric",
        skill: "doble-mitad",
        prompt: "El doble de un número es 14. ¿Cuál es el número?",
        hint: "¿Qué número, multiplicado por 2, da 14?",
        explanation: "7 · 2 = 14.",
        answer: 7,
        wrongAnswers: [{ value: 28, misconception: "operacion-inversa", feedback: "Anotado." }],
        fallbackFeedback: "Anotado.",
      },
    ],
  },

  reinforcements: [
    {
      prerequisite: "patrones",
      title: "Antes de seguir: buscar la regla",
      body: [
        "En una secuencia como 3, 7, 11, 15, mira cuánto cambia de un número al siguiente: aquí, siempre +4.",
        "Buscar la regla que transforma un número en otro es justo lo que vas a hacer con la máquina.",
      ],
      beforeStep: "maquina",
    },
    {
      prerequisite: "numero-faltante",
      title: "Antes de seguir: el número que falta",
      body: [
        "En □ + 7 = 12, la pregunta es: ¿qué número sumado a 7 da 12? Para encontrarlo, deshaces la suma: 12 − 7 = 5.",
        "Ese cuadrado vacío es la idea más antigua del álgebra: un lugar para un número que todavía no conoces.",
      ],
      beforeStep: "maquina",
    },
    {
      prerequisite: "doble-mitad",
      title: "Antes de seguir: doble, triple y mitad",
      body: [
        "El doble de 6 es 2 · 6 = 12. El triple es 3 · 6 = 18. La mitad es 6 ÷ 2 = 3.",
        "Si el doble de un número es 14, para encontrarlo deshaces el doble: 14 ÷ 2 = 7.",
      ],
      beforeStep: "traductor",
    },
    {
      prerequisite: "orden-operaciones",
      title: "Antes de seguir: qué se calcula primero",
      body: [
        "1) Lo que está entre paréntesis. 2) Multiplicaciones y divisiones. 3) Sumas y restas.",
        "Por eso 2 + 3 · 4 = 2 + 12 = 14, y no 20.",
      ],
      beforeStep: "concepto-evaluar",
    },
    {
      prerequisite: "enteros",
      title: "Antes de seguir: sumar con negativos",
      body: [
        "Piensa en un termómetro. −3 + 8: estás en 3 bajo cero y subes 8 grados. Llegas a 5.",
        "Restar es bajar: 2 − 6 = −4.",
      ],
      beforeStep: "concepto-evaluar",
    },
  ],

  activation: {
    challenge: {
      id: "activacion-bateria",
      type: "numeric",
      skill: "variable",
      context:
        "Tu celular está al 80 %. Cada video que ves gasta 2 % de batería. Quieres llegar a la noche con al menos 30 %.",
      prompt: "¿Cuántos videos puedes ver como máximo?",
      hint: "Primero piensa: ¿cuánta batería puedes gastar en total sin bajar de 30 %?",
      explanation: "Puedes gastar 80 − 30 = 50 puntos de batería. Si cada video gasta 2, son 50 ÷ 2 = 25 videos.",
      answer: 25,
      unit: "videos",
      wrongAnswers: [
        {
          value: 40,
          feedback: "Con 40 videos gastarías 80 %: el celular se apagaría. Recuerda que quieres guardar 30 %.",
        },
        {
          value: 50,
          feedback: "50 es la batería que puedes gastar. Pero cada video gasta 2, no 1.",
        },
        {
          value: 15,
          feedback: "Ese 30 % es lo que quieres guardar, no lo que puedes gastar. ¿Cuánto puedes gastar?",
        },
      ],
      fallbackFeedback: "Casi. Piensa en dos pasos: cuánto puedes gastar en total, y cuántos videos caben en eso.",
    },
    reveal: {
      expression: "80 - 2v = 30",
      body: [
        "Lo que acabas de pensar se escribe así. La v son los videos: el número que no sabías.",
        "Acabas de hacer álgebra. Sin fórmulas, sin profesor: solo pensando.",
      ],
    },
    tutorOpening: "¿Cómo lo pensaste? Cuéntame tus pasos, aunque te parezcan obvios.",
    maxExchanges: 3,
  },

  exposition: [
    {
      kind: "story",
      id: "historia",
      title: "3.000 años buscando un nombre para lo que no sabes",
      slides: [
        {
          era: "Egipto · hace unos 3.500 años",
          heading: "«Una cantidad»",
          body: "El escriba Ahmes copió en un papiro problemas como este: «una cantidad y su séptima parte suman 19». No había letras. Lo desconocido se llamaba, simplemente, «una cantidad».",
        },
        {
          era: "Bagdad · siglo IX",
          heading: "«La cosa»",
          body: "Al-Juarismi escribió un libro cuyo título dio nombre a todo esto: al-jabr, de donde viene «álgebra». A lo desconocido lo llamaba shay', «la cosa». Todo seguía escrito con palabras.",
        },
        {
          era: "Europa · siglos XIII a XVI",
          heading: "Frases larguísimas",
          body: "En Europa lo tradujeron como «cosa». Resolver un problema era escribir cosas como «la cosa más tres es igual a diez»… en párrafos enteros.",
        },
        {
          era: "Francia · 1637",
          heading: "La x",
          body: "René Descartes propuso usar las últimas letras del alfabeto (z, y, x) para lo desconocido y las primeras (a, b, c) para lo conocido. La x se quedó.",
        },
        {
          era: "Hoy",
          heading: "Tu turno",
          body: "Más de 3.000 años para llegar a una sola letra. Una letra es eso: un nombre corto para un número que todavía no conoces o que puede cambiar.",
        },
      ],
    },
    {
      kind: "machine",
      id: "maquina",
      title: "La máquina misteriosa",
      intro:
        "Esta máquina transforma cada número que entra siguiendo una regla secreta. Mete números y descubre la regla.",
      variable: "n",
      rule: "2n+1",
      minTries: 3,
      guessPrompt: "Escribe la regla de la máquina. Usa n para el número que entra.",
      wrongAnswers: [
        {
          expression: "2n",
          feedback: "Vas bien: la máquina sí duplica. Pero a cada resultado le pasa algo más. Compara 2n con lo que salió.",
        },
        {
          expression: "n+1",
          feedback: "Bien visto el +1. Pero la salida crece más rápido que n: cuando n sube 1, la salida sube 2.",
        },
        {
          expression: "n+2",
          misconception: "multiplicacion-como-suma",
          feedback: "Prueba tu regla con un número grande, como 10: n + 2 daría 12. ¿Qué dio la máquina?",
        },
      ],
      fallbackFeedback: "Prueba tu regla con uno de los números que metiste. ¿Da lo mismo que la máquina?",
      reveal:
        "La máquina hace 2n + 1: duplica el número que entra y le suma 1. Con una sola expresión describiste infinitas entradas.",
    },
    {
      kind: "concept",
      id: "concepto-variable",
      title: "Una letra, muchos valores",
      body: [
        "En la máquina, n no era un número fijo: era cualquier número que entrara. Por eso se llama variable: puede variar.",
        "A veces la letra es un número concreto que todavía no conoces (como los videos de la batería). A veces puede tomar muchos valores (como en la máquina). En los dos casos, la letra representa un número.",
        "Cuando un número va pegado a una letra, se multiplican: 2n significa 2 · n.",
      ],
      example: {
        label: "Si n = 5",
        lines: ["2n = 2 · 5 = 10", "No es 25: no se pegan los dígitos."],
      },
      warning: "La letra no es un objeto. En 3m, la m no es «mango»: es un número, por ejemplo el precio de un mango.",
    },
    {
      kind: "translator",
      id: "traductor",
      title: "El traductor",
      intro: "Las frases también se pueden escribir en álgebra. Arma cada expresión con las fichas. Usa n para «un número».",
      tasks: [
        {
          id: "traductor-doble",
          phrase: "El doble de un número, más tres",
          answer: "2n+3",
          tiles: ["2", "n", "+", "3", "^2", "-"],
          feedback: "«El doble» es multiplicar por 2: 2n. Después, «más tres».",
        },
        {
          id: "traductor-menos",
          phrase: "Cinco menos que un número",
          answer: "n-5",
          tiles: ["5", "n", "-", "+"],
          feedback: "«Cinco menos que un número» parte del número y le quita cinco: n − 5. El orden de la frase engaña.",
        },
        {
          id: "traductor-triple",
          phrase: "El triple de la suma de un número y uno",
          answer: "3(n+1)",
          tiles: ["3", "(", "n", "+", "1", ")", "-"],
          feedback: "«La suma de un número y uno» va junta: (n + 1). Y el triple de eso: 3(n + 1).",
        },
      ],
    },
    {
      kind: "slider",
      id: "deslizador",
      title: "Una letra, infinitos números",
      intro: "Esta es la máquina 2n + 3. Mueve n y mira cómo cambia el resultado: la letra varía, la expresión es siempre la misma.",
      expression: "2n+3",
      variable: "n",
      min: 0,
      max: 10,
      challenge: {
        prompt: "Reto: encuentra el valor de n que hace que el resultado sea 15.",
        targetValue: 15,
        success: "¡Eso! Con n = 6: 2 · 6 + 3 = 15. Acabas de resolver tu primera ecuación. En M2 aprenderás a hacerlo sin probar.",
      },
    },
    {
      kind: "concept",
      id: "concepto-evaluar",
      title: "Calcular el valor de una expresión",
      body: [
        "Evaluar es reemplazar la letra por su valor y hacer la cuenta.",
        "Primero lo que está entre paréntesis, después las multiplicaciones y al final las sumas y restas.",
      ],
      example: {
        label: "2n + 3 cuando n = 4",
        lines: ["2 · 4 + 3", "8 + 3", "11"],
      },
      warning: "Error común: sumar primero. «2 + 3 = 5 y 5 · 4 = 20» no es correcto.",
    },
  ],

  verification: {
    intro:
      "Ahora comprobemos que lo entendiste. No hay límite de tiempo y pedir una pista no cuenta como error.",
    mastery: {
      pointsRequired: 3,
      minDistinctTypes: 2,
      requireEachConcept: true,
      hintedCredit: 0.5,
      tutorAfterConsecutiveErrors: 2,
      maxItems: 10,
    },
    items: [
      // ── variable ────────────────────────────────────────────────
      {
        id: "v-mangos",
        type: "multiple-choice",
        skill: "variable",
        context: "En una frutería, m es el precio de un mango.",
        prompt: "¿Qué representa 3m?",
        hint: "¿La m es una fruta o un número?",
        explanation: "m es un número (el precio). 3m = 3 · m: el precio de 3 mangos.",
        options: [
          { id: "a", text: "El precio de 3 mangos", correct: true },
          {
            id: "b",
            text: "3 mangos",
            correct: false,
            misconception: "letra-objeto",
            feedback: "La m no es el mango: es su precio, un número. 3m es 3 veces ese número.",
          },
          {
            id: "c",
            text: "3 + m",
            correct: false,
            misconception: "multiplicacion-como-suma",
            feedback: "Un número pegado a una letra significa multiplicar, no sumar: 3m = 3 · m.",
          },
          {
            id: "d",
            text: "Un número de dos cifras que empieza con 3",
            correct: false,
            misconception: "yuxtaposicion",
            feedback: "3m no es «treinta y algo»: no se pegan dígitos. Es 3 · m.",
          },
        ],
      },
      {
        id: "v-2x",
        type: "numeric",
        skill: "variable",
        prompt: "Si x = 5, ¿cuánto vale 2x?",
        hint: "2x significa 2 · x.",
        explanation: "2x = 2 · 5 = 10.",
        answer: 10,
        wrongAnswers: [
          {
            value: 25,
            misconception: "yuxtaposicion",
            feedback: "Parece que pegaste el 2 y el 5. Pero 2x significa 2 · x, no un número de dos cifras.",
          },
          {
            value: 7,
            misconception: "multiplicacion-como-suma",
            feedback: "Sumaste 2 + 5. Cuando un número va pegado a una letra, se multiplican.",
          },
        ],
        fallbackFeedback: "Revisa: 2x significa 2 · x. Reemplaza la x por 5.",
      },
      {
        id: "v-iguales",
        type: "multiple-choice",
        skill: "variable",
        prompt: "¿Pueden x e y tener el mismo valor?",
        hint: "Piensa en x + y = 10. ¿Hay una solución donde valgan lo mismo?",
        explanation: "Sí. Letras distintas pueden valer lo mismo o distinto: en x + y = 10, x = 5 e y = 5 funciona.",
        options: [
          { id: "a", text: "Sí: pueden valer lo mismo o distinto", correct: true },
          {
            id: "b",
            text: "No: letras distintas siempre son números distintos",
            correct: false,
            misconception: "letras-distintas",
            feedback: "Letras distintas pueden valer lo mismo. En x + y = 10, x = 5 e y = 5 funciona.",
          },
          {
            id: "c",
            text: "No: x vale 24 e y vale 25 por su lugar en el alfabeto",
            correct: false,
            misconception: "letra-alfabeto",
            feedback: "Las letras no tienen un valor fijo por su lugar en el alfabeto. Valen lo que el problema diga.",
          },
          {
            id: "d",
            text: "Solo si las dos valen cero",
            correct: false,
            misconception: "letras-distintas",
            feedback: "Pueden ser iguales con cualquier valor, no solo cero: x = 7 e y = 7 también.",
          },
        ],
      },
      {
        id: "v-cierre",
        type: "multiple-choice",
        skill: "variable",
        context: "Ana dice: «n + 4 no está terminado, porque no da un número».",
        prompt: "¿Qué le responderías?",
        hint: "¿n + 4 describe un número, aunque todavía no sepas cuál?",
        explanation: "n + 4 ya es una expresión completa: significa «4 más que n». Cuando sepas n, la calculas.",
        options: [
          { id: "a", text: "Que n + 4 ya está completo: significa «4 más que n»", correct: true },
          {
            id: "b",
            text: "Que tiene razón: hay que juntarlo y escribir n4",
            correct: false,
            misconception: "falta-de-cierre",
            feedback: "n4 se leería como n · 4, que es otra cosa. n + 4 está bien así: no hace falta juntarlo.",
          },
          {
            id: "c",
            text: "Que vale 4, porque la n no es nada",
            correct: false,
            misconception: "letra-ignorada",
            feedback: "La n sí es algo: un número que todavía no sabemos. n + 4 cambia según n.",
          },
          {
            id: "d",
            text: "Que tiene razón: hay que darle un valor a n antes de escribirlo",
            correct: false,
            misconception: "falta-de-cierre",
            feedback: "No hace falta: n + 4 describe todos los casos a la vez. Cuando sepas n, lo calculas.",
          },
        ],
      },
      {
        id: "v-4k",
        type: "numeric",
        skill: "variable",
        prompt: "En 4k = 20, ¿qué número es k?",
        hint: "4k = 4 · k. ¿Qué número multiplicado por 4 da 20?",
        explanation: "4 · 5 = 20, así que k = 5.",
        answer: 5,
        wrongAnswers: [
          {
            value: 16,
            misconception: "multiplicacion-como-suma",
            feedback: "Parece que leíste 4k como 4 + k. Pero 4k significa 4 · k: ¿qué número por 4 da 20?",
          },
          {
            value: 80,
            misconception: "operacion-inversa",
            feedback: "Multiplicaste 4 · 20. Hay que deshacer la multiplicación: ¿qué número por 4 da 20?",
          },
          {
            value: 24,
            misconception: "operacion-inversa",
            feedback: "Sumaste 20 + 4. Hay que deshacer la multiplicación: ¿qué número por 4 da 20?",
          },
        ],
        fallbackFeedback: "Prueba tu respuesta: multiplícala por 4. ¿Da 20?",
      },

      // ── traducir ────────────────────────────────────────────────
      {
        id: "t-doble",
        type: "translate",
        skill: "traducir",
        phrase: "El doble de un número, más tres",
        prompt: "Escribe la expresión. Usa n para el número.",
        hint: "«El doble de un número» es 2n.",
        explanation: "El doble de n es 2n; más tres: 2n + 3.",
        answer: "2n+3",
        variables: ["n"],
        wrongAnswers: [
          {
            expression: "n^2+3",
            misconception: "doble-cuadrado",
            feedback: "n² es n · n, el cuadrado. «El doble» es 2 · n.",
          },
          {
            expression: "2(n+3)",
            misconception: "parentesis-omitido",
            feedback: "Eso es «el doble de (un número más tres)». La frase dice: primero el doble, después más tres.",
          },
          {
            expression: "2+n+3",
            misconception: "multiplicacion-como-suma",
            feedback: "«El doble» es multiplicar por 2, no sumar 2.",
          },
        ],
        fallbackFeedback: "Arma la frase por partes: primero «el doble de un número», después «más tres».",
      },
      {
        id: "t-menos",
        type: "translate",
        skill: "traducir",
        phrase: "Cinco menos que un número",
        prompt: "Escribe la expresión. Usa n para el número.",
        hint: "Si el número fuera 10, ¿cuánto sería «cinco menos que 10»?",
        explanation: "Partes del número y le quitas cinco: n − 5.",
        answer: "n-5",
        variables: ["n"],
        wrongAnswers: [
          {
            expression: "5-n",
            misconception: "orden-literal",
            feedback: "Cuidado con el orden: «cinco menos que un número» es el número con cinco menos. Prueba con n = 10: debería dar 5.",
          },
        ],
        fallbackFeedback: "Prueba con un número concreto, como 10: «cinco menos que 10» es 5. ¿Tu expresión da 5 con n = 10?",
      },
      {
        id: "t-triple",
        type: "translate",
        skill: "traducir",
        phrase: "El triple de la suma de un número y uno",
        prompt: "Escribe la expresión. Usa n para el número.",
        hint: "Primero arma «la suma de un número y uno». Después triplica todo eso.",
        explanation: "La suma va junta, (n + 1), y el triple de eso es 3(n + 1).",
        answer: "3(n+1)",
        variables: ["n"],
        wrongAnswers: [
          {
            expression: "3n+1",
            misconception: "parentesis-omitido",
            feedback: "Así solo triplicas el número. La frase pide el triple de la suma: (n + 1) va junta.",
          },
          {
            expression: "3+n+1",
            misconception: "multiplicacion-como-suma",
            feedback: "«El triple» es multiplicar por 3, no sumar 3.",
          },
        ],
        fallbackFeedback: "Usa paréntesis para agrupar «la suma de un número y uno».",
      },
      {
        id: "t-mitad",
        type: "multiple-choice",
        skill: "traducir",
        prompt: "¿Qué frase dice lo mismo que n/2 − 1?",
        hint: "n/2 significa n dividido entre 2. ¿Qué se hace primero?",
        explanation: "n/2 es la mitad de n; luego se resta 1.",
        options: [
          { id: "a", text: "La mitad de un número, menos uno", correct: true },
          {
            id: "b",
            text: "Uno menos la mitad de un número",
            correct: false,
            misconception: "orden-literal",
            feedback: "Eso sería 1 − n/2. En la resta, el orden importa.",
          },
          {
            id: "c",
            text: "El doble de un número, menos uno",
            correct: false,
            feedback: "n/2 es dividir entre 2: la mitad, no el doble.",
          },
          {
            id: "d",
            text: "La mitad de (un número menos uno)",
            correct: false,
            misconception: "parentesis-omitido",
            feedback: "Eso sería (n − 1)/2: primero restar y luego dividir. En n/2 − 1 primero se divide.",
          },
        ],
      },
      {
        id: "t-plan",
        type: "expression",
        skill: "traducir",
        context: "Un plan de datos cuesta 10 al mes, más 2 por cada gigabyte extra que uses.",
        prompt: "Escribe el costo total si usas g gigabytes extra.",
        hint: "Separa: ¿qué se paga siempre? ¿Qué se paga por cada giga?",
        explanation: "Siempre pagas 10, y 2 por cada giga: 10 + 2g.",
        answer: "10+2g",
        variables: ["g"],
        wrongAnswers: [
          {
            expression: "12g",
            misconception: "juntar-terminos",
            feedback: "10 + 2g no se puede juntar en 12g: el 10 es fijo y solo el 2 se multiplica por g. Con g = 0 deberías pagar 10.",
          },
          {
            expression: "2+10g",
            feedback: "Así cada giga costaría 10. Revisa: ¿qué número se multiplica por los gigas?",
          },
          {
            expression: "10g+2",
            feedback: "Así cada giga costaría 10. Revisa: ¿qué número se multiplica por los gigas?",
          },
        ],
        fallbackFeedback: "Prueba tu expresión con g = 0 (debería dar 10) y con g = 1 (debería dar 12).",
      },

      // ── evaluar ─────────────────────────────────────────────────
      {
        id: "e-2n3",
        type: "numeric",
        skill: "evaluar",
        prompt: "Calcula 2n + 3 cuando n = 4.",
        hint: "Reemplaza: 2 · 4 + 3. ¿Qué haces primero?",
        explanation: "2 · 4 + 3 = 8 + 3 = 11.",
        answer: 11,
        wrongAnswers: [
          {
            value: 20,
            misconception: "orden-operaciones",
            feedback: "Sumaste antes de multiplicar. Primero 2 · 4 = 8, después + 3.",
          },
          {
            value: 27,
            misconception: "yuxtaposicion",
            feedback: "Leíste 2n como 24. Es 2 · 4.",
          },
          {
            value: 9,
            misconception: "multiplicacion-como-suma",
            feedback: "2n es 2 · n, no 2 + n.",
          },
        ],
        fallbackFeedback: "Reemplaza n por 4 y haz primero la multiplicación.",
      },
      {
        id: "e-4a",
        type: "numeric",
        skill: "evaluar",
        prompt: "Si a = 3, ¿cuánto vale 5 + 4a?",
        hint: "4a = 4 · a. Primero la multiplicación.",
        explanation: "5 + 4 · 3 = 5 + 12 = 17.",
        answer: 17,
        wrongAnswers: [
          {
            value: 27,
            misconception: "orden-operaciones",
            feedback: "Sumaste 5 + 4 antes de multiplicar. Primero 4 · 3 = 12.",
          },
          {
            value: 48,
            misconception: "yuxtaposicion",
            feedback: "Leíste 4a como 43. Es 4 · 3.",
          },
          {
            value: 12,
            misconception: "multiplicacion-como-suma",
            feedback: "4a es 4 · a, no 4 + a.",
          },
        ],
        fallbackFeedback: "Reemplaza a por 3: 5 + 4 · 3. ¿Qué va primero?",
      },
      {
        id: "e-parentesis",
        type: "numeric",
        skill: "evaluar",
        prompt: "Si n = 6, ¿cuánto vale 3(n − 2)?",
        hint: "Lo que está entre paréntesis va primero.",
        explanation: "3(6 − 2) = 3 · 4 = 12.",
        answer: 12,
        wrongAnswers: [
          {
            value: 16,
            misconception: "parentesis-omitido",
            feedback: "Calculaste 3 · 6 − 2. El paréntesis dice que primero se resta: 6 − 2.",
          },
        ],
        fallbackFeedback: "Primero el paréntesis: 6 − 2. Después multiplica por 3.",
      },
      {
        id: "e-correr",
        type: "numeric",
        skill: "evaluar",
        context: "Corriendo a 5 metros por segundo, la distancia que recorres en t segundos es d = 5t.",
        prompt: "¿Cuántos metros recorres en 12 segundos?",
        hint: "d = 5 · t. Reemplaza t por 12.",
        explanation: "d = 5 · 12 = 60 metros.",
        answer: 60,
        unit: "metros",
        wrongAnswers: [
          {
            value: 17,
            misconception: "multiplicacion-como-suma",
            feedback: "Sumaste 5 + 12. 5t significa 5 · t.",
          },
          {
            value: 512,
            misconception: "yuxtaposicion",
            feedback: "Pegaste el 5 y el 12. 5t significa 5 · t.",
          },
        ],
        fallbackFeedback: "Reemplaza t por 12 en d = 5 · t.",
      },
      {
        id: "e-error-lucia",
        type: "multiple-choice",
        skill: "evaluar",
        context: "Lucía calculó 2n + 3 con n = 4 así: «2 + 3 = 5, y 5 · 4 = 20».",
        prompt: "¿Dónde está el error?",
        hint: "Repasa el orden: ¿qué se calcula primero en 2 · 4 + 3?",
        explanation: "Sumó antes de multiplicar. Lo correcto es 2 · 4 + 3 = 8 + 3 = 11.",
        options: [
          { id: "a", text: "Sumó antes de multiplicar", correct: true },
          {
            id: "b",
            text: "Tenía que reemplazar 2n por 24",
            correct: false,
            misconception: "yuxtaposicion",
            feedback: "2n con n = 4 es 2 · 4 = 8, no 24: no se pegan los dígitos.",
          },
          {
            id: "c",
            text: "No hay error: da 20",
            correct: false,
            misconception: "orden-operaciones",
            feedback: "Sí hay un error: la multiplicación va antes que la suma. 2 · 4 + 3 = 11.",
          },
          {
            id: "d",
            text: "Tenía que sumar todo: 2 + 4 + 3",
            correct: false,
            misconception: "multiplicacion-como-suma",
            feedback: "2n es 2 · n: se multiplica, no se suma.",
          },
        ],
      },
      {
        id: "e-dos-letras",
        type: "numeric",
        skill: "evaluar",
        prompt: "Si x = 2 e y = 5, ¿cuánto vale 3x + y?",
        hint: "Reemplaza cada letra por su valor: 3 · 2 + 5.",
        explanation: "3 · 2 + 5 = 6 + 5 = 11.",
        answer: 11,
        wrongAnswers: [
          {
            value: 37,
            misconception: "yuxtaposicion",
            feedback: "Leíste 3x como 32. Es 3 · 2.",
          },
          {
            value: 10,
            misconception: "multiplicacion-como-suma",
            feedback: "3x es 3 · x, no 3 + x.",
          },
          {
            value: 21,
            misconception: "orden-operaciones",
            feedback: "Calculaste 3 · (2 + 5). Sin paréntesis, primero 3 · 2 y después + 5.",
          },
        ],
        fallbackFeedback: "Reemplaza x por 2 e y por 5. Primero la multiplicación.",
      },
    ],
  },

  connections: [
    {
      id: "fisica",
      discipline: "Física",
      title: "El GPS piensa en letras",
      body: [
        "Cuando una app de mapas calcula cuánto vas a tardar, usa una relación que en física se escribe d = v · t.",
        "d es la distancia, v la velocidad y t el tiempo. Son variables: cambian en cada viaje, pero la relación es siempre la misma.",
      ],
      formula: "d = v · t",
      check: {
        id: "conexion-fisica",
        type: "multiple-choice",
        skill: "variable",
        prompt: "Si vas el doble de rápido durante el mismo tiempo, ¿qué pasa con la distancia?",
        hint: "En d = v · t, ¿qué pasa con d si v se multiplica por 2 y t no cambia?",
        explanation: "Si v se duplica y t no cambia, d = v · t también se duplica.",
        options: [
          { id: "a", text: "Se duplica", correct: true },
          {
            id: "b",
            text: "Se queda igual",
            correct: false,
            feedback: "Si v se multiplica por 2 y t no cambia, v · t también se multiplica por 2.",
          },
          {
            id: "c",
            text: "Se reduce a la mitad",
            correct: false,
            feedback: "Ir más rápido el mismo tiempo te lleva más lejos, no menos.",
          },
        ],
      },
    },
    {
      id: "quimica",
      discipline: "Química",
      title: "La fórmula del agua",
      body: [
        "Una molécula de agua, H₂O, tiene 2 átomos de hidrógeno y 1 de oxígeno.",
        "En n moléculas hay 2n átomos de hidrógeno y n de oxígeno. Los químicos usan variables para contar cosas demasiado pequeñas para contarlas una por una.",
      ],
      formula: "n moléculas de H₂O → 2n átomos de H",
      check: {
        id: "conexion-quimica",
        type: "numeric",
        skill: "evaluar",
        prompt: "¿Cuántos átomos de hidrógeno hay en 50 moléculas de agua?",
        hint: "Hay 2n átomos de hidrógeno. Reemplaza n por 50.",
        explanation: "2 · 50 = 100 átomos de hidrógeno.",
        answer: 100,
        unit: "átomos",
        wrongAnswers: [
          {
            value: 52,
            misconception: "multiplicacion-como-suma",
            feedback: "2n es 2 · n, no 2 + n.",
          },
          {
            value: 250,
            misconception: "yuxtaposicion",
            feedback: "Pegaste el 2 y el 50. 2n es 2 · 50.",
          },
          {
            value: 50,
            feedback: "50 son las moléculas. Cada una tiene 2 átomos de hidrógeno.",
          },
        ],
        fallbackFeedback: "Cada molécula tiene 2 átomos de hidrógeno. ¿Cuántos hay en 50?",
      },
    },
    {
      id: "historia",
      discipline: "Historia",
      title: "3.000 años para una letra",
      body: [
        "Pasamos de «una cantidad» (Egipto) a «la cosa» (al-Juarismi) y a la x (Descartes, 1637).",
        "Una buena notación no es un detalle: permitió escribir en una línea lo que antes ocupaba un párrafo, y eso aceleró la ciencia.",
      ],
      check: {
        id: "conexion-historia",
        type: "multiple-choice",
        skill: "variable",
        prompt: "¿Qué ventaja tiene escribir x en lugar de «una cantidad»?",
        hint: "Piensa en los párrafos larguísimos de «la cosa».",
        explanation: "La x es corta y se puede operar como cualquier número: eso hace que los problemas quepan en una línea.",
        options: [
          { id: "a", text: "Es más corta y se puede operar como un número", correct: true },
          {
            id: "b",
            text: "Hace que el problema sea más difícil",
            correct: false,
            feedback: "Al contrario: escribirlo corto lo vuelve más fácil de manejar.",
          },
          {
            id: "c",
            text: "La x tiene un valor fijo que hay que memorizar",
            correct: false,
            misconception: "letra-alfabeto",
            feedback: "La x no tiene un valor fijo: vale lo que el problema diga.",
          },
        ],
      },
    },
  ],

  spacing: {
    intervalsDays: [1, 3, 7, 14],
    itemsPerReview: 3,
  },

  project: {
    title: "Tu propia fórmula",
    intro: "Elige algo de tu vida y descríbelo con una fórmula. Al final tendrás una tarjeta para compartir.",
    situations: [
      {
        id: "celular",
        label: "Plan de celular",
        prompt: "¿Cuánto pagas según los gigas extra que uses?",
        example: { variable: "g", meaning: "gigas extra que uso en el mes", expression: "10+2g" },
      },
      {
        id: "receta",
        label: "Receta para varias personas",
        prompt: "¿Cuánto de un ingrediente necesitas según cuántas personas comen?",
        example: { variable: "p", meaning: "personas que van a comer", expression: "150p" },
      },
      {
        id: "ahorro",
        label: "Ahorro",
        prompt: "¿Cuánto tendrás ahorrado según las semanas?",
        example: { variable: "s", meaning: "semanas ahorrando", expression: "20+5s" },
      },
      {
        id: "pantalla",
        label: "Tiempo de pantalla",
        prompt: "¿Cuántos minutos pasas en el celular según los videos que ves?",
        example: { variable: "v", meaning: "videos que veo", expression: "3v+15" },
      },
      {
        id: "otra",
        label: "Otra situación",
        prompt: "Piensa en algo que cambie y que se pueda contar.",
        example: { variable: "h", meaning: "horas de práctica", expression: "5h" },
      },
    ],
    valuesToEvaluate: 3,
    rubric: [
      { id: "letra-definida", label: "La letra está definida y aparece en la fórmula", automatic: true },
      { id: "tiene-sentido", label: "La fórmula tiene sentido para la situación", automatic: false },
      { id: "calculos-correctos", label: "Los cálculos son correctos", automatic: true },
    ],
    shareCardFooter: "Álgebra · M1 — Todo está conectado.",
  },
} satisfies ModuleInput;
