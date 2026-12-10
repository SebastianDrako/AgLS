---
name: co-crear-modulo
description: Co-crear un módulo de un curso de AgLS junto con el tutor. Usar cuando el tutor quiera escribir, planear, revisar o mejorar un módulo o un curso en courses/, o pida "hagamos el módulo de X".
---

# Co-crear un módulo con el tutor

El tutor es quien sabe del tema y tiene el método; tú pones la estructura, la
redacción y las actividades. Trabaja en conversación, no de un solo golpe.

## 1. Entender (antes de escribir)

Lee `CLAUDE.md`, `docs/formato-de-cursos.md` y el `course.yaml` del curso, y
mira un módulo ya escrito para copiar el tono. Luego pregunta al tutor solo lo
que falte, en pocas preguntas:

- ¿Qué debe poder **hacer o explicar** la persona al terminar?
- ¿Qué idea central no puede faltar? ¿Qué confusión común hay que deshacer?
- ¿Qué parte nace de la lógica natural y qué parte de una necesidad?
- ¿Hay un ejemplo, historia o actividad que el tutor ya use?

## 2. Proponer un esquema

Antes de escribir el módulo, muestra un esquema corto: objetivos, secciones y
qué bloque usará cada idea (texto, `translation`, `narrate`, `interactive`,
`quiz`...). Cada idea central por al menos dos caminos. Espera el visto bueno.

## 3. Escribir

- `python3 tools/agls.py new-module <curso> <id> --title "..."` crea el archivo
  y lo registra en `course.yaml` (si estaba `planeado`, pasa a `borrador`).
- Lenguaje natural, frases cortas, tuteo, para adultos. Primero la intuición,
  luego el símbolo, luego su `translation`.
- `narrate` escrito para el oído, sin símbolos.
- 1 a 3 `quiz` con `explanation` y `hint`; las opciones incorrectas deben ser
  errores plausibles, no absurdos.
- Si una idea pide manipular y no hay widget, propón uno (skill `crear-widget`)
  en vez de forzar otro.
- Nada de datos históricos o citas inventadas. Si no estás seguro, márcalo con
  un `callout` de tipo `ojo` dirigido al tutor o pregúntale.

## 4. Verificar y entregar

1. `python3 tools/agls.py validate <curso>`: sin errores.
2. `python3 tools/agls.py serve` y revisa el módulo en el navegador si puedes.
3. Deja el módulo en `status: borrador` y resume al tutor qué escribiste, qué
   decisiones tomaste y qué necesita revisar.
