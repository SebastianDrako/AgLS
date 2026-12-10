---
title: Escuchar y ver
summary: Narraciones con voz del navegador, audio propio, imágenes y video.
duration: 5 min
objectives:
  - Conocer los bloques `narrate`, `audio`, `image` y `video`.
---

## Narración

El bloque `narrate` lee un texto en voz alta con la voz del navegador. No
requiere grabar nada y conviene escribirlo como se diría hablando, sin
símbolos.

```narrate
title: El cero, contado al oído
text: >
  Imagina una canasta vacía. ¿Cuántas manzanas hay? Ninguna. Ese «ninguna»
  también es una cantidad, y le damos un nombre: cero. Durante siglos muchas
  culturas no lo trataron como un número. Hoy no podríamos escribir el diez
  sin él.
```

## Audio propio

Para grabaciones reales (la voz del tutor, música, un podcast) se usa `audio`
con un archivo en la carpeta `assets/` del curso. Siempre conviene la
transcripción.

```audio
title: Un acorde de do mayor (do, mi, sol)
src: assets/acorde.wav
transcript: Tres notas seguidas, de grave a agudo. Sus frecuencias guardan la proporción 4 a 5 a 6.
```

## Imagen

```image
src: assets/recta-numerica.svg
alt: Recta numérica de -3 a 3 con el punto 0,4 marcado entre 0 y 1.
caption: "Entre dos enteros consecutivos hay infinitos números: aquí, $0{,}4$."
```

## Video

El bloque `video` acepta un archivo en `assets/` o un enlace de YouTube:

    ```video
    title: Título del video
    src: https://www.youtube.com/watch?v=XXXXXXXXXXX
    transcript: Resumen o transcripción del video.
    ```
