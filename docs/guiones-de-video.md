# Guiones de video (propuesta)

Decisión del 2026-12-10: el curso debe ser **menos de leer y más de ver y
escuchar** (estilo Brilliant). El contenido se escribe como **guiones por
escenas**; después las herramientas los convierten en video con animación,
voz sintética y música generada. El texto largo queda solo como resumen
opcional.

Este formato es una **propuesta** que aún no está implementada en
`tools/agls.py` ni en el LMS. Ajústalo con el tutor en la primera prueba
(el módulo de repaso).

## Dónde vive

```
courses/<curso>/guiones/<id-del-modulo>.yaml   ← el guion (fuente)
courses/<curso>/assets/video/<id>.mp4           ← el video renderizado
courses/<curso>/assets/audio/<id>-<escena>.mp3  ← narración sintética
courses/<curso>/assets/musica/<nombre>.mp3      ← música generada
```

El módulo `.md` incluye el video con un bloque `video` y conserva solo las
pausas interactivas (`quiz`, `interactive`) y un resumen corto.

## Forma de un guion

```yaml
module: repaso-arbol-y-notacion
music: musica/calma-01.mp3        # fondo para todo el video (opcional)
scenes:
  - id: mercado
    narration: >                   # lo que dice la voz; escrito para el oído,
      Compras dos kilos de papa      # sin símbolos («dos más tres», no «2+3»)
      y tres de cebolla. Cada kilo cuesta cuatro mil pesos. ¿Cuánto pagas?
    visual: >                      # lo que se ve y cómo se mueve
      Aparecen 2 papas y 3 cebollas. Se juntan en una bolsa; sobre la
      bolsa aparece un 5. Caen 4 monedas por cada kilo.
    on_screen: "(2 + 3) \\times 4 = 20"   # fórmula LaTeX que se escribe en pantalla
    sound: tin al aparecer el 20    # efecto puntual (opcional)
    pause:                          # pausa para pensar (opcional)
      question: ¿Cuánto da 2 + 3 × 4?
      options: ["20", "14"]
      answer: 1
```

## Herramientas a construir (en el computador del tutor)

1. **Voz:** narración de cada escena → mp3 con una voz sintética en español.
2. **Música:** generada con **Lyria** (Google) con los créditos del tutor;
   requiere usar el navegador. Guardar en `assets/musica/` y anotar el prompt.
3. **Animación:** escenas matemáticas con **Manim** (Python) a partir de
   `visual` y `on_screen`; requiere ffmpeg.
4. **Montaje:** unir animación + voz + música por escena → un video por módulo.
5. Integrar en `tools/agls.py` (por ejemplo `agls.py render <curso> <módulo>`)
   y validar el guion como se validan los módulos.

## Criterios

- Escenas de 30 s a 2 min; un video por módulo de 5 a 12 min.
- Cada idea central se ve **y** se escucha; las pausas hacen manipular.
- Las cuatro lentes (polaca → Peano → von Neumann → lambda) se animan
  lado a lado cuando aparezcan.
- Música suave, sin tapar la voz.
