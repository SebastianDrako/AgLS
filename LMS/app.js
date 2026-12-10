/* AgLS: visor de cursos. Sin servidor: lee data/*.json o los datos embebidos. */
(function () {
  "use strict";

  // -------------------------------------------------------------------------
  // Utilidades
  // -------------------------------------------------------------------------
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) if (c != null && c !== false && c !== "") el.append(c.nodeType ? c : document.createTextNode(c));
    return el;
  }

  // Markdown con fórmulas: se apartan $...$ y $$...$$ antes de marked.
  function renderMath(tex, display) {
    try {
      return katex.renderToString(tex, { output: "mathml", displayMode: display, throwOnError: false });
    } catch (e) {
      return `<code>${esc(tex)}</code>`;
    }
  }

  function md(text, inline = false) {
    const math = [];
    const keep = (tex, display) => {
      math.push(renderMath(tex.trim(), display));
      return `@@MATH${math.length - 1}@@`;
    };
    let src = String(text ?? "")
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => keep(t, true))
      .replace(/(^|[^\\$])\$([^$\n]+?)\$/g, (_, pre, t) => pre + keep(t, false))
      .replace(/\\\$/g, "$");
    let html = inline ? marked.parseInline(src) : marked.parse(src);
    return html.replace(/@@MATH(\d+)@@/g, (_, i) => math[+i]);
  }

  // -------------------------------------------------------------------------
  // Voz (Web Speech API): para quienes aprenden mejor escuchando.
  // -------------------------------------------------------------------------
  const voice = {
    queue: [],
    active: null,
    speak(texts, onEnd) {
      if (!("speechSynthesis" in window)) {
        alert("Este navegador no puede leer en voz alta.");
        return;
      }
      this.stop();
      const list = [].concat(texts).filter(Boolean);
      const lang = (state.course && state.course.language) || "es";
      const voices = speechSynthesis.getVoices();
      const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(lang));
      list.forEach((t, i) => {
        const u = new SpeechSynthesisUtterance(t);
        u.lang = lang;
        u.rate = prefs.rate || 0.95;
        if (v) u.voice = v;
        if (i === list.length - 1) u.onend = () => { this.active = null; onEnd && onEnd(); };
        speechSynthesis.speak(u);
      });
      this.active = true;
    },
    stop() {
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      this.active = null;
    },
  };

  function speakButton(getTexts, label = "🔊 Escuchar") {
    const btn = h("button", { type: "button", class: "speak" }, label);
    btn.addEventListener("click", () => {
      if (btn.dataset.on) {
        voice.stop();
        reset();
        return;
      }
      document.querySelectorAll(".speak[data-on]").forEach((b) => b.click());
      btn.dataset.on = "1";
      btn.textContent = "⏹ Detener";
      voice.speak(getTexts(), reset);
    });
    function reset() {
      delete btn.dataset.on;
      btn.textContent = label;
    }
    return btn;
  }

  // Texto plano para leer en voz alta: quita fórmulas (deben narrarse aparte).
  function plainForSpeech(markdown) {
    const div = document.createElement("div");
    div.innerHTML = marked.parse(String(markdown).replace(/\$\$[\s\S]+?\$\$/g, " ").replace(/\$[^$\n]+?\$/g, " "));
    return div.textContent.replace(/\s+/g, " ").trim();
  }

  // -------------------------------------------------------------------------
  // Preferencias y progreso (se guardan en este navegador)
  // -------------------------------------------------------------------------
  const store = {
    get(key, dflt) {
      try {
        return JSON.parse(localStorage.getItem("agls:" + key)) ?? dflt;
      } catch (e) {
        return dflt;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem("agls:" + key, JSON.stringify(val));
      } catch (e) {}
    },
  };
  const prefs = store.get("prefs", { theme: null, big: false, rate: 0.95 });
  function applyPrefs() {
    document.documentElement.dataset.theme = prefs.theme || "";
    document.documentElement.classList.toggle("big-text", !!prefs.big);
    store.set("prefs", prefs);
  }

  function progress(courseId) {
    return store.get("progress:" + courseId, { done: {}, quiz: {}, widgets: {} });
  }
  function saveProgress(courseId, p) {
    store.set("progress:" + courseId, p);
  }

  // -------------------------------------------------------------------------
  // Widgets interactivos (LMS/widgets/<nombre>.js)
  // -------------------------------------------------------------------------
  const widgets = {};
  const loading = {};
  function loadWidget(name) {
    if (widgets[name]) return Promise.resolve(widgets[name]);
    if (!loading[name]) {
      loading[name] = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = `widgets/${name}.js`;
        s.onload = () => (widgets[name] ? resolve(widgets[name]) : reject(new Error("no se registró")));
        s.onerror = () => reject(new Error("no se pudo cargar"));
        document.body.append(s);
      });
    }
    return loading[name];
  }

  window.AGLS = {
    registerWidget(name, def) {
      widgets[name] = def;
    },
    h,
    md,
    math: renderMath,
    speak: (t, onEnd) => voice.speak(t, onEnd),
    stopSpeaking: () => voice.stop(),
    speakButton,
  };

  // -------------------------------------------------------------------------
  // Datos
  // -------------------------------------------------------------------------
  const state = { catalog: null, courses: {}, course: null };
  const embedded = window.AGLS_EMBEDDED;

  async function getCatalog() {
    if (state.catalog) return state.catalog;
    if (embedded) return (state.catalog = embedded.catalog);
    const r = await fetch("data/catalog.json");
    if (!r.ok) throw new Error("No encuentro data/catalog.json. ¿Ejecutaste: python3 tools/agls.py build ?");
    return (state.catalog = await r.json());
  }

  async function getCourse(id) {
    if (state.courses[id]) return state.courses[id];
    let c;
    if (embedded) c = embedded.courses[id];
    else {
      const r = await fetch(`data/${id}/course.json`);
      if (r.ok) c = await r.json();
    }
    if (!c) throw new Error(`No existe el curso "${id}".`);
    if (!embedded) {
      // Las rutas de archivos son relativas a la carpeta del curso.
      for (const m of c.modules)
        for (const s of m.segments || [])
          for (const k of ["src", "poster"])
            if (s[k] && !/^(https?:|data:)/.test(s[k])) s[k] = `data/${id}/${s[k]}`;
    }
    return (state.courses[id] = c);
  }

  // -------------------------------------------------------------------------
  // Bloques
  // -------------------------------------------------------------------------
  const CALLOUT = {
    idea: ["💡", "Idea clave"],
    ojo: ["⚠️", "Ojo"],
    historia: ["📜", "Un poco de historia"],
    pregunta: ["🤔", "Para pensar"],
  };

  function youtubeId(url) {
    const m = String(url).match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    return m && m[1];
  }

  const renderers = {
    markdown(seg) {
      return h("div", { class: "prose", html: md(seg.text) });
    },

    callout(seg) {
      const [icon, label] = CALLOUT[seg.kind || "idea"] || CALLOUT.idea;
      return h(
        "aside",
        { class: `block callout callout-${seg.kind || "idea"}` },
        h("div", { class: "block-label" }, `${icon} ${seg.title || label}`),
        h("div", { class: "prose", html: md(seg.text) })
      );
    },

    translation(seg) {
      return h(
        "section",
        { class: "block translation" },
        h("div", { class: "block-label" }, "🔤 Traducción"),
        h("div", { class: "translation-symbol", html: renderMath(seg.symbol, true) }),
        h(
          "div",
          { class: "translation-row" },
          h("strong", {}, "Se lee: "),
          h("span", { html: md(seg.read, true) }),
          " ",
          speakButton(() => [seg.read], "🔊")
        ),
        h("div", { class: "translation-row" }, h("strong", {}, "Significa: "), h("span", { html: md(seg.meaning, true) })),
        seg.example && h("div", { class: "translation-row" }, h("strong", {}, "Ejemplo: "), h("span", { html: md(seg.example, true) })),
        seg.origin && h("div", { class: "translation-row muted" }, h("strong", {}, "De dónde sale: "), h("span", { html: md(seg.origin, true) }))
      );
    },

    narrate(seg) {
      return h(
        "section",
        { class: "block narrate" },
        h("div", { class: "block-label" }, "🎧 " + (seg.title || "Escucha")),
        speakButton(() => [seg.text], "🔊 Escuchar"),
        h("details", {}, h("summary", {}, "Leer la narración"), h("div", { class: "prose", html: md(seg.text) }))
      );
    },

    audio(seg) {
      return h(
        "figure",
        { class: "block media" },
        seg.title && h("div", { class: "block-label" }, "🎵 " + seg.title),
        h("audio", { controls: true, preload: "none", src: seg.src }),
        seg.transcript && h("details", {}, h("summary", {}, "Transcripción"), h("div", { class: "prose", html: md(seg.transcript) }))
      );
    },

    video(seg) {
      const yt = youtubeId(seg.src);
      const player = yt
        ? h("div", { class: "video-wrap" }, h("iframe", {
            src: `https://www.youtube-nocookie.com/embed/${yt}`,
            title: seg.title || "Video",
            allow: "accelerometer; encrypted-media; picture-in-picture",
            allowfullscreen: true,
            loading: "lazy",
          }))
        : h("video", { controls: true, preload: "metadata", src: seg.src, poster: seg.poster });
      return h(
        "figure",
        { class: "block media" },
        seg.title && h("div", { class: "block-label" }, "🎬 " + seg.title),
        player,
        seg.transcript && h("details", {}, h("summary", {}, "Transcripción"), h("div", { class: "prose", html: md(seg.transcript) }))
      );
    },

    image(seg) {
      return h(
        "figure",
        { class: "block image" },
        h("img", { src: seg.src, alt: seg.alt, loading: "lazy" }),
        seg.caption && h("figcaption", { html: md(seg.caption, true) })
      );
    },

    quiz(seg, ctx) {
      const key = `${ctx.module.id}:${ctx.index}`;
      const p = progress(ctx.course.id);
      const box = h("section", { class: "block quiz" }, h("div", { class: "block-label" }, "✅ Comprueba"));
      box.append(h("div", { class: "prose quiz-q", html: md(seg.question) }));
      const opts = h("div", { class: "quiz-options", role: "group" });
      const feedback = h("div", { class: "quiz-feedback", "aria-live": "polite" });
      seg.options.forEach((opt, i) => {
        const b = h("button", { type: "button", class: "quiz-opt", html: md(String(opt), true) });
        b.addEventListener("click", () => {
          const ok = i === seg.answer;
          b.classList.add(ok ? "correct" : "wrong");
          if (ok) opts.querySelectorAll("button").forEach((x) => (x.disabled = true));
          feedback.innerHTML = ok
            ? `<strong>¡Bien!</strong> ${seg.explanation ? md(seg.explanation, true) : ""}`
            : `<strong>Todavía no.</strong> ${seg.hint ? md(seg.hint, true) : "Prueba otra opción."}`;
          const cur = progress(ctx.course.id);
          if (!(key in cur.quiz)) cur.quiz[key] = ok; // se guarda el primer intento
          saveProgress(ctx.course.id, cur);
        });
        opts.append(b);
      });
      box.append(opts, feedback);
      if (key in p.quiz) box.append(h("div", { class: "muted small" }, p.quiz[key] ? "Ya la acertaste antes." : "Ya la intentaste antes."));
      return box;
    },

    interactive(seg, ctx) {
      const host = h("div", { class: "widget-host" }, h("p", { class: "muted" }, "Cargando actividad…"));
      const box = h(
        "section",
        { class: "block interactive" },
        h("div", { class: "block-label" }, "🧩 " + (seg.title || "Actividad")),
        seg.instructions && h("div", { class: "prose instructions", html: md(seg.instructions) }),
        host
      );
      loadWidget(seg.widget)
        .then((w) => {
          host.innerHTML = "";
          w.render(host, seg.params || {}, {
            complete() {
              const p = progress(ctx.course.id);
              p.widgets[`${ctx.module.id}:${ctx.index}`] = true;
              saveProgress(ctx.course.id, p);
            },
          });
        })
        .catch((e) => (host.innerHTML = `<p class="error">No se pudo abrir la actividad «${esc(seg.widget)}»: ${esc(e.message)}</p>`));
      return box;
    },
  };

  // -------------------------------------------------------------------------
  // Vistas
  // -------------------------------------------------------------------------
  const main = $("#main");
  const sidebar = $("#sidebar");

  const STATUS_LABEL = { planeado: "Próximamente", borrador: "Borrador", publicado: "" };
  const available = (c) => c.modules.filter((m) => m.status !== "planeado");

  function courseProgress(c) {
    const p = progress(c.id);
    const mods = available(c);
    const done = mods.filter((m) => p.done[m.id]).length;
    return { done, total: mods.length, complete: mods.length > 0 && done === mods.length && mods.length === c.modules.length };
  }

  function bar(done, total) {
    const pct = total ? Math.round((100 * done) / total) : 0;
    return h(
      "div",
      { class: "progress", role: "progressbar", "aria-valuenow": pct, "aria-valuemin": 0, "aria-valuemax": 100 },
      h("div", { class: "progress-fill", style: `width:${pct}%` }),
      h("span", { class: "progress-text" }, `${done} de ${total} módulos`)
    );
  }

  async function viewCatalog() {
    sidebar.hidden = true;
    const cat = await getCatalog();
    main.replaceChildren(
      h("h1", {}, "Cursos"),
      h(
        "p",
        { class: "lead" },
        "Cursos abiertos, co-creados por tutores y agentes de IA. Cada módulo combina texto, voz, imágenes y actividades: entra por donde te resulte más natural."
      ),
      h(
        "div",
        { class: "cards" },
        cat.map((c) =>
          h(
            "a",
            { class: "card", href: `#/c/${c.id}` },
            h("h2", {}, c.title),
            h("p", {}, c.description),
            h(
              "div",
              { class: "meta" },
              [c.level, c.duration, `${c.modules} módulo(s)`].filter(Boolean).join(" · ")
            )
          )
        )
      )
    );
  }

  function renderSidebar(c, activeId) {
    sidebar.hidden = false;
    const p = progress(c.id);
    sidebar.replaceChildren(
      h("a", { class: "side-course", href: `#/c/${c.id}` }, c.title),
      h(
        "ol",
        { class: "side-list" },
        c.modules.map((m) => {
          const planned = m.status === "planeado";
          const cls = ["side-item", m.id === activeId && "active", planned && "planned", p.done[m.id] && "done"].filter(Boolean).join(" ");
          return h(
            "li",
            { class: cls },
            planned
              ? h("span", {}, m.title, h("small", {}, " · próximamente"))
              : h("a", { href: `#/c/${c.id}/${m.id}`, "aria-current": m.id === activeId ? "page" : null }, (p.done[m.id] ? "✓ " : "") + m.title)
          );
        })
      )
    );
  }

  async function viewCourse(id) {
    const c = await getCourse(id);
    state.course = c;
    renderSidebar(c);
    const prog = courseProgress(c);
    const first = available(c).find((m) => !progress(c.id).done[m.id]) || available(c)[0];
    main.replaceChildren(
      h("h1", {}, c.title),
      h("div", { class: "prose lead", html: md(c.description) }),
      c.authors.length ? h("p", { class: "muted" }, "Autoría: " + c.authors.join(", ")) : null,
      bar(prog.done, prog.total),
      first && h("p", {}, h("a", { class: "button", href: `#/c/${c.id}/${first.id}` }, prog.done ? "Continuar" : "Empezar")),
      h("h2", {}, "Módulos"),
      h(
        "ol",
        { class: "module-list" },
        c.modules.map((m) =>
          h(
            "li",
            { class: m.status === "planeado" ? "planned" : "" },
            m.status === "planeado" ? h("strong", {}, m.title) : h("a", { href: `#/c/${c.id}/${m.id}` }, h("strong", {}, m.title)),
            STATUS_LABEL[m.status] && h("span", { class: `badge badge-${m.status}` }, STATUS_LABEL[m.status]),
            m.duration && h("span", { class: "muted small" }, ` · ${m.duration}`),
            m.summary && h("div", { class: "muted", html: md(m.summary, true) })
          )
        )
      ),
      c.certificate && certificateBox(c, prog)
    );
  }

  function certificateBox(c, prog) {
    if (!prog.complete) {
      const pending = c.modules.length - available(c).length;
      return h(
        "section",
        { class: "block certificate-box" },
        h("div", { class: "block-label" }, "🎓 Certificado"),
        h("p", {}, pending ? `Disponible cuando el curso esté completo (faltan ${pending} módulo(s) por publicar).` : "Completa todos los módulos para obtenerlo.")
      );
    }
    return h(
      "section",
      { class: "block certificate-box" },
      h("div", { class: "block-label" }, "🎓 ¡Terminaste el curso!"),
      h("p", {}, h("a", { class: "button", href: `#/c/${c.id}/_certificado` }, "Obtener certificado"))
    );
  }

  async function viewModule(cid, mid) {
    const c = await getCourse(cid);
    state.course = c;
    const idx = c.modules.findIndex((m) => m.id === mid);
    const m = c.modules[idx];
    if (!m || m.status === "planeado") return viewCourse(cid);
    renderSidebar(c, mid);

    const listen = () => {
      const narr = m.segments.filter((s) => s.type === "narrate").map((s) => s.text);
      if (narr.length) return narr;
      return m.segments
        .map((s) => (s.type === "markdown" ? plainForSpeech(s.text) : s.type === "callout" ? plainForSpeech(s.text) : s.type === "translation" ? s.read : ""))
        .filter(Boolean);
    };

    const head = h(
      "header",
      { class: "module-head" },
      h("p", { class: "muted small" }, `Módulo ${idx + 1} de ${c.modules.length}`),
      h("h1", {}, m.title),
      m.status === "borrador" && h("p", { class: "badge badge-borrador" }, "Borrador: pendiente de revisión del tutor"),
      h("div", { class: "module-meta" }, m.duration && h("span", {}, "⏱ " + m.duration), speakButton(listen, "🔊 Escuchar el módulo")),
      m.objectives && m.objectives.length
        ? h(
            "details",
            { class: "objectives", open: true },
            h("summary", {}, "Al terminar podrás…"),
            h("ul", {}, m.objectives.map((o) => h("li", { html: md(o, true) })))
          )
        : null
    );

    const body = h("article", { class: "module-body" });
    m.segments.forEach((seg, i) => {
      const r = renderers[seg.type];
      if (r) body.append(r(seg, { course: c, module: m, index: i }));
    });

    const p = progress(c.id);
    const doneBtn = h("button", { type: "button", class: p.done[m.id] ? "button secondary" : "button" }, p.done[m.id] ? "✓ Completado" : "Marcar como completado");
    doneBtn.addEventListener("click", () => {
      const cur = progress(c.id);
      cur.done[m.id] = !cur.done[m.id];
      saveProgress(c.id, cur);
      renderSidebar(c, m.id);
      doneBtn.textContent = cur.done[m.id] ? "✓ Completado" : "Marcar como completado";
      doneBtn.className = cur.done[m.id] ? "button secondary" : "button";
    });

    const prev = c.modules.slice(0, idx).reverse().find((x) => x.status !== "planeado");
    const next = c.modules.slice(idx + 1).find((x) => x.status !== "planeado");
    const nav = h(
      "nav",
      { class: "module-nav", "aria-label": "Navegación entre módulos" },
      prev ? h("a", { href: `#/c/${c.id}/${prev.id}` }, "← " + prev.title) : h("span"),
      doneBtn,
      next ? h("a", { href: `#/c/${c.id}/${next.id}` }, next.title + " →") : h("a", { href: `#/c/${c.id}` }, "Volver al curso")
    );

    main.replaceChildren(head, body, nav);
  }

  async function viewCertificate(cid) {
    const c = await getCourse(cid);
    state.course = c;
    renderSidebar(c);
    if (!c.certificate || !courseProgress(c).complete) return viewCourse(cid);
    const saved = store.get("name", "");
    const input = h("input", { type: "text", value: saved, placeholder: "Tu nombre completo", "aria-label": "Tu nombre" });
    const sheet = h("div", { class: "certificate" });
    const draw = () => {
      const name = input.value.trim() || "—";
      store.set("name", input.value.trim());
      const date = new Date().toLocaleDateString(c.language || "es", { year: "numeric", month: "long", day: "numeric" });
      const code = hash(`${c.id}|${name}|${date}`);
      sheet.innerHTML = `
        <div class="cert-brand">AgLS</div>
        <p>Se reconoce que</p>
        <h2 class="cert-name">${esc(name)}</h2>
        <p>completó el curso</p>
        <h3 class="cert-course">${esc(c.title)}</h3>
        <p>${esc(date)}</p>
        ${c.authors.length ? `<p class="small">Tutoría: ${esc(c.authors.join(", "))}</p>` : ""}
        <p class="cert-code small">Código ${code} · certificado de participación, generado en el navegador y no verificable</p>`;
    };
    input.addEventListener("input", draw);
    draw();
    main.replaceChildren(
      h("div", { class: "no-print" }, h("h1", {}, "Certificado"), h("p", {}, "Escribe tu nombre y luego imprímelo o guárdalo como PDF."), input, " ", h("button", { type: "button", class: "button", onclick: () => window.print() }, "Imprimir / PDF")),
      sheet
    );
  }

  function hash(s) {
    let x = 2166136261;
    for (const ch of s) x = Math.imul(x ^ ch.codePointAt(0), 16777619) >>> 0;
    return x.toString(36).toUpperCase().padStart(7, "0");
  }

  // -------------------------------------------------------------------------
  // Rutas: #/  ·  #/c/<curso>  ·  #/c/<curso>/<módulo>
  // -------------------------------------------------------------------------
  async function route() {
    voice.stop();
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
    try {
      if (parts[0] === "c" && parts[1]) {
        if (parts[2] === "_certificado") await viewCertificate(parts[1]);
        else if (parts[2]) await viewModule(parts[1], parts[2]);
        else await viewCourse(parts[1]);
      } else if (embedded && embedded.catalog.length === 1 && !parts.length) {
        location.replace(`#/c/${embedded.catalog[0].id}`);
        return;
      } else await viewCatalog();
    } catch (e) {
      sidebar.hidden = true;
      main.replaceChildren(h("h1", {}, "Algo salió mal"), h("p", { class: "error" }, e.message), h("p", {}, h("a", { href: "#/" }, "Ir al inicio")));
    }
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  $("#btn-contrast").addEventListener("click", () => {
    const dark = prefs.theme ? prefs.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    prefs.theme = dark ? "light" : "dark";
    applyPrefs();
  });
  $("#btn-text").addEventListener("click", () => {
    prefs.big = !prefs.big;
    applyPrefs();
  });
  applyPrefs();
  window.addEventListener("hashchange", route);
  if ("speechSynthesis" in window) speechSynthesis.getVoices();
  // Esperar a que carguen todos los scripts (en el HTML único, los widgets van después de app.js).
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", route);
  else route();
})();
