# Bitácora de diseño: Reaprender las matemáticas

Registro de las conversaciones entre el tutor (Sebastián Guerrero Casadiegos) y
el agente para diseñar el curso. Lo más reciente va al final de cada sección.
No es contenido del curso: el LMS no muestra este archivo.

## Propósito

- Formar al equipo de investigación para trabajar con **matemática difusa**, y
  de paso reforzar las bases desde un enfoque **orgánico, no mecánico**.
- El curso también es para el tutor: quiere tomarlo y que el agente lo corrija
  cuando algo no cuadre.
- Público: adultos. Duración objetivo del curso completo: 1 a 3 días.
- Horizonte: matemáticas orientadas a la **computación**: construir y validar
  estructuras lógicas, escribir funciones lambda, entender código a fondo,
  formalizar en ciencia de datos y ciencias de la computación, y más adelante
  verificar con **Lean**.

## Principios del método

1. **Traducciones, no definiciones.** Cada símbolo se traduce a lenguaje natural.
2. **Natural frente a necesidad.** Distinguir lo que nace de la lógica natural de
   lo que emerge de una necesidad (por ejemplo, los negativos para que restar
   siempre tenga resultado).
3. **Tres lentes para cada operación:** la mecánica (1 + 1 = 2), la de conjuntos
   (unión de grupos sin elementos en común) y la computacional (cálculo lambda,
   reducción beta).
4. **Varios caminos:** leer, escuchar, ver y manipular (diversidad de formas de
   pensar).
5. **Unidades:** 3 zorros + 3 gatos no son 6 zorros ni 6 gatos, pero sí 6
   animales. Un número sin unidad es un concepto abstracto.
6. **Discreto y continuo:** las reducciones paso a paso como puerta a lo discreto.
7. **Menos mecánico, más preciso:** sumar por descomposición y reagrupando a la
   vista; restar sumando negativos; apoyarse en los «amigos del 10».

## Decisiones tomadas

| Fecha | Decisión |
|---|---|
| 2026-12-10 | Los naturales **empiezan en 0** (coherente con Peano, Lean y cálculo lambda). |
| 2026-12-10 | Las **bases** van antes del **árbol de operaciones** (pendiente de confirmar: ver Preguntas abiertas). |
| 2026-12-10 | El curso abre con un **módulo de repaso** que presenta el árbol de operaciones y la notación polaca solo para **entenderlas**, no para resolver. |
| 2026-12-10 | El **cálculo lambda** se introduce junto con los axiomas de Peano. |
| 2026-12-10 | En el primer módulo de naturales las sumas **no pasan de 9**: todo cabe en una sola «rueda»; el 10 se reserva para el módulo de bases. |
| 2026-12-10 | La **resta** no se enseña con «pedir prestado»: se presenta con los enteros, como suma de negativos. |
| 2026-12-10 | Cada operación se muestra en **cuatro lentes**, en este orden: **notación polaca → Peano → von Neumann (conjuntos) → cálculo lambda**. |
| 2026-12-10 | Se enseñan **todos los axiomas de ZFC**, cada uno traducido, contando su historia: por qué y de dónde salieron (paradoja de Russell). |
| 2026-12-10 | Nuevo módulo **Construye tu propio sistema de números**: elegir cero, sucesor, base y unidad. |
| 2026-12-10 | Nuevo módulo **Multiplicar números grandes** por descomposición (la «multiplicación árabe modificada» del tutor). |
| 2026-12-10 | Conjuntos partido en dos módulos: «el idioma» y «la grieta y las reglas». Temario actualizado en `course.yaml`. |
| 2026-12-10 | Escrito el borrador del módulo **Repaso: árbol y notación polaca**, con la actividad nueva `operation-tree`. Pendiente de revisión del tutor. |
| 2026-12-10 | Cambio de enfoque: **menos lectura, más ver y escuchar** (estilo Brilliant): video, animación, voz y música. Evitar que el curso sea un «libro interactivo». Prioridad ahora: el **contenido**, no el LMS. |
| 2026-12-10 | Voz **sintética** para las narraciones; **música generada** con **Lyria** (Google), usando los créditos del tutor desde el navegador. |
| 2026-12-10 | Formato de contenido: **guiones de video por escenas** (ver `docs/guiones-de-video.md`). Primera prueba: reescribir el módulo de repaso como guion. |
| 2026-12-10 | Fin de la primera sesión (en la nube). El trabajo sigue en una instancia local de Claude Code en el computador del tutor. |
| 2026-12-10 | Se usa **base 10** en el curso, explicando que es un constructo (dedos de las manos). |

## Ideas del tutor por módulo

### Naturales: contar con animalitos
- Escena: 10 gallinas, 3 zorros, 2 gatos. ¿Qué son el 10, el 3 y el 2?
- Teoría de conjuntos: el número como signo de una cantidad.
- Un conjunto de 3 vacas «es igual» a otro de 3 vacas: similitud.
- Lo primero que se aprende es la **unidad**.
- Sumar 6 + 4 y preguntar qué unidades tiene: la ausencia de unidad lleva a Peano.
- «Natural» porque es el uso cotidiano más frecuente: contar granos, vacas, pasos.

### Naturales: Peano
- Cómo se construyen los números cuando no tienen unidad.
- Cada tipo de número tiene sus reglas; un tipo parte de entender al anterior.
- Si trabajo en los naturales, no puedo «enchufar» una fracción: no vive ahí.

### Bases y sistemas de numeración
- Muchos símbolos pueden representar el mismo concepto abstracto (Platón,
  Wittgenstein).
- Imagen del tutor: el piñón que, al dar una vuelta completa, hace avanzar al
  otro un paso (mecanismo de Ginebra / cruz de Malta). También: cuentakilómetros.
- Cualquier sistema se define con la misma lógica de Peano; que vaya de 0 a 9 es
  un constructo.
- Memorizar los **amigos del 10** (1+9, 2+8...) para simplificar cálculos,
  también con una versión modificada de la multiplicación «árabe».

### Árbol de operaciones y notación
- Desglosar fórmulas como árbol de operaciones.
- Notación polaca (y polaca inversa) como puente al cálculo lambda.

### Construye tu propio sistema
- Idea del tutor: quien construye puede elegir la base y los axiomas; con los
  axiomas existentes, puede elegir la unidad. ¿Qué pasa si no se parte del vacío?
  ¿Cómo se relacionan y se cuentan unidades de cosas distintas?
- Aportes del agente: Zermelo (1908) usó otro sucesor, S(n) = {n}: 1 = {∅},
  2 = {{∅}}, 3 = {{{∅}}}. Dedekind demostró que **todo sistema que cumple Peano se
  comporta igual** (son isomorfos): cambia la representación, no la aritmética.
  En lambda, f y x quedan en blanco: 3 aplicado a «agregar una vaca» y «corral
  vacío» da 3 vacas. Elegir f y x es elegir la unidad.

### Multiplicar números grandes
- **Método del tutor (versión corregida, 2026-12-10):** egipcia **por cifras**.
  1. Se arma una sola vez la tabla de duplicaciones del número: ×1, ×2, ×4, ×8.
  2. Cada cifra del otro número (0 a 9) se arma sumando filas de esa tabla
     (5 = 4 + 1, 6 = 4 + 2, 7 = 4 + 2 + 1, 9 = 8 + 1).
  3. Se agregan los ceros según la posición de la cifra (propiedades de los dieces).
  4. Se suman los resultados.
- Ejemplo del tutor: 500 × 500 → 500 × 5 con la tabla 500, 1000, 2000 →
  2000 + 500 = 2500 → por 100 = 250.000.
- Verificado: 5340 × 436. Tabla: 5340, 10680, 21360, 42720.
  4 → 21360 → ×100 = 2.136.000; 3 = 2 + 1 → 16020 → ×10 = 160.200;
  6 = 4 + 2 → 32040. Total 2.328.240.
- Por qué funciona: base 10 (cifras y posiciones) + base 2 dentro de cada cifra
  + propiedad distributiva. La tabla nunca pasa de ×8: se reutiliza para todas
  las cifras, y se suma con precisión sabiendo siempre «cuánto voy».
- Idea del agente para explorar: con negativos, 9 = 10 − 1 y 7 = 8 − 1
  (conecta con los amigos del 10).
- Corrige la interpretación anterior del agente (productos parciales en
  cuadrícula), que era otro método.

### Propiedades
- Conmutativa y demás, con su demostración.
- Entrenar a la vez las tres lentes.

### Sumar números grandes
- Descomponer: 1572 = 1000 + 500 + 70 + 2; sumar posición por posición.

## Correcciones y precisiones del agente

- Tras los naturales vienen los **enteros**; las fracciones son los **racionales**.
- La «forma de escribir funciones» es el **cálculo lambda**; los números como
  funciones son los **numerales de Church**.
- **Cuidado:** {1} ∪ {1} = {1} (un elemento). La unión solo funciona como suma
  con conjuntos **sin elementos en común** (cardinal de la unión disjunta). Es el
  mismo punto de las unidades.
- La suma de Peano es recursiva (a + 0 = a; a + S(b) = S(a + b)): ya es un
  algoritmo, y en cálculo lambda se escribe casi igual.
- Demostrar la conmutatividad desde Peano requiere **inducción** y lemas previos.
- La notación que se parece al cálculo lambda es la **polaca (prefija)**: `+ 3 4`
  ≈ `SUMA 3 4`. La inversa (`3 4 +`) se parece a las máquinas de pila.
  Recomendación: mostrar normal, árbol y polaca **lado a lado**, sin abandonar la
  notación habitual.
- El sistema decimal posicional es **indoarábigo**: nació en la India y lo
  difundieron matemáticos árabes y persas (al-Juarismi → «algoritmo»). Base 10
  por los dedos es la explicación más aceptada. Otras bases: maya (20),
  babilónica (60, aún en horas y grados).
- Sumar por descomposición **no elimina el llevar: lo hace visible** como
  reagrupación (500 + 600 = 1100 = 1000 + 100).
- Restar con negativos por posición evita «pedir prestado»: 1572 − 638 →
  1000 − 100 + 40 − 6 = 934.
- En **Lean**, `Nat` se define como Peano (cero y sucesor) y la suma es recursiva.

## Ejemplo de referencia: 50 + 20 en tres lentes

Pedido por el tutor para fijar cómo se verá cada operación en el curso:
notación polaca, luego conjuntos, luego cálculo lambda (reducción beta).

- **Polaca:** `+ 50 20` (árbol: raíz `+`, hojas `50` y `20`).
- **Conjuntos:** A con 50 elementos, B con 20, A ∩ B = ∅ → |A ∪ B| = 70.
- **Lambda (numerales de Church):** n = λf.λx. fⁿ x; SUMA = λm.λn.λf.λx. m f (n f x).
  SUMA 50 20 →β λf.λx. 50 f (20 f x) →β λf.λx. f⁵⁰ (f²⁰ x) = λf.λx. f⁷⁰ x = 70.
- **Peano:** 50 = S⁵⁰(0), 20 = S²⁰(0). Con a + 0 = a y a + S(b) = S(a + b):
  50 + 20 = S(50 + 19) = … = S²⁰(50 + 0) = S²⁰(S⁵⁰(0)) = S⁷⁰(0) = 70 (20 pasos).
  Un numeral de Church aplicado a S y 0 da el número de Peano: 50 S 0 →β S⁵⁰(0).
  Peano y lambda son la misma idea; Lean escribe `Nat.succ` en lugar de S.
- **Von Neumann:** 0 = ∅ y S(n) = n ∪ {n}, así que cada número es el conjunto de
  los anteriores: 50 = {0, …, 49}. 50 + 20 = aplicar S veinte veces a 50 =
  {0, …, 49} ∪ {50} ∪ … ∪ {69} = {0, …, 69} = 70. **Cuidado:** 50 ∪ 20 = 50
  (20 ⊂ 50); la suma no es unir los dos números, es aplicar el sucesor.
  La intuición original del tutor («1 + 1 es el conjunto que contiene a 1 unido
  con…») está muy cerca de la verdad: 1 + 1 = S(1) = 1 ∪ {1} = {0, 1} = 2.
- Observación del agente: en conjuntos y en lambda los números son «unarios»
  (70 elementos, 70 aplicaciones de f). Con números grandes explotan: esto
  motiva las **bases** (50 + 20 = 5 decenas + 2 decenas = 7 decenas, que es 5 + 2
  con unidad «decena»; conecta con la idea de unidades del tutor).

## Preguntas abiertas

- El tutor reporta **errores visuales** en la app web: anotarlos y corregirlos más adelante (no es prioridad ahora).

- Las bases van antes del árbol, pero el repaso inicial ya presenta el árbol.
  ¿El árbol se presenta ligero en el repaso y se profundiza después de bases?
- ¿Qué tanto de programación sabe el equipo? Define la profundidad del cálculo
  lambda.
- ¿Dónde va la «versión modificada de la multiplicación árabe» que mencionó el
  tutor? Falta que la explique.

- Propuesta del agente (por confirmar): un módulo de **teoría de conjuntos mínima**
  entre «Contar con animalitos» y «Peano»: elemento y pertenencia, llaves y
  orden/repetición, vacío, conjunto que contiene conjuntos ({∅} ≠ ∅), subconjunto,
  unión, intersección, disjuntos, cardinal y correspondencia uno a uno. Fuera:
  axiomas ZFC (solo mención), infinitos. Paradoja de Russell solo como historia.
  Bonus: prepara los conjuntos difusos (pertenencia 0/1 → entre 0 y 1).

- Precisión histórica del agente para la narrativa: los naturales existían mucho
  antes que los conjuntos; lo que vino después fue el intento de **fundamentarlos**.
  Dedekind (1888) y Peano (1889) los axiomatizan; Frege intenta construir la
  aritmética desde la lógica y los conjuntos; en 1902 Russell le escribe una carta
  con la paradoja; Zermelo propone axiomas (1908), Fraenkel y Skolem los completan
  (1922); von Neumann construye los naturales como conjuntos (1923). Verificar
  fechas antes de publicar.

## Ideas para otros cursos

- Verificación matemática con **Lean**, paso a paso.
- Filosofía del lenguaje de **Wittgenstein** aplicada al procesamiento de
  lenguaje natural.
- **Estadística frecuentista** y la lógica de los sistemas de IA desde un
  énfasis frecuentista.
