import { z } from "zod";

/**
 * Esquemas del contenido pedagógico.
 *
 * El contenido es datos: las pantallas lo renderizan, el motor lo interpreta y los tests lo validan.
 * Las expresiones algebraicas se escriben como texto plano ("2n+3", "3(n+1)", "n/2-1") y las
 * interpreta el verificador de expresiones de @repo/engine.
 */

const id = z
  .string()
  .min(1)
  .regex(/^[a-z0-9-]+$/, "Los ids usan minúsculas, números y guiones");
const text = z.string().min(1);

export const misconceptionSchema = z.object({
  id,
  name: text,
  description: text,
  /** Ejemplo corto del error, para la vista del facilitador. */
  example: text,
});

export const prerequisiteSchema = z.object({
  id,
  name: text,
  description: text,
});

export const conceptSchema = z.object({
  id,
  name: text,
  objective: text,
  /** Ids de prerrequisitos o de otros conceptos del módulo. */
  requires: z.array(id),
});

/** Feedback para una respuesta incorrecta conocida, ligada a un error típico. */
const wrongNumericSchema = z.object({
  value: z.number(),
  misconception: id.optional(),
  feedback: text,
});

const wrongExpressionSchema = z.object({
  expression: text,
  misconception: id.optional(),
  feedback: text,
});

const itemBase = {
  id,
  /** Concepto (en verificación) o prerrequisito (en diagnóstico) que mide el ejercicio. */
  skill: id,
  prompt: text,
  /** Contexto opcional que se muestra antes del enunciado (una situación, una fórmula). */
  context: z.string().optional(),
  hint: text,
  /** Se muestra al acertar: refuerza el porqué. */
  explanation: text,
};

export const multipleChoiceItemSchema = z.object({
  ...itemBase,
  type: z.literal("multiple-choice"),
  options: z
    .array(
      z.object({
        id,
        text,
        correct: z.boolean(),
        /** Obligatorio en las incorrectas (lo verifican los tests). */
        feedback: z.string().optional(),
        misconception: id.optional(),
      }),
    )
    .min(2),
});

export const numericItemSchema = z.object({
  ...itemBase,
  type: z.literal("numeric"),
  answer: z.number(),
  tolerance: z.number().nonnegative().default(0),
  unit: z.string().optional(),
  wrongAnswers: z.array(wrongNumericSchema),
  /** Feedback para una respuesta incorrecta que no coincide con ningún error conocido. */
  fallbackFeedback: text,
});

const expressionFields = {
  answer: text,
  /** Letras permitidas en la respuesta. */
  variables: z.array(z.string().regex(/^[a-z]$/)).min(1),
  wrongAnswers: z.array(wrongExpressionSchema),
  fallbackFeedback: text,
};

/** Escribir una expresión a partir de una situación. */
export const expressionItemSchema = z.object({
  ...itemBase,
  type: z.literal("expression"),
  ...expressionFields,
});

/** Traducir una frase a una expresión. */
export const translateItemSchema = z.object({
  ...itemBase,
  type: z.literal("translate"),
  phrase: text,
  ...expressionFields,
});

export const itemSchema = z.discriminatedUnion("type", [
  multipleChoiceItemSchema,
  numericItemSchema,
  expressionItemSchema,
  translateItemSchema,
]);

export const reinforcementSchema = z.object({
  prerequisite: id,
  title: text,
  body: z.array(text).min(1),
  /** Paso de la exposición antes del cual se muestra. */
  beforeStep: id,
});

const storyStep = z.object({
  kind: z.literal("story"),
  id,
  title: text,
  slides: z
    .array(
      z.object({
        era: z.string().optional(),
        heading: text,
        body: text,
      }),
    )
    .min(2),
});

const conceptStep = z.object({
  kind: z.literal("concept"),
  id,
  title: text,
  body: z.array(text).min(1),
  example: z
    .object({
      label: text,
      lines: z.array(text).min(1),
    })
    .optional(),
  warning: z.string().optional(),
});

const machineStep = z.object({
  kind: z.literal("machine"),
  id,
  title: text,
  intro: text,
  variable: z.string().regex(/^[a-z]$/),
  /** Regla oculta de la máquina. */
  rule: text,
  /** Números que el estudiante debe probar como mínimo antes de adivinar. */
  minTries: z.number().int().positive(),
  guessPrompt: text,
  wrongAnswers: z.array(wrongExpressionSchema),
  fallbackFeedback: text,
  reveal: text,
});

const translatorStep = z.object({
  kind: z.literal("translator"),
  id,
  title: text,
  intro: text,
  tasks: z
    .array(
      z.object({
        id,
        phrase: text,
        answer: text,
        /** Fichas disponibles (incluye distractores). */
        tiles: z.array(text).min(2),
        feedback: text,
      }),
    )
    .min(1),
});

const sliderStep = z.object({
  kind: z.literal("slider"),
  id,
  title: text,
  intro: text,
  expression: text,
  variable: z.string().regex(/^[a-z]$/),
  min: z.number().int(),
  max: z.number().int(),
  challenge: z.object({
    prompt: text,
    targetValue: z.number(),
    success: text,
  }),
});

export const expositionStepSchema = z.discriminatedUnion("kind", [
  storyStep,
  conceptStep,
  machineStep,
  translatorStep,
  sliderStep,
]);

export const masteryRulesSchema = z.object({
  pointsRequired: z.number().positive(),
  minDistinctTypes: z.number().int().positive(),
  requireEachConcept: z.boolean(),
  /** Puntos por acierto tras pedir pista. */
  hintedCredit: z.number().min(0).max(1),
  /** Errores seguidos tras los que interviene el tutor. */
  tutorAfterConsecutiveErrors: z.number().int().positive(),
  /** Ejercicios tras los que se hace una pausa sin bloquear. */
  maxItems: z.number().int().positive(),
});

export const connectionSchema = z.object({
  id,
  discipline: text,
  title: text,
  body: z.array(text).min(1),
  formula: z.string().optional(),
  check: itemSchema,
});

export const projectSchema = z.object({
  title: text,
  intro: text,
  situations: z
    .array(
      z.object({
        id,
        label: text,
        prompt: text,
        example: z.object({
          variable: z.string().regex(/^[a-z]$/),
          meaning: text,
          expression: text,
        }),
      }),
    )
    .min(2),
  /** Cuántos valores debe calcular el estudiante. */
  valuesToEvaluate: z.number().int().positive(),
  rubric: z
    .array(
      z.object({
        id,
        label: text,
        /** true = lo verifica el motor; false = lo juzga el tutor. */
        automatic: z.boolean(),
      }),
    )
    .min(1),
  shareCardFooter: text,
});

export const moduleSchema = z.object({
  id,
  discipline: text,
  number: z.number().int().positive(),
  title: text,
  subtitle: text,
  estimatedMinutes: z.number().int().positive(),
  prerequisites: z.array(prerequisiteSchema),
  concepts: z.array(conceptSchema).min(1),
  misconceptions: z.array(misconceptionSchema),
  diagnostic: z.object({
    intro: text,
    items: z.array(itemSchema).min(1),
  }),
  reinforcements: z.array(reinforcementSchema),
  activation: z.object({
    challenge: numericItemSchema,
    reveal: z.object({
      expression: text,
      body: z.array(text).min(1),
    }),
    tutorOpening: text,
    maxExchanges: z.number().int().positive(),
  }),
  exposition: z.array(expositionStepSchema).min(1),
  verification: z.object({
    intro: text,
    items: z.array(itemSchema).min(1),
    mastery: masteryRulesSchema,
  }),
  connections: z.array(connectionSchema).min(1),
  spacing: z.object({
    intervalsDays: z.array(z.number().int().positive()).min(1),
    itemsPerReview: z.number().int().positive(),
  }),
  project: projectSchema,
});

export type Misconception = z.infer<typeof misconceptionSchema>;
export type Prerequisite = z.infer<typeof prerequisiteSchema>;
export type Concept = z.infer<typeof conceptSchema>;
export type MultipleChoiceItem = z.infer<typeof multipleChoiceItemSchema>;
export type NumericItem = z.infer<typeof numericItemSchema>;
export type ExpressionItem = z.infer<typeof expressionItemSchema>;
export type TranslateItem = z.infer<typeof translateItemSchema>;
export type Item = z.infer<typeof itemSchema>;
export type ItemType = Item["type"];
export type Reinforcement = z.infer<typeof reinforcementSchema>;
export type ExpositionStep = z.infer<typeof expositionStepSchema>;
export type MasteryRules = z.infer<typeof masteryRulesSchema>;
export type Connection = z.infer<typeof connectionSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Module = z.infer<typeof moduleSchema>;
/** Tipo de entrada del módulo (antes de aplicar valores por defecto de zod). */
export type ModuleInput = z.input<typeof moduleSchema>;
