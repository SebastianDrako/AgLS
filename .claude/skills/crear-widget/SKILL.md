---
name: crear-widget
description: Crear una actividad interactiva nueva (widget) para el LMS de AgLS, como animaciones, simulaciones o ejercicios de arrastrar. Usar cuando un módulo necesite que la persona manipule, vea moverse o explore un concepto y ningún widget de LMS/widgets/ sirva.
---

# Crear un widget interactivo

Un widget es un archivo `LMS/widgets/<nombre>.js` sin dependencias que se
registra así:

```js
(function () {
  const { h, md, math, speak, speakButton } = window.AGLS;
  function render(root, params, api) {
    // root: el contenedor. params: lo que el módulo puso en `params`.
    // api.complete(): llámalo cuando la persona logre el objetivo.
  }
  window.AGLS.registerWidget("<nombre>", { render });
})();
```

Utilidades de `window.AGLS`: `h(tag, attrs, ...hijos)` crea elementos;
`md(texto, inline)` convierte Markdown con fórmulas; `math(tex, display)`
devuelve MathML; `speak(texto o [textos])` lee en voz alta; `speakButton(fn,
etiqueta)` crea un botón que lee lo que devuelva `fn`.

## Criterios

- **Varios caminos**: que se pueda ver, manipular y, si aporta, escuchar
  (narración opcional de los pasos).
- **Accesible**: usable con teclado y con el dedo (pointer events, no HTML5
  drag and drop). Si arrastras, tocar también debe funcionar. `aria-label` en
  canvas y controles; resultados en zonas `aria-live`.
- **Tema claro/oscuro**: toma colores de las variables CSS (`--text`, `--line`,
  `--accent`, `--ok`, `--bg`, `--surface`) con `getComputedStyle`.
- Respeta `prefers-reduced-motion`. Funciona en un celular de 360 px.
- Estilos propios dentro del archivo, con prefijo de clase único.
- Sin red ni librerías externas: el HTML único debe funcionar sin internet.
- Valores por defecto razonables para que funcione con `params` vacío.

## Pasos

1. Escribe el widget y úsalo en `courses/galeria-de-bloques/modules/interactuar.md`
   con un ejemplo.
2. Documenta sus `params` en la tabla de widgets de `docs/formato-de-cursos.md`.
3. `python3 tools/agls.py validate && python3 tools/agls.py build --single`.
4. Pruébalo en el navegador (Playwright si no hay pantalla): sin errores en la
   consola, en escritorio y en móvil, y también en `dist/galeria-de-bloques.html`.
