#!/usr/bin/env python3
"""AgLS: herramienta de línea de comandos para crear, validar y empaquetar cursos.

Uso:
    python3 tools/agls.py new-course <id> --title "Título"
    python3 tools/agls.py new-module <curso> <id> --title "Título"
    python3 tools/agls.py validate [curso ...]
    python3 tools/agls.py build [--single]
    python3 tools/agls.py serve [--port 8000]

Solo necesita Python 3.9+ y PyYAML (pip install pyyaml).
"""
from __future__ import annotations

import argparse
import base64
import functools
import http.server
import json
import mimetypes
import re
import shutil
import sys
from dataclasses import dataclass, field
from pathlib import Path

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("Falta PyYAML. Instálalo con: pip install pyyaml")

ROOT = Path(__file__).resolve().parent.parent
COURSES = ROOT / "courses"
LMS = ROOT / "LMS"
DATA = LMS / "data"
DIST = ROOT / "dist"

STATUSES = ("planeado", "borrador", "publicado")
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]*$")
FENCE_RE = re.compile(r"^```([a-zA-Z-]+)\s*$")
SINGLE_FILE_ASSET_LIMIT = 5 * 1024 * 1024  # 5 MB por archivo

# ---------------------------------------------------------------------------
# Esquema de los bloques especiales. Cada bloque es un ```tipo con YAML dentro.
# required: campos obligatorios; optional: campos permitidos; recommended: aviso.
# ---------------------------------------------------------------------------
BLOCKS: dict[str, dict] = {
    "quiz": {
        "required": {"question": str, "options": list, "answer": int},
        "optional": {"explanation": str, "hint": str},
    },
    "translation": {
        "required": {"symbol": str, "read": str, "meaning": str},
        "optional": {"example": str, "origin": str},
    },
    "narrate": {
        "required": {"text": str},
        "optional": {"title": str},
    },
    "audio": {
        "required": {"src": str},
        "optional": {"title": str, "transcript": str},
        "recommended": ("transcript",),
    },
    "video": {
        "required": {"src": str},
        "optional": {"title": str, "transcript": str, "poster": str},
        "recommended": ("transcript",),
    },
    "image": {
        "required": {"src": str, "alt": str},
        "optional": {"caption": str},
    },
    "interactive": {
        "required": {"widget": str},
        "optional": {"title": str, "instructions": str, "params": dict},
    },
    "callout": {
        "required": {"text": str},
        "optional": {"kind": str, "title": str},
    },
}
CALLOUT_KINDS = ("idea", "ojo", "historia", "pregunta")


@dataclass
class Report:
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    def error(self, where: str, msg: str) -> None:
        self.errors.append(f"{where}: {msg}")

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append(f"{where}: {msg}")


def rel(p: Path) -> str:
    try:
        return str(p.relative_to(ROOT))
    except ValueError:
        return str(p)


def available_widgets() -> set[str]:
    return {p.stem for p in (LMS / "widgets").glob("*.js")}


def is_url(src: str) -> bool:
    return src.startswith(("http://", "https://"))


# ---------------------------------------------------------------------------
# Lectura de módulos
# ---------------------------------------------------------------------------
def split_frontmatter(text: str) -> tuple[dict, str, int]:
    """Devuelve (frontmatter, cuerpo, línea donde empieza el cuerpo)."""
    if not text.startswith("---"):
        return {}, text, 1
    lines = text.split("\n")
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            meta = yaml.safe_load("\n".join(lines[1:i])) or {}
            return meta, "\n".join(lines[i + 1 :]), i + 2
    raise ValueError("el frontmatter (---) no está cerrado")


def parse_body(body: str, first_line: int, where: str, report: Report, widgets: set[str]) -> list[dict]:
    """Parte el cuerpo en segmentos: markdown normal y bloques especiales."""
    segments: list[dict] = []
    buf: list[str] = []
    lines = body.split("\n")
    i = 0

    def flush() -> None:
        text = "\n".join(buf).strip("\n")
        if text.strip():
            segments.append({"type": "markdown", "text": text})
        buf.clear()

    while i < len(lines):
        m = FENCE_RE.match(lines[i])
        if m and m.group(1) in BLOCKS:
            kind = m.group(1)
            start = i
            i += 1
            inner: list[str] = []
            while i < len(lines) and lines[i].strip() != "```":
                inner.append(lines[i])
                i += 1
            if i >= len(lines):
                report.error(f"{where}:{first_line + start}", f"bloque ```{kind} sin cerrar")
                break
            flush()
            loc = f"{where}:{first_line + start}"
            try:
                data = yaml.safe_load("\n".join(inner)) or {}
            except yaml.YAMLError as e:
                report.error(loc, f"YAML inválido en bloque {kind}: {e}")
                data = None
            if isinstance(data, dict):
                validate_block(kind, data, loc, report, widgets)
                segments.append({"type": kind, **data})
            elif data is not None:
                report.error(loc, f"el bloque {kind} debe contener campos clave: valor")
            i += 1
            continue
        buf.append(lines[i])
        i += 1
    flush()
    return segments


def validate_block(kind: str, data: dict, loc: str, report: Report, widgets: set[str]) -> None:
    spec = BLOCKS[kind]
    allowed = {**spec["required"], **spec.get("optional", {})}
    for key, typ in spec["required"].items():
        if key not in data:
            report.error(loc, f"al bloque {kind} le falta '{key}'")
        elif not isinstance(data[key], typ) or isinstance(data[key], bool):
            report.error(loc, f"en {kind}, '{key}' debe ser {typ.__name__}")
    for key in data:
        if key not in allowed:
            report.error(loc, f"campo desconocido '{key}' en {kind} (permitidos: {', '.join(allowed)})")
    for key in spec.get("recommended", ()):
        if key not in data:
            report.warn(loc, f"se recomienda '{key}' en {kind} (accesibilidad: no todos pueden ver u oír)")

    if kind == "quiz" and isinstance(data.get("options"), list) and isinstance(data.get("answer"), int):
        n = len(data["options"])
        if n < 2:
            report.error(loc, "un quiz necesita al menos 2 opciones")
        if not 0 <= data["answer"] < n:
            report.error(loc, f"'answer' es {data['answer']} pero las opciones van de 0 a {n - 1}")
        if "explanation" not in data:
            report.warn(loc, "el quiz no tiene 'explanation': explicar el porqué ayuda a aprender")
    if kind == "interactive" and isinstance(data.get("widget"), str) and data["widget"] not in widgets:
        report.error(loc, f"no existe el widget '{data['widget']}' (hay: {', '.join(sorted(widgets))})")
    if kind == "callout" and data.get("kind", "idea") not in CALLOUT_KINDS:
        report.error(loc, f"kind de callout debe ser uno de {CALLOUT_KINDS}")


# ---------------------------------------------------------------------------
# Lectura de cursos
# ---------------------------------------------------------------------------
def course_dirs(names: list[str] | None = None) -> list[Path]:
    if names:
        return [COURSES / n for n in names]
    return sorted(p.parent for p in COURSES.glob("*/course.yaml"))


def load_course(cdir: Path, report: Report) -> dict | None:
    where = rel(cdir / "course.yaml")
    if not (cdir / "course.yaml").exists():
        report.error(rel(cdir), "no tiene course.yaml")
        return None
    try:
        meta = yaml.safe_load((cdir / "course.yaml").read_text(encoding="utf-8")) or {}
    except yaml.YAMLError as e:
        report.error(where, f"YAML inválido: {e}")
        return None

    for key in ("title", "description", "modules"):
        if key not in meta:
            report.error(where, f"falta '{key}'")
    course_id = cdir.name
    if not ID_RE.match(course_id):
        report.error(where, f"el id de carpeta '{course_id}' debe usar minúsculas, números y guiones")

    widgets = available_widgets()
    modules = []
    seen: set[str] = set()
    for idx, entry in enumerate(meta.get("modules") or []):
        mwhere = f"{where} (módulo {idx + 1})"
        if not isinstance(entry, dict) or "id" not in entry:
            report.error(mwhere, "cada módulo necesita al menos 'id'")
            continue
        mid = str(entry["id"])
        if mid in seen:
            report.error(mwhere, f"id repetido '{mid}'")
        seen.add(mid)
        status = entry.get("status", "borrador")
        if status not in STATUSES:
            report.error(mwhere, f"status '{status}' inválido (usa {', '.join(STATUSES)})")
        module = {"id": mid, "status": status, "title": entry.get("title", mid)}
        if status == "planeado":
            module["summary"] = entry.get("summary", "")
            modules.append(module)
            continue
        mfile = cdir / "modules" / f"{mid}.md"
        if not mfile.exists():
            report.error(mwhere, f"no existe {rel(mfile)} (o márcalo como 'planeado')")
            continue
        try:
            fm, body, line = split_frontmatter(mfile.read_text(encoding="utf-8"))
        except ValueError as e:
            report.error(rel(mfile), str(e))
            continue
        module.update(
            title=fm.get("title", module["title"]),
            summary=fm.get("summary", entry.get("summary", "")),
            duration=fm.get("duration"),
            objectives=fm.get("objectives", []),
            segments=parse_body(body, line, rel(mfile), report, widgets),
        )
        if "title" not in fm:
            report.warn(rel(mfile), "el frontmatter no tiene 'title'")
        if not module["objectives"]:
            report.warn(rel(mfile), "sin 'objectives': ayudan a saber para qué sirve el módulo")
        check_assets(cdir, module["segments"], rel(mfile), report)
        modules.append(module)

    for mfile in sorted((cdir / "modules").glob("*.md")):
        if mfile.stem not in seen:
            report.warn(rel(mfile), "existe pero no está en course.yaml, así que no se mostrará")

    return {
        "id": course_id,
        "title": meta.get("title", course_id),
        "description": meta.get("description", ""),
        "authors": meta.get("authors", []),
        "language": meta.get("language", "es"),
        "level": meta.get("level"),
        "duration": meta.get("duration"),
        "certificate": bool(meta.get("certificate", False)),
        "tags": meta.get("tags", []),
        "modules": modules,
    }


def check_assets(cdir: Path, segments: list[dict], where: str, report: Report) -> None:
    for seg in segments:
        for key in ("src", "poster"):
            src = seg.get(key)
            if isinstance(src, str) and not is_url(src) and not (cdir / src).exists():
                report.error(where, f"no se encuentra el archivo '{src}' (ruta relativa a la carpeta del curso)")


# ---------------------------------------------------------------------------
# Comandos
# ---------------------------------------------------------------------------
def print_report(report: Report) -> None:
    for w in report.warnings:
        print(f"  aviso  {w}")
    for e in report.errors:
        print(f"  ERROR  {e}")


def cmd_validate(args) -> int:
    report = Report()
    courses = [c for c in (load_course(d, report) for d in course_dirs(args.courses)) if c]
    print_report(report)
    n_mod = sum(len(c["modules"]) for c in courses)
    print(f"{len(courses)} curso(s), {n_mod} módulo(s): {len(report.errors)} error(es), {len(report.warnings)} aviso(s)")
    return 1 if report.errors else 0


def inline_assets(cdir: Path, course: dict, report: Report) -> None:
    for module in course["modules"]:
        for seg in module.get("segments", []):
            for key in ("src", "poster"):
                src = seg.get(key)
                if not isinstance(src, str) or is_url(src):
                    continue
                path = cdir / src
                if path.stat().st_size > SINGLE_FILE_ASSET_LIMIT:
                    report.warn(rel(path), "pesa más de 5 MB; en el HTML único quedará como enlace externo")
                    continue
                mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
                seg[key] = f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


def cmd_build(args) -> int:
    report = Report()
    pairs = [(d, load_course(d, report)) for d in course_dirs(args.courses)]
    pairs = [(d, c) for d, c in pairs if c]
    print_report(report)
    if report.errors:
        print("Hay errores: corrígelos antes de empaquetar (python3 tools/agls.py validate).")
        return 1

    catalog = [
        {k: c[k] for k in ("id", "title", "description", "authors", "level", "duration", "tags")}
        | {"modules": len([m for m in c["modules"] if m["status"] != "planeado"])}
        for _, c in pairs
    ]

    # 1) Sitio web: LMS/data/
    if DATA.exists():
        shutil.rmtree(DATA)
    DATA.mkdir(parents=True)
    (DATA / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=1), encoding="utf-8")
    for cdir, course in pairs:
        out = DATA / course["id"]
        out.mkdir()
        (out / "course.json").write_text(json.dumps(course, ensure_ascii=False, indent=1), encoding="utf-8")
        if (cdir / "assets").exists():
            shutil.copytree(cdir / "assets", out / "assets")
    print(f"Sitio listo en {rel(LMS)}/ ({len(pairs)} curso(s)).")

    # 2) Un HTML autocontenido por curso: dist/<curso>.html
    if args.single:
        DIST.mkdir(exist_ok=True)
        before = len(report.warnings)
        for cdir, course in pairs:
            course = json.loads(json.dumps(course))  # copia profunda
            inline_assets(cdir, course, report)
            entry = next(x for x in catalog if x["id"] == course["id"])
            html = single_file_html({"catalog": [entry], "courses": {course["id"]: course}})
            target = DIST / f"{course['id']}.html"
            target.write_text(html, encoding="utf-8")
            print(f"HTML único: {rel(target)} ({target.stat().st_size // 1024} KB)")
        print_report(Report(warnings=report.warnings[before:]))
    return 0


def single_file_html(embedded: dict) -> str:
    """Mete CSS, JS y datos dentro de LMS/index.html para que funcione sin internet."""
    html = (LMS / "index.html").read_text(encoding="utf-8")

    def inline_css(m: re.Match) -> str:
        return "<style>\n" + (LMS / m.group(1)).read_text(encoding="utf-8") + "\n</style>"

    def inline_js(m: re.Match) -> str:
        code = (LMS / m.group(1)).read_text(encoding="utf-8").replace("</script", "<\\/script")
        return "<script>\n" + code + "\n</script>"

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
    widgets = "\n".join(
        f'<script src="widgets/{p.name}"></script>' for p in sorted((LMS / "widgets").glob("*.js"))
    )
    html = html.replace("<!-- WIDGETS -->", widgets)
    data = json.dumps(embedded, ensure_ascii=False).replace("</", "<\\/")
    html = html.replace("<!-- EMBEDDED -->", f"<script>window.AGLS_EMBEDDED = {data};</script>")
    html = re.sub(r'<script src="([^"]+)"></script>', inline_js, html)
    return html


def cmd_serve(args) -> int:
    if cmd_build(argparse.Namespace(courses=None, single=False)):
        return 1
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(LMS))
    with http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler) as httpd:
        print(f"Abre http://127.0.0.1:{args.port}/  (Ctrl+C para salir)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


COURSE_TEMPLATE = """\
title: {title}
description: >
  Describe en dos o tres frases qué aprenderá la persona y para quién es el curso.
authors:
  - Nombre del tutor o tutora
language: es
level: introductorio
duration: "1 a 3 días"
certificate: true
tags: []
modules:
  - id: bienvenida
    title: Bienvenida
    status: borrador
"""

MODULE_TEMPLATE = """\
---
title: {title}
summary: Una frase que diga de qué trata el módulo.
duration: 20 min
objectives:
  - Primer objetivo, escrito como algo que la persona podrá hacer o explicar.
---

Escribe aquí el contenido en Markdown. Las fórmulas van entre $...$ o $$...$$.

```callout
kind: idea
text: La idea central del módulo, en una frase y en lenguaje natural.
```

```quiz
question: ¿Una pregunta para comprobar la idea central?
options:
  - Opción A
  - Opción B
answer: 0
explanation: Por qué la respuesta correcta es la correcta.
```
"""


def cmd_new_course(args) -> int:
    if not ID_RE.match(args.id):
        print("El id debe usar minúsculas, números y guiones. Ej: logica-difusa")
        return 1
    cdir = COURSES / args.id
    if cdir.exists():
        print(f"Ya existe {rel(cdir)}")
        return 1
    (cdir / "modules").mkdir(parents=True)
    (cdir / "assets").mkdir()
    (cdir / "assets" / ".gitkeep").touch()
    (cdir / "course.yaml").write_text(COURSE_TEMPLATE.format(title=args.title), encoding="utf-8")
    (cdir / "modules" / "bienvenida.md").write_text(MODULE_TEMPLATE.format(title="Bienvenida"), encoding="utf-8")
    print(f"Curso creado en {rel(cdir)}")
    return 0


def cmd_new_module(args) -> int:
    cdir = COURSES / args.course
    cfile = cdir / "course.yaml"
    if not cfile.exists():
        print(f"No existe el curso {rel(cdir)}")
        return 1
    if not ID_RE.match(args.id):
        print("El id debe usar minúsculas, números y guiones. Ej: conjuntos-difusos")
        return 1
    mfile = cdir / "modules" / f"{args.id}.md"
    if mfile.exists():
        print(f"Ya existe {rel(mfile)}")
        return 1
    mfile.parent.mkdir(exist_ok=True)
    mfile.write_text(MODULE_TEMPLATE.format(title=args.title), encoding="utf-8")

    meta = yaml.safe_load(cfile.read_text(encoding="utf-8")) or {}
    ids = [m.get("id") for m in meta.get("modules") or []]
    text = cfile.read_text(encoding="utf-8")
    if args.id in ids:
        # Ya estaba planeado: pasa a borrador.
        text = re.sub(
            rf"(- id: {re.escape(args.id)}\n(?:\s+\w+:.*\n)*?\s+status:\s*)planeado",
            r"\1borrador",
            text,
        )
        print(f"El módulo ya estaba en course.yaml; si estaba 'planeado' ahora es 'borrador'.")
    else:
        if not text.endswith("\n"):
            text += "\n"
        text += f"  - id: {args.id}\n    title: {args.title}\n    status: borrador\n"
    cfile.write_text(text, encoding="utf-8")
    print(f"Módulo creado: {rel(mfile)}")
    return 0


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="agls", description="Herramientas de AgLS")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("new-course", help="crea un curso nuevo")
    s.add_argument("id")
    s.add_argument("--title", required=True)
    s.set_defaults(fn=cmd_new_course)

    s = sub.add_parser("new-module", help="crea un módulo en un curso")
    s.add_argument("course")
    s.add_argument("id")
    s.add_argument("--title", required=True)
    s.set_defaults(fn=cmd_new_module)

    s = sub.add_parser("validate", help="revisa formato, quizzes, archivos y widgets")
    s.add_argument("courses", nargs="*")
    s.set_defaults(fn=cmd_validate)

    s = sub.add_parser("build", help="empaqueta los cursos para el LMS")
    s.add_argument("courses", nargs="*")
    s.add_argument("--single", action="store_true", help="además, un HTML autocontenido por curso en dist/")
    s.set_defaults(fn=cmd_build)

    s = sub.add_parser("serve", help="empaqueta y abre el LMS en un servidor local")
    s.add_argument("--port", type=int, default=8000)
    s.set_defaults(fn=cmd_serve)

    args = p.parse_args(argv)
    return args.fn(args)


if __name__ == "__main__":
    sys.exit(main())
