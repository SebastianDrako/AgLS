# AgLS · Agentic Learning System

Cursos abiertos **co-creados** entre tutores y agentes de IA.

- Los cursos son archivos de texto (`courses/`) que un tutor escribe junto con
  un agente como Claude Code, siguiendo `CLAUDE.md`.
- El LMS (`LMS/`) es una página web sin servidor: texto con fórmulas,
  traducciones de símbolos a lenguaje natural, lectura en voz alta, audio,
  video, actividades interactivas, preguntas, progreso y certificado.
- Cada curso también se puede empaquetar como **un solo archivo HTML** que
  funciona sin internet.

## Probarlo

```bash
pip install pyyaml
python3 tools/agls.py serve        # abre http://127.0.0.1:8000
python3 tools/agls.py build --single   # genera dist/<curso>.html
```

## Crear un curso

Abre el repositorio con Claude Code y di, por ejemplo: *«hagamos el módulo de
conjuntos difusos del curso de matemáticas»*. El agente seguirá la skill
`co-crear-modulo`. El formato está en `docs/formato-de-cursos.md`.

## Cursos

- **Reaprender las matemáticas** (en construcción): de los números al lenguaje
  matemático y a los conjuntos difusos.
- **Galería de bloques**: ejemplo de todo lo que admite el formato.
