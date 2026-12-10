# AgLS: Agentic Learning System

Plataforma abierta de cursos **co-creados** entre un tutor (persona experta) y
un agente (como Claude Code). No hay servidor: los cursos son archivos de texto
en este repositorio y el LMS es una página web estática que los muestra.

## Cómo se trabaja aquí

1. Alguien clona el repo.
2. El tutor instruye al agente: el tema, su método, su público.
3. El agente propone y escribe módulos en `courses/`; el tutor revisa.
4. `python3 tools/agls.py validate` y `build` dejan el curso listo para publicar
   (sitio web o un HTML único que funciona sin internet).

## Estructura

- `courses/<curso>/`: `course.yaml` + `modules/*.md` + `assets/`. Formato
  completo en `docs/formato-de-cursos.md`. Ejemplo de cada bloque en
  `courses/galeria-de-bloques/`.
- `LMS/`: visor estático (`index.html`, `app.js`, `style.css`) y actividades
  interactivas en `LMS/widgets/`. `LMS/vendor/` tiene marked y KaTeX (no editar).
- `tools/agls.py`: crear, validar, empaquetar y servir cursos.
- `.claude/skills/`: flujos de trabajo para agentes (co-crear módulo, crear widget).

## Comandos

```bash
pip install pyyaml                          # única dependencia
python3 tools/agls.py validate              # SIEMPRE tras editar un curso
python3 tools/agls.py serve                 # ver en http://127.0.0.1:8000
python3 tools/agls.py build --single        # dist/<curso>.html autocontenido
python3 tools/agls.py new-module <curso> <id> --title "Título"
python3 tools/agls.py new-course <id> --title "Título"
```

## Reglas para agentes

- **El tutor decide el contenido y el método.** Propón y pregunta antes de
  escribir; no inventes la postura pedagógica del tutor. Si falta información,
  pregunta lo mínimo necesario.
- Escribe en el idioma del curso (`language`), en lenguaje natural y cercano,
  para adultos. Tutea.
- Un módulo nuevo o editado por un agente queda en `status: borrador`. Solo el
  tutor lo pasa a `publicado`.
- Cada idea central llega por al menos dos caminos (texto, voz, imagen,
  actividad). Cada símbolo nuevo lleva un bloque `translation`.
- No inventes datos históricos, citas ni referencias. Si no estás seguro, dilo
  en el borrador o pregunta.
- Corre `validate` antes de dar algo por terminado y prueba en el navegador
  cuando cambies el LMS o un widget.
- Los archivos generados (`LMS/data/`, `dist/`) no se versionan.

## Cursos actuales

- `reaprender-matematicas`: el primero. De los números al lenguaje matemático y
  a los conjuntos difusos. Lo dirige Sebastián Guerrero Casadiegos; su método
  trata los símbolos como **traducciones** y separa lo que nace de la lógica
  natural de lo que emerge de una necesidad.
- `galeria-de-bloques`: referencia de formato, no es un curso real.
