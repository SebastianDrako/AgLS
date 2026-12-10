---
title: Interactuar
summary: Actividades para manipular, arrastrar y explorar, y preguntas de comprobación.
duration: 10 min
objectives:
  - Conocer los widgets disponibles y cómo se configuran.
  - Ver cómo se escribe una pregunta de comprobación.
---

Las actividades se escriben con el bloque `interactive`. `widget` indica cuál
usar (son los archivos de `LMS/widgets/`) y `params` lo configura.

```interactive
widget: egyptian-multiplication
title: Multiplicación egipcia
instructions: Duplica hasta donde puedas y luego arrastra a la canasta las filas que sumen el segundo número.
params:
  a: 13
  b: 23
```

```interactive
widget: operation-tree
title: El árbol de una operación
instructions: Escribe una operación o usa los ejemplos. Toca un nodo para ver su rama en cada notación.
params:
  expression: (2 + 3) × 4
  examples: ["(2 + 3) × 4", "2 + 3 × 4"]
```

```interactive
widget: riemann-sum
title: La integral como suma de rectángulos
instructions: Mueve el deslizador o pulsa «Animar». Observa cómo el error se achica.
params:
  fn: x^2
  n: 4
```

```interactive
widget: fuzzy-membership
title: ¿Cuándo un día es caluroso?
instructions: Mueve la temperatura. Compara la versión clásica (sí/no) con la difusa y prueba los operadores.
params:
  variable: Temperatura
  unit: " °C"
  min: 0
  max: 40
  x: 25
  sets:
    - name: templada
      points: [10, 16, 22, 28]
    - name: calurosa
      points: [22, 30, 40, 40]
```

```quiz
question: En la multiplicación egipcia, ¿qué dos operaciones bastan?
options:
  - Duplicar y sumar
  - Multiplicar y dividir
  - Restar y elevar al cuadrado
answer: 0
hint: Mira qué botones tiene la actividad.
explanation: Basta con duplicar y sumar, porque todo número se puede escribir como suma de potencias de 2.
```
