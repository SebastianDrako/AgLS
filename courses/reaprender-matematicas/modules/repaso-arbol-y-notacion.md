---
title: "Repaso: el árbol de las operaciones y la notación polaca"
summary: Leer una operación como un árbol y escribirla en notación polaca. Aquí no se trata de calcular, sino de entender cómo está armada una operación.
duration: 30 min
objectives:
  - Explicar por qué existe un orden para hacer las operaciones.
  - Dibujar una operación como un árbol y leerla de abajo hacia arriba.
  - Leer una operación escrita en notación polaca y en polaca inversa.
  - Reconocer que la notación polaca escribe primero la operación y después los números, como lo hacen las funciones.
---

```narrate
title: Para empezar, escucha
text: >
  Antes de aprender algo nuevo vamos a mirar con otros ojos algo que ya sabes:
  las operaciones de siempre, sumar, restar, multiplicar y dividir. No vamos a
  hacer cuentas difíciles. Vamos a mirar cómo está armada una operación por
  dentro, como quien desarma un reloj para ver sus piezas. Vas a descubrir que
  toda operación tiene forma de árbol, y que ese árbol se puede escribir de
  varias maneras. Una de ellas, la notación polaca, nos va a acompañar todo el
  curso.
```

## Una cuenta del mercado

Compras 2 kilos de papa y 3 kilos de cebolla. Cada kilo cuesta 4 mil pesos.
¿Cuánto pagas?

Seguramente lo pensaste así: primero juntas los kilos, 2 y 3 son 5, y luego
pagas 5 veces 4 mil, que son 20 mil. Escrito con símbolos:

$$
(2 + 3) \times 4 = 20
$$

Los paréntesis dicen «esto va primero». Pero ¿qué pasa si alguien escribe lo
mismo **sin** paréntesis?

```callout
kind: pregunta
text: >
  ¿Cuánto da $2 + 3 \times 4$? Hay dos lecturas posibles: sumar primero
  ($5 \times 4 = 20$) o multiplicar primero ($2 + 12 = 14$). Las dos
  parecen razonables. ¿Cuál es la correcta?
```

## Por qué existe un orden

La respuesta es **14**, pero no porque una lectura sea «más lógica» que la
otra. Es por un **acuerdo**: para que todas las personas leamos lo mismo
cuando vemos la misma fórmula, se decidió un orden:

1. Primero lo que está entre **paréntesis**.
2. Luego las **multiplicaciones y divisiones**, de izquierda a derecha.
3. Al final las **sumas y restas**, de izquierda a derecha.

```callout
kind: idea
title: Nace de una necesidad
text: >
  El orden de las operaciones no es una ley de la naturaleza: es un acuerdo
  que nació de la **necesidad** de entendernos. Es como decidir de qué lado de
  la calle se conduce. Lo importante no es el lado, sino que todos usemos el
  mismo.
```

```quiz
question: "Según el acuerdo, ¿qué se hace primero en $8 - 2 \\times 3$?"
options:
  - "La multiplicación: $2 \\times 3$"
  - "La resta: $8 - 2$"
  - "Da igual el orden"
answer: 0
hint: Recuerda el orden del acuerdo. ¿Qué va antes, sumar y restar, o multiplicar y dividir?
explanation: "Primero se multiplica, $2 \\times 3 = 6$, y luego se resta: $8 - 6 = 2$. Si restáramos primero daría $6 \\times 3 = 18$, otro número."
```

## La operación como un árbol

Hay una forma de escribir una operación en la que el orden **se ve**, sin
necesidad de memorizar reglas ni de usar paréntesis: dibujarla como un árbol.

- Las **hojas** (abajo) son los números.
- Cada **rama** que se abre es una operación que junta dos cosas.
- La **raíz** (arriba) es la última operación que se hace.

Así se ven las dos lecturas de antes:

```text
   (2 + 3) × 4                 2 + 3 × 4

        ×                          +
       / \                        / \
      +   4                      2   ×
     / \                            / \
    2   3                          3   4
```

Un árbol **se resuelve de abajo hacia arriba**: una operación solo se puede
hacer cuando ya tienes listos los números que cuelgan de ella. En el árbol de
la izquierda, la suma está más abajo, así que va primero. En el de la derecha,
la multiplicación está más abajo, así que va primero. El árbol **es** el orden.

```interactive
widget: operation-tree
title: El árbol de una operación
instructions: >
  Prueba los ejemplos o escribe tu propia operación (con + − × ÷ y
  paréntesis). **Toca un nodo** del árbol para ver dónde queda esa rama en cada
  notación. Si quieres, pulsa «Resolver un paso» para ver cómo el árbol se
  resuelve de abajo hacia arriba.
params:
  expression: (2 + 3) × 4
  examples:
    - (2 + 3) × 4
    - 2 + 3 × 4
    - (8 − 2) × (1 + 3)
    - 9 ÷ 3 + 4 × 2
```

## Leer el árbol de arriba hacia abajo: la notación polaca

Ahora haz lo contrario: lee el árbol **desde la raíz**, diciendo primero la
operación y después lo que cuelga de ella, primero la rama izquierda y luego
la derecha. Para el árbol de $(2 + 3) \times 4$:

1. Arriba está $\times$. Lo escribes: `×`
2. Su rama izquierda es una suma. Escribes la operación: `+`
3. Lo que cuelga de la suma: `2` y `3`
4. La rama derecha de $\times$: `4`

Resultado: `× + 2 3 4`. Así se escribe en **notación polaca**.

```translation
symbol: \times\ \ {+}\ \ 2\ \ 3\ \ 4
read: multiplica, la suma de 2 y 3, por 4
meaning: "Primero va la operación y después las dos cosas sobre las que actúa. Aquí: «multiplica dos cosas; la primera es la suma de 2 y 3, la segunda es 4». Es lo mismo que $(2 + 3) \\times 4$."
example: "$2 + 3 \\times 4$ en notación polaca es `+ 2 × 3 4`: «suma 2 con el producto de 3 por 4»."
origin: Nace de una necesidad, escribir operaciones sin ambigüedad y sin paréntesis.
```

Fíjate en algo sorprendente: **la notación polaca no necesita paréntesis**.
Cada operación sabe que le corresponden exactamente las dos cosas que vienen
después de ella, así que nunca hay dos lecturas posibles.

```callout
kind: historia
text: >
  Se llama «polaca» por el lógico polaco **Jan Łukasiewicz**, que la propuso en
  los años veinte del siglo pasado para escribir fórmulas de lógica sin
  paréntesis. Como su apellido resultaba difícil de pronunciar fuera de
  Polonia, se le quedó el nombre de su país.
```

## La versión al revés: la polaca inversa

Si escribes primero los números y **al final** la operación, obtienes la
**notación polaca inversa**: `2 3 + 4 ×`. Se lee así: «toma 2, toma 3,
súmalos; toma 4, multiplica». Tampoco necesita paréntesis.

```callout
kind: historia
text: >
  La polaca inversa fue famosa en las calculadoras científicas de
  Hewlett-Packard desde los años setenta: no tenían tecla de paréntesis ni de
  «igual». Funciona como una pila de platos: vas apilando números y cada
  operación toma los dos de arriba.
```

| Notación | $(2 + 3) \times 4$ | $2 + 3 \times 4$ |
|---|---|---|
| Normal | `(2 + 3) × 4` | `2 + 3 × 4` |
| Polaca | `× + 2 3 4` | `+ 2 × 3 4` |
| Polaca inversa | `2 3 + 4 ×` | `2 3 4 × +` |

Las tres describen **el mismo árbol**. Solo cambia el orden en que lo recorres.

```quiz
question: "¿Qué árbol describe la notación polaca `+ × 2 3 4`?"
options:
  - "Una suma cuya rama izquierda es el producto de 2 por 3, y cuya rama derecha es 4: $(2 \\times 3) + 4$"
  - "Un producto cuya rama izquierda es la suma de 2 y 3: $(2 + 3) \\times 4$"
  - "Una suma de 2 con el producto de 3 por 4: $2 + 3 \\times 4$"
answer: 0
hint: "Lee de izquierda a derecha. La primera operación es la raíz. ¿Qué dos cosas vienen después del `+`?"
explanation: "La raíz es `+`. Lo primero que viene después es `× 2 3`, una rama completa (el producto de 2 por 3), y luego `4`. Así que es $(2 \\times 3) + 4$."
```

## Por qué nos importa la notación polaca

En la notación normal, el signo va **entre** los números: $2 + 3$. En la
polaca, va **antes**: `+ 2 3`. Eso parece un detalle, pero cambia la forma
de pensar: `+` deja de ser un signo y se vuelve algo que **recibe** dos cosas
y **entrega** un resultado. Es decir, una **función**.

```callout
kind: idea
text: >
  Escribir primero la operación y después sus datos es exactamente como se
  escriben las funciones. Más adelante, en el **cálculo lambda**, verás
  `SUMA 2 3`: es la notación polaca con otro nombre. Por eso la usaremos en
  todo el curso, siempre junto a la notación normal.
```

Algunos lenguajes de programación, como Lisp, escriben así todas sus
operaciones: `(* (+ 2 3) 4)`.

```quiz
question: "¿Cuál de estas afirmaciones sobre las tres notaciones es correcta?"
options:
  - "Describen el mismo árbol; solo cambia el orden en que se recorre"
  - "Dan resultados distintos para la misma operación"
  - "La polaca necesita más paréntesis que la normal"
answer: 0
explanation: "La normal, la polaca y la polaca inversa son tres maneras de escribir el mismo árbol. La normal es la única que a veces necesita paréntesis."
```

```narrate
title: Para cerrar
text: >
  Hoy viste que toda operación tiene forma de árbol, que el árbol se resuelve
  de abajo hacia arriba, y que se puede escribir de tres maneras. La normal, con
  el signo en medio, que a veces necesita paréntesis. La polaca, con la
  operación primero, que nunca los necesita y se parece a como se escriben las
  funciones. Y la polaca inversa, con la operación al final. No hace falta que
  calcules rápido con ellas. Basta con que puedas leerlas. Las volverás a ver
  muchas veces.
```
