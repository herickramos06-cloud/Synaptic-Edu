# Plan definitivo — Ecosistema Educativo Adaptativo

> Documento vivo. Base: Auditoría 360° (junio 2026) + ajuste del comité (7 dic 2026).

## Principio rector

**Construir para validar.** La auditoría asumía que construir era lo caro (US$25–45K, 6 meses, cofundador
técnico como requisito). Con desarrollo asistido por IA el prototipo cuesta días. El riesgo cambia de
"no puedo construir" a "construir algo que nadie quiere". Por eso:

1. M1 se construye ya, **como instrumento de validación** (reemplaza al prototipo de papel).
2. **Código sin arrepentimiento:** mientras se valida, solo se construye lo que sirve con cualquier
   resultado de las entrevistas.
3. Nada de contenido más allá de M1 hasta que 3–5 estudiantes reales hayan usado M1.

| Se construye ya | Espera a la validación |
|---|---|
| Motor pedagógico, tutor, sistema de diseño | Contenido de M2–M3 |
| Cuentas, consentimiento parental, base de datos | Gamificación y capa social |
| Despliegue, vista del facilitador, medición | Pagos, otras disciplinas |

## Decisiones firmes

| Decisión | Por qué |
|---|---|
| Un solo stack TypeScript (Next.js + paquetes TS). Sin Python hasta que el espaciado use ML | Un runtime, un equipo, menos costo. Intervalos fijos 1/3/7/14 no necesitan Python |
| Contenido como datos validados por esquema, no escrito dentro de las pantallas | Revisable por docentes, reutilizable para otras disciplinas, testeable |
| IA detrás de una interfaz (`TutorProvider`), con modo simulado sin clave | Mitiga la dependencia de proveedor (riesgo #1 de la auditoría) y permite probar sin costo |
| Prototipo sin datos personales (sesión anónima, progreso local) | Se puede probar con menores bajo consentimiento parental en papel. Cuentas + consentimiento digital en Fase 2 |
| Marca configurable en un solo lugar (`apps/web/lib/brand.ts`) | El nombre no bloquea el código |
| Cifras de mercado de la auditoría marcadas como **no verificadas** | No tienen fuente. Verificar antes de usarlas con inversionistas o fondos |

## Fases y puertas

| Fase | Qué | Quién | Puerta para pasar |
|---|---|---|---|
| 0 — 7 dic (noche) | Fundaciones, M1 jugable, kit de validación | Claude | M1 completo en móvil; lint, tipos y tests verdes |
| 1 — Semanas 1–2 | 10 entrevistas, 3–5 sesiones con M1, elegir nombre | Fundador (Claude ajusta) | 7/10 describen el dolor sin sugerencia; 3/5 terminan M1 y explican la conexión con sus palabras |
| 2 — Semanas 3–6 | M2–M3, tutor real, cuentas + consentimiento parental, repaso espaciado real, panel de padres | Claude construye, fundador valida | 10–20 usuarios beta; retención D7 y tasa de completado medidas |
| 3 — Meses 2–4 | Piloto 30 días con un colegio (año escolar arranca en marzo en PE/CL/AR), gamificación básica | Fundador lidera | Datos del piloto + reporte entregado al colegio |
| 4 — Meses 4–6+ | Pagos (Stripe + MercadoPago), 2ª disciplina, lanzamiento | Ambos | 1.000 usuarios / 50 premium (meta de la auditoría) |

## Meta 1 de enero de 2027: beta privada M1–M3

| Semana | Claude | Fundador |
|---|---|---|
| 7–13 dic | M1 jugable; ajustes según entrevistas | Entrevistas 1–5; nombre |
| 14–20 dic | Cuentas, consentimiento parental, base de datos, despliegue | Pruebas de M1 con 3–5 estudiantes; entrevistas 6–10; crear cuentas de hosting y clave de API |
| 21–27 dic | M2 + correcciones de M1 con datos | Revisar M2 |
| 28 dic–1 ene | M3, repasos reales, panel básico de padres → beta privada | Invitar primeros usuarios |

## Lo que solo puede hacer el fundador

- Entrevistas y sesiones de prueba (kit en [`validacion/`](validacion/)).
- Elegir nombre y verificar disponibilidad de dominio y marca ([`nombres.md`](nombres.md)).
- Crear cuentas (hosting, base de datos, Anthropic) y guardar claves en `.env.local`.
- Buscar un responsable técnico humano (ya no bloquea la validación, pero sí la operación con menores).
- Revisión legal del consentimiento parental antes de usuarios sin supervisión.
