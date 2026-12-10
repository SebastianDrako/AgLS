# tools/

Herramientas para crear y publicar cursos sin repensar lo que ya se pensó.

| Herramienta | Estado | Qué hace |
|---|---|---|
| `agls.py new-course` / `new-module` | ✅ | Crea la estructura de un curso o módulo con plantilla |
| `agls.py validate` | ✅ | Revisa YAML, bloques, quizzes, archivos y widgets |
| `agls.py build [--single]` | ✅ | Empaqueta para el LMS; con `--single`, un HTML autocontenido por curso en `dist/` |
| `agls.py serve` | ✅ | Empaqueta y abre el LMS en `http://127.0.0.1:8000` |
| Certificados | ✅ (en el LMS) | Al completar un curso con `certificate: true`; imprimible a PDF. No verificable |
| Videos (guion → animación → voz) | 🔜 | Por ejemplo con Manim y síntesis de voz |
| Audio de narraciones (`narrate` → mp3) | 🔜 | Para no depender de la voz del navegador |

Requisito: Python 3.9+ y `pip install pyyaml`.
