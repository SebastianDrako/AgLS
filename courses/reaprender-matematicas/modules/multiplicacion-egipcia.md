---
title: La multiplicación egipcia
summary: Multiplicar sabiendo solo duplicar y sumar, como hace más de 3.500 años.
duration: 20 min
objectives:
  - Multiplicar dos números usando únicamente duplicaciones y sumas.
  - Explicar con tus palabras por qué el método funciona.
  - Reconocer la multiplicación como una suma repetida y abreviada.
---

```narrate
title: Una historia antes de empezar
text: >
  Hace más de tres mil quinientos años, en Egipto, un escriba llamado Ahmes
  copió en un papiro una colección de problemas de matemáticas. Para
  multiplicar no usaba tablas de multiplicar. Solo sabía hacer dos cosas:
  duplicar un número y sumar. Y con eso le bastaba para multiplicar cualquier
  par de números. Vamos a aprender cómo.
```

```callout
kind: historia
text: El **papiro de Rhind** (o de Ahmes) tiene alrededor de 3.500 años y muestra este método de multiplicación, además de problemas de fracciones, áreas y repartos.
```

## Multiplicar es sumar abreviado

Antes del método, una traducción:

```translation
symbol: 13 \times 23
read: trece por veintitrés
meaning: Sumar el 13 veintitrés veces, o sumar el 23 trece veces.
example: "$3 \\times 4 = 3 + 3 + 3 + 3 = 12$"
origin: Lógica natural. Es una forma corta de escribir una suma repetida.
```

Sumar 13 veintitrés veces es muy largo. La idea egipcia es **agrupar** las veces
de forma inteligente: 1 vez, 2 veces, 4 veces, 8 veces, 16 veces... Cada grupo
es el **doble** del anterior.

## Pruébalo tú

```interactive
widget: egyptian-multiplication
title: 13 × 23 a la egipcia
instructions: >
  1. Pulsa **Duplicar** hasta que el botón se detenga.
  2. Arrastra (o toca) hacia la canasta las filas cuya columna azul sume **23**.
  3. Mira qué pasa con la columna naranja.
params:
  a: 13
  b: 23
```

## ¿Por qué funciona?

Como $23 = 16 + 4 + 2 + 1$, multiplicar por 23 es lo mismo que multiplicar por 16,
por 4, por 2 y por 1, y sumar los resultados:

$$
13 \times 23 = 13 \times (16 + 4 + 2 + 1) = 208 + 52 + 26 + 13 = 299
$$

```callout
kind: idea
text: Todo número natural se puede escribir como una suma de 1, 2, 4, 8, 16... sin repetir ninguno. Por eso el método **siempre** funciona. Es la misma idea que usan hoy las computadoras con el sistema binario.
```

```callout
kind: pregunta
text: Prueba en la actividad con tus propios números, por ejemplo $7 \times 12$. ¿Qué filas elegiste? ¿Hay una sola forma de llegar?
```

```quiz
question: "Para calcular $9 \\times 10$ a la egipcia, ¿qué filas de la columna izquierda debes elegir?"
options:
  - "8 y 2"
  - "4, 4 y 2"
  - "9 y 1"
  - "1, 2, 4 y 8"
answer: 0
hint: Las filas de la izquierda son 1, 2, 4, 8... y no puedes repetir ninguna.
explanation: "$10 = 8 + 2$, así que se suman los compañeros de 8 y de 2: $72 + 18 = 90$."
```
