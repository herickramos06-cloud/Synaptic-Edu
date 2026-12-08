import { z } from "zod";

/**
 * Lo que la pantalla envía al servidor para hablar con el tutor. La pantalla solo manda ids y
 * respuestas del estudiante: el servidor arma el contexto a partir del contenido, así nadie
 * puede cambiar las instrucciones del tutor desde el navegador.
 */
export const tutorRequestSchema = z.object({
  purpose: z.enum(["activation", "verification-help", "project-feedback"]),
  moduleId: z.string().max(60),
  itemId: z.string().max(60).optional(),
  studentAnswers: z.array(z.string().max(120)).max(6).optional(),
  misconceptionId: z.string().max(60).optional(),
  project: z
    .object({
      situationId: z.string().max(60),
      variable: z.string().max(1),
      meaning: z.string().max(120),
      expression: z.string().max(80),
      values: z.array(z.object({ input: z.number(), output: z.number() })).max(5),
    })
    .optional(),
  history: z
    .array(z.object({ role: z.enum(["student", "tutor"]), text: z.string().max(2000) }))
    .max(40),
});

export type TutorRequest = z.infer<typeof tutorRequestSchema>;
export type TutorRequestBase = Omit<TutorRequest, "history">;
