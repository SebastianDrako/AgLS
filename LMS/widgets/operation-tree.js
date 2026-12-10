/* Widget: árbol de operaciones y sus notaciones.
 * params: {
 *   expression: "(2 + 3) × 4",            // operación inicial
 *   examples: ["2 + 3 × 4", "(2 + 3) × 4"], // botones de ejemplo (opcional)
 *   editable: true,                        // permitir escribir otras operaciones
 *   evaluate: true                         // botón para resolver paso a paso
 * }
 * Dibuja el árbol de una operación y la muestra en notación normal, polaca,
 * polaca inversa y en palabras. Tocar un nodo resalta su rama en todas las
 * notaciones: cada rama es un bloque seguido en la polaca y en la inversa.
 */
(function () {
  const { h } = window.AGLS;

  const OPS = {
    "+": { prec: 1, name: (a, b) => `la suma de ${a} y ${b}`, f: (a, b) => a + b },
    "−": { prec: 1, name: (a, b) => `la resta de ${a} menos ${b}`, f: (a, b) => a - b },
    "×": { prec: 2, name: (a, b) => `el producto de ${a} por ${b}`, f: (a, b) => a * b },
    "÷": { prec: 2, name: (a, b) => `la división de ${a} entre ${b}`, f: (a, b) => a / b },
  };
  const ALIAS = { "+": "+", "-": "−", "−": "−", "*": "×", x: "×", X: "×", "×": "×", "·": "×", "/": "÷", ":": "÷", "÷": "÷" };

  const css = `
  .opt-input { display:flex; gap:.5rem; flex-wrap:wrap; align-items:center; margin-bottom:.6rem; }
  .opt-input input { flex:1; min-width:12rem; font:inherit; font-size:1.1rem; padding:.35rem .6rem; border:1px solid var(--line); border-radius:8px; background:var(--bg); color:var(--text); }
  .opt-examples { display:flex; gap:.4rem; flex-wrap:wrap; margin-bottom:.6rem; }
  .opt-svg { width:100%; max-width:640px; display:block; margin:0 auto; }
  .opt-node { cursor:pointer; }
  .opt-node:focus { outline:none; }
  .opt-node:focus circle, .opt-node:focus rect { stroke-width:4; }
  .opt-node.hl circle, .opt-node.hl rect { fill: var(--ok-soft); stroke: var(--ok); }
  .opt-node.done rect { fill: var(--accent-soft); }
  .opt-edge.hl { stroke: var(--ok); stroke-width:3; }
  .opt-table { width:100%; border-collapse:collapse; margin-top:.6rem; }
  .opt-table th { text-align:left; font-weight:600; color:var(--muted); font-size:.85rem; padding:.35rem .5rem; white-space:nowrap; vertical-align:top; }
  .opt-table td { padding:.35rem .5rem; font-family: ui-monospace, "SFMono-Regular", Consolas, monospace; font-size:1.05rem; }
  .opt-table td.words { font-family: inherit; font-size: 1rem; }
  .opt-table tr + tr { border-top:1px solid var(--line); }
  .opt-tok { padding:0 .12rem; border-radius:4px; }
  .opt-tok.hl { background: var(--ok-soft); color: var(--ok); font-weight:700; }
  .opt-msg { margin:.5rem 0; padding:.4rem .7rem; border-radius:8px; background:var(--accent-soft); }
  .opt-msg.err { background:var(--bad-soft); color:var(--bad); }
  @media (prefers-reduced-motion: no-preference) { .opt-node circle, .opt-node rect { transition: fill .2s; } }
  `;

  // --- Análisis: texto → árbol --------------------------------------------
  function tokenize(src) {
    const out = [];
    const re = /\s*(\d+(?:[.,]\d+)?|[()+\-−*xX×·/:÷])/y;
    let m, pos = 0;
    src = src.trim();
    while (pos < src.length) {
      re.lastIndex = pos;
      m = re.exec(src);
      if (!m) throw new Error(`No entiendo «${src.slice(pos).trim()[0]}». Usa números, + − × ÷ y paréntesis.`);
      const t = m[1];
      if (/^\d/.test(t)) out.push({ num: parseFloat(t.replace(",", ".")), text: t });
      else if (t === "(" || t === ")") out.push({ paren: t });
      else out.push({ op: ALIAS[t] });
      pos = re.lastIndex;
      while (pos < src.length && /\s/.test(src[pos])) pos++;
    }
    return out;
  }

  function parse(src) {
    const toks = tokenize(src);
    let i = 0;
    const peek = () => toks[i];
    function primary() {
      const t = toks[i++];
      if (!t) throw new Error("La operación está incompleta.");
      if (t.num !== undefined) return { num: t.num, text: t.text };
      if (t.paren === "(") {
        const e = expr(0);
        if (!peek() || peek().paren !== ")") throw new Error("Falta cerrar un paréntesis.");
        i++;
        return e;
      }
      if (t.op === "−") throw new Error("Por ahora sin números negativos: llegan en el módulo de los enteros.");
      throw new Error(`Sobra «${t.op || t.paren}».`);
    }
    function expr(minPrec) {
      let left = primary();
      while (peek() && peek().op && OPS[peek().op].prec >= minPrec) {
        const op = toks[i++].op;
        const right = expr(OPS[op].prec + 1); // izquierda a derecha
        left = { op, left, right };
      }
      return left;
    }
    if (!toks.length) throw new Error("Escribe una operación.");
    const tree = expr(0);
    if (i < toks.length) throw new Error(toks[i].paren === ")" ? "Sobra un paréntesis de cierre." : "Faltan operaciones entre los números.");
    let id = 0;
    (function number(n, depth) {
      n.id = id++;
      n.depth = depth;
      if (n.op) { number(n.left, depth + 1); number(n.right, depth + 1); }
    })(tree, 0);
    return tree;
  }

  // --- Notaciones ----------------------------------------------------------
  const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toLocaleString("es", { maximumFractionDigits: 3 }));
  const label = (n) => (n.op ? n.op : n.text ?? fmt(n.num));

  function prefix(n) { return n.op ? [{ t: n.op, n }, ...prefix(n.left), ...prefix(n.right)] : [{ t: label(n), n }]; }
  function postfix(n) { return n.op ? [...postfix(n.left), ...postfix(n.right), { t: n.op, n }] : [{ t: label(n), n }]; }
  function infix(n, parentPrec = 0, right = false) {
    if (!n.op) return [{ t: label(n), n }];
    const p = OPS[n.op].prec;
    const body = [...infix(n.left, p, false), { t: n.op, n }, ...infix(n.right, p, true)];
    const needs = p < parentPrec || (right && p === parentPrec);
    return needs ? [{ t: "(", n }, ...body, { t: ")", n }] : body;
  }
  function words(n) { return n.op ? OPS[n.op].name(words(n.left), words(n.right)) : label(n); }
  function nodes(n) { return n.op ? [n, ...nodes(n.left), ...nodes(n.right)] : [n]; }
  function contains(root, target) { return root === target || (root.op && (contains(root.left, target) || contains(root.right, target))); }

  // --- Dibujo --------------------------------------------------------------
  function layout(tree) {
    let leaf = 0, maxDepth = 0;
    (function walk(n) {
      maxDepth = Math.max(maxDepth, n.depth);
      if (!n.op) { n.x = leaf++; return; }
      walk(n.left); walk(n.right);
      n.x = (n.left.x + n.right.x) / 2;
    })(tree);
    return { leaves: leaf, depth: maxDepth };
  }

  function render(root, params, api) {
    if (!document.getElementById("opt-style")) document.head.append(h("style", { id: "opt-style" }, css));
    const editable = params.editable !== false;
    const canEval = params.evaluate !== false;
    let tree = null, selected = null, values = new Map(), stepsDone = 0;

    const input = h("input", { type: "text", value: params.expression || "(2 + 3) × 4", "aria-label": "Operación", spellcheck: "false", autocomplete: "off" });
    const drawBtn = h("button", { type: "button", class: "speak" }, "Dibujar árbol");
    const msg = h("div", { class: "opt-msg", "aria-live": "polite" });
    const svgHost = h("div");
    const table = h("table", { class: "opt-table" });
    const stepBtn = h("button", { type: "button", class: "speak" }, "▶ Resolver un paso");
    const resetBtn = h("button", { type: "button", class: "speak" }, "↺ Volver al árbol");
    const listen = window.AGLS.speakButton(() => [tree ? `La operación se lee: ${words(tree)}.` : ""], "🔊 Leer en palabras");

    drawBtn.addEventListener("click", () => load(input.value));
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") load(input.value); });
    stepBtn.addEventListener("click", step);
    resetBtn.addEventListener("click", () => { values = new Map(); stepsDone = 0; selected = null; draw(); hint(); });

    const examples = params.examples && params.examples.length
      ? h("div", { class: "opt-examples" }, h("span", { class: "small muted" }, "Ejemplos:"),
          params.examples.map((ex) => h("button", { type: "button", class: "speak", onclick: () => { input.value = ex; load(ex); } }, ex)))
      : null;

    root.append(
      editable ? h("div", { class: "opt-input" }, input, drawBtn) : null,
      examples,
      msg,
      svgHost,
      h("div", { style: "display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center;margin:.4rem 0" }, listen, canEval ? stepBtn : null, canEval ? resetBtn : null),
      table
    );

    function hint() {
      msg.className = "opt-msg";
      msg.textContent = "Toca un nodo del árbol para ver dónde está esa rama en cada notación.";
    }

    function load(src) {
      try {
        tree = parse(src);
      } catch (e) {
        msg.className = "opt-msg err";
        msg.textContent = e.message;
        return;
      }
      values = new Map(); stepsDone = 0; selected = null;
      draw();
      hint();
    }

    function select(n) {
      selected = selected === n ? null : n;
      draw();
      if (selected) {
        msg.className = "opt-msg";
        msg.innerHTML = selected.op
          ? `Esta rama es <b>${words(selected)}</b>. Fíjate: en la polaca y en la inversa ocupa un bloque seguido.`
          : `Una hoja: el número <b>${label(selected)}</b>. Las hojas no tienen ramas debajo.`;
      } else hint();
    }

    function step() {
      if (!tree) return;
      // La operación más a la izquierda cuyas dos ramas ya son números.
      const ready = nodes(tree).filter((n) => n.op && !values.has(n) && isValue(n.left) && isValue(n.right));
      if (!ready.length) return;
      ready.sort((a, b) => b.depth - a.depth || a.x - b.x);
      const n = ready[0];
      const a = val(n.left), b = val(n.right);
      if (n.op === "÷" && b === 0) {
        msg.className = "opt-msg err";
        msg.textContent = "Aquí aparece una división entre 0, que no tiene resultado. Lo veremos con calma más adelante.";
        return;
      }
      values.set(n, OPS[n.op].f(a, b));
      stepsDone++;
      selected = n;
      draw();
      msg.className = "opt-msg";
      const done = values.has(tree);
      msg.innerHTML = `Paso ${stepsDone}: ${fmt(a)} ${n.op} ${fmt(b)} = <b>${fmt(values.get(n))}</b>.` +
        (done ? " ¡Llegamos a la raíz! Se resolvió de abajo hacia arriba." : " La rama se convirtió en un número; sigue subiendo.");
      if (done) api.complete();
    }

    function isValue(n) { return !n.op || values.has(n); }
    function val(n) { return n.op ? values.get(n) : n.num; }

    function draw() {
      if (!tree) return;
      const { leaves, depth } = layout(tree);
      const gapX = 74, gapY = 78, r = 22, pad = 34;
      const W = leaves * gapX + pad * 2, H = depth * gapY + pad * 2;
      const X = (n) => pad + gapX / 2 + n.x * gapX;
      const Y = (n) => pad + n.depth * gapY;
      const NS = "http://www.w3.org/2000/svg";
      const el = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); kids.forEach((k) => e.append(k)); return e; };
      const svg = el("svg", { class: "opt-svg", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Árbol de ${words(tree)}`, style: `max-width:${Math.round(W * 1.1)}px` });
      const style = getComputedStyle(document.documentElement);
      const C = { text: style.getPropertyValue("--text").trim(), line: style.getPropertyValue("--line").trim(), surface: style.getPropertyValue("--surface").trim(), acc: style.getPropertyValue("--accent").trim() };

      const all = nodes(tree);
      const visible = (n) => !hiddenBy(n);
      const hiddenBy = (n) => all.some((p) => p.op && values.has(p) && p !== n && contains(p, n));
      for (const n of all) {
        if (!n.op || values.has(n) || !visible(n)) continue;
        for (const c of [n.left, n.right]) {
          const hl = selected && contains(selected, n) ? " hl" : "";
          svg.append(el("line", { class: "opt-edge" + hl, x1: X(n), y1: Y(n), x2: X(c), y2: Y(c), stroke: C.line, "stroke-width": 2 }));
        }
      }
      for (const n of all) {
        if (!visible(n)) continue;
        const isNum = !n.op || values.has(n);
        const txt = n.op && values.has(n) ? fmt(values.get(n)) : label(n);
        const hl = selected && contains(selected, n) ? " hl" : "";
        const g = el("g", { class: "opt-node" + hl + (n.op && values.has(n) ? " done" : ""), tabindex: 0, role: "button", "aria-label": n.op && !values.has(n) ? words(n) : `número ${txt}` });
        if (isNum) {
          const w = Math.max(40, 13 * String(txt).length + 18);
          g.append(el("rect", { x: X(n) - w / 2, y: Y(n) - 18, width: w, height: 36, rx: 8, fill: C.surface, stroke: C.text, "stroke-width": 2 }));
        } else {
          g.append(el("circle", { cx: X(n), cy: Y(n), r, fill: C.surface, stroke: C.acc, "stroke-width": 3 }));
        }
        g.append(el("text", { x: X(n), y: Y(n) + 6, "text-anchor": "middle", "font-size": isNum ? 18 : 22, "font-weight": 700, fill: isNum ? C.text : C.acc, "font-family": "system-ui, sans-serif" }, document.createTextNode(txt)));
        g.addEventListener("click", () => select(n));
        g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(n); } });
        svg.append(g);
      }
      svgHost.replaceChildren(svg);

      const space = (prev, cur) => prev && prev.t !== "(" && cur.t !== ")" ? " " : "";
      const toks = (list) => h("span", {}, list.flatMap((x, i) => [space(list[i - 1], x), h("span", { class: "opt-tok" + (selected && contains(selected, x.n) ? " hl" : "") }, x.t)]));
      table.replaceChildren(
        h("tr", {}, h("th", {}, "Normal"), h("td", {}, toks(infix(tree)))),
        h("tr", {}, h("th", {}, "Polaca"), h("td", {}, toks(prefix(tree)))),
        h("tr", {}, h("th", {}, "Polaca inversa"), h("td", {}, toks(postfix(tree)))),
        h("tr", {}, h("th", {}, "En palabras"), h("td", { class: "words" }, words(tree)))
      );
      stepBtn.disabled = values.has(tree) || !tree.op;
    }

    load(input.value);
  }

  window.AGLS.registerWidget("operation-tree", { render });
})();
