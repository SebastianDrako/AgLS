# Formato de cursos de AgLS

Un curso es una carpeta dentro de `courses/`. Todo es texto plano (YAML y
Markdown), así que se puede leer, revisar en Git y escribir con ayuda de un
agente.

```
courses/<id-del-curso>/
├── course.yaml          ← datos del curso y orden de los módulos
├── modules/<id>.md      ← un archivo por módulo
└── assets/              ← audios, videos, imágenes del curso
```

El ejemplo vivo de todo lo que sigue está en `courses/galeria-de-bloques/`.

## `course.yaml`

```yaml
title: Reaprender las matemáticas
description: >
  Dos o tres frases. Admite **Markdown**.
authors: [Nombre del tutor]
language: es              # idioma de la voz del navegador
level: adultos, sin requisitos previos
duration: 1 a 3 días
certificate: true         # ofrece certificado al terminar todos los módulos
tags: [matemáticas]
modules:
  - id: bienvenida        # = modules/bienvenida.md
    title: "Bienvenida: las matemáticas como un idioma"
    status: borrador
  - id: conjuntos
    title: Conjuntos
    status: planeado      # aún sin archivo; se muestra como «próximamente»
    summary: Qué es un conjunto.
```

### Estados de un módulo

| status | Significa | ¿Necesita archivo? |
|---|---|---|
| `planeado` | Está en el temario pero no se ha escrito | No |
| `borrador` | Escrito, falta que el tutor lo revise | Sí |
| `publicado` | Revisado y aprobado por el tutor | Sí |

Solo el tutor pasa un módulo a `publicado`.

## Módulos (`modules/<id>.md`)

Empiezan con un frontmatter YAML y siguen con Markdown:

```markdown
---
title: La multiplicación egipcia
summary: Una frase.
duration: 20 min
objectives:
  - Algo que la persona podrá hacer o explicar al terminar.
---

Texto en **Markdown**. Fórmulas en línea con $a \times b$ y en bloque con

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$
```

Para escribir un signo de dólar literal: `\$`.

## Bloques especiales

Un bloque especial es un bloque de código cuyo lenguaje es el tipo de bloque y
cuyo contenido es YAML:

````markdown
```quiz
question: ¿...?
options: [A, B]
answer: 0
```
````

Consejo de YAML: si un texto tiene `:`, `#`, empieza con un símbolo o tiene
`\` de LaTeX, ponlo entre comillas dobles y duplica las barras (`"$\\frac{1}{2}$"`).
Sin comillas, las barras simples funcionan (`meaning: Es $\frac{1}{2}$`).

| Bloque | Para qué | Campos (obligatorios en **negrita**) |
|---|---|---|
| `translation` | Traducir un símbolo a lenguaje natural | **symbol** (LaTeX), **read** (cómo se lee), **meaning** (qué significa), example, origin (¿lógica natural o necesidad?) |
| `narrate` | Texto leído en voz alta por el navegador | **text** (escrito para el oído, sin símbolos), title |
| `audio` | Grabación propia | **src**, title, transcript (recomendado) |
| `video` | Archivo o YouTube | **src**, title, transcript (recomendado), poster |
| `image` | Imagen | **src**, **alt** (descripción para quien no ve), caption |
| `interactive` | Actividad manipulable | **widget**, title, instructions, params |
| `quiz` | Pregunta de comprobación | **question**, **options**, **answer** (índice desde 0), explanation, hint |
| `callout` | Recuadro destacado | **text**, kind (`idea`, `ojo`, `historia`, `pregunta`), title |

Las rutas de `src` son relativas a la carpeta del curso (`assets/voz.mp3`) o
una URL `https://`.

## Widgets disponibles

Viven en `LMS/widgets/<nombre>.js`. El validador avisa si un módulo pide uno que
no existe.

| widget | Qué hace | params |
|---|---|---|
| `egyptian-multiplication` | Duplicar, arrastrar filas a una canasta y ver el producto. Narra los pasos. | `a`, `b`, `narrate` (true/false) |
| `operation-tree` | Dibuja el árbol de una operación y la muestra en notación normal, polaca, polaca inversa y en palabras. Tocar un nodo resalta su rama; se puede resolver paso a paso | `expression`, `examples` (lista), `editable` (true/false), `evaluate` (true/false) |
| `riemann-sum` | Rectángulos bajo una curva que se acercan a la integral | `fn` (`x^2`, `sin`, `sqrt`, `parabola`), `a`, `b`, `n`, `max`, `mode` (`left`, `mid`, `right`) |
| `fuzzy-membership` | Pertenencia clásica frente a difusa, con operadores y/o/no | `variable`, `unit`, `min`, `max`, `x`, `sets: [{name, points: [a,b,c,d]}]` (trapecios, máx. 2) |

Para crear un widget nuevo, ver `.claude/skills/crear-widget/SKILL.md`.

## Accesibilidad y diversidad de formas de aprender

- Toda idea central debería llegar por **al menos dos caminos**: por ejemplo,
  texto + actividad, o narración + imagen.
- Audio y video llevan `transcript`; las imágenes, `alt`.
- `narrate` se escribe para el oído: «x al cuadrado», no «x^2».
- El visor tiene modo oscuro, texto grande y lectura en voz alta para todo.
