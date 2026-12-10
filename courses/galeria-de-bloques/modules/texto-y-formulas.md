---
title: Texto, fórmulas y traducciones
summary: Markdown normal, fórmulas con `$...$` y el bloque `translation`.
duration: 5 min
objectives:
  - Ver cómo se escriben fórmulas dentro del texto.
  - Conocer el bloque de traducción, que convierte símbolos en lenguaje natural.
---

El texto se escribe en **Markdown**. Las fórmulas van entre signos de dólar:
la suma de los primeros $n$ números naturales es $\frac{n(n+1)}{2}$.

Una fórmula sola en su línea va entre dobles dólares:

$$
\sum_{k=1}^{n} k = 1 + 2 + \dots + n = \frac{n(n+1)}{2}
$$

```translation
symbol: \sum_{k=1}^{n} k
read: la suma de k, con k desde 1 hasta n
meaning: "Toma todos los números enteros desde 1 hasta $n$ y súmalos: $1 + 2 + 3 + \\dots + n$."
example: "Si $n = 4$: $1 + 2 + 3 + 4 = 10$."
origin: Nace de algo muy natural, contar acumulando. El símbolo Σ es la letra griega sigma, la «S» de «suma».
```

```callout
kind: idea
text: Un símbolo matemático es una **frase abreviada**. Leerlo en voz alta es el primer paso para entenderlo.
```

```callout
kind: ojo
text: En YAML, si un texto tiene dos puntos (`:`) o empieza con un símbolo, ponlo entre comillas.
```

```callout
kind: historia
text: El símbolo $\sum$ lo popularizó Leonhard Euler en el siglo XVIII.
```

```callout
kind: pregunta
text: ¿Cómo leerías en voz alta $\frac{n(n+1)}{2}$?
```
