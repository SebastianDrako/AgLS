/* Widget: multiplicación egipcia (duplicar y sumar).
 * params: { a: 13, b: 23, narrate: true }
 * Se duplica una columna que empieza en 1 y otra que empieza en a. Luego se
 * eligen (arrastrando o tocando) las filas cuya columna izquierda suma b.
 * La suma de la columna derecha de esas filas es a × b.
 */
(function () {
  const { h } = window.AGLS;

  const css = `
  .egy { --c1: #2f5bd3; --c2: #c2410c; }
  .egy-head { display:flex; flex-wrap:wrap; gap:.6rem; align-items:center; margin-bottom:.6rem; }
  .egy-head input { width:4.5rem; font:inherit; padding:.2rem .4rem; border:1px solid var(--line); border-radius:6px; background:var(--bg); color:var(--text); }
  .egy-grid { display:grid; grid-template-columns: 1fr 1fr; gap:1rem; }
  @media (max-width:600px){ .egy-grid { grid-template-columns:1fr; } }
  .egy-rows, .egy-basket { min-height: 8rem; border-radius:10px; padding:.5rem; }
  .egy-rows { background: var(--bg); }
  .egy-basket { border: 2px dashed var(--line); transition: background .15s, border-color .15s; }
  .egy-basket.hover { border-color: var(--ok); background: var(--ok-soft); }
  .egy-row { display:flex; justify-content:space-between; gap:1rem; padding:.45rem .8rem; margin:.3rem 0; border-radius:8px; background: var(--surface); border:2px solid var(--line); cursor:grab; user-select:none; touch-action:none; font-variant-numeric: tabular-nums; font-size:1.1rem; animation: egy-in .3s ease; }
  .egy-row.sel { border-color: var(--ok); background: var(--ok-soft); }
  .egy-row .l { color: var(--c1); font-weight:700; }
  .egy-row .r { color: var(--c2); font-weight:700; }
  .egy-ghost { position:fixed; pointer-events:none; z-index:50; opacity:.9; box-shadow:0 8px 20px rgba(0,0,0,.25); }
  .egy-status { margin:.6rem 0; padding:.5rem .8rem; border-radius:8px; background: var(--accent-soft); }
  .egy-status.win { background: var(--ok-soft); }
  .egy-sum { font-variant-numeric: tabular-nums; }
  .egy-btns { display:flex; gap:.5rem; flex-wrap:wrap; margin-top:.5rem; }
  .egy-btns button { background: var(--accent-soft); color: var(--accent); border:none; border-radius:8px; padding:.4rem .8rem; cursor:pointer; font-weight:600; }
  .egy-btns button:disabled { opacity:.45; cursor:default; }
  @keyframes egy-in { from { transform: translateY(-6px); opacity:0; } to { transform:none; opacity:1; } }
  @media (prefers-reduced-motion: reduce) { .egy-row { animation:none; } }
  `;

  function render(root, params, api) {
    if (!document.getElementById("egy-style")) document.head.append(h("style", { id: "egy-style" }, css));
    let a = clamp(params.a ?? 13), b = clamp(params.b ?? 23);
    let narrate = params.narrate !== false;
    let rows, selected;

    const inA = h("input", { type: "number", min: 1, max: 999, value: a, "aria-label": "Primer número" });
    const inB = h("input", { type: "number", min: 1, max: 999, value: b, "aria-label": "Segundo número" });
    const narr = h("input", { type: "checkbox", checked: narrate });
    const head = h(
      "div", { class: "egy-head" },
      h("strong", {}, "Multiplicar "), inA, h("strong", {}, " × "), inB,
      h("button", { type: "button", class: "speak", onclick: () => { a = clamp(+inA.value); b = clamp(+inB.value); reset(); } }, "Usar estos números"),
      h("label", { class: "small muted" }, narr, " narrar los pasos")
    );
    narr.addEventListener("change", () => { narrate = narr.checked; if (!narrate) window.AGLS.stopSpeaking(); });

    const status = h("div", { class: "egy-status", "aria-live": "polite" });
    const list = h("div", { class: "egy-rows", "aria-label": "Tabla de duplicaciones" });
    const basket = h("div", { class: "egy-basket", "aria-label": "Canasta: filas elegidas" });
    const sumL = h("div", { class: "egy-sum" });
    const btnDouble = h("button", { type: "button" }, "➕ Duplicar");
    const btnHint = h("button", { type: "button" }, "💡 Pista");
    const btnReset = h("button", { type: "button" }, "↺ Empezar de nuevo");
    btnDouble.addEventListener("click", double);
    btnHint.addEventListener("click", hint);
    btnReset.addEventListener("click", reset);

    root.append(
      h("div", { class: "egy" },
        head, status,
        h("div", { class: "egy-grid" },
          h("div", {}, h("div", { class: "small muted" }, h("span", { style: "color:var(--c1)" }, "■ duplicar el 1"), "  ·  ", h("span", { style: "color:var(--c2)" }, `■ duplicar el primer número`)), list),
          h("div", {}, h("div", { class: "small muted" }, "Canasta: arrastra (o toca) filas aquí"), basket, sumL)
        ),
        h("div", { class: "egy-btns" }, btnDouble, btnHint, btnReset)
      )
    );

    function say(text, speak = true) {
      status.innerHTML = text;
      status.classList.remove("win");
      if (narrate && speak) window.AGLS.speak(status.textContent);
    }

    function reset() {
      inA.value = a; inB.value = b;
      rows = [[1, a]];
      selected = new Set();
      btnDouble.disabled = false;
      say(`Vamos a multiplicar <b>${a} × ${b}</b> solo sabiendo <b>duplicar</b> y <b>sumar</b>. Empezamos con la fila <b>1 → ${a}</b>. Pulsa «Duplicar» para crear la siguiente fila.`);
      draw();
    }

    function double() {
      const [l, r] = rows[rows.length - 1];
      if (l * 2 > b) {
        btnDouble.disabled = true;
        say(`La siguiente fila empezaría en <b>${l * 2}</b>, que ya es mayor que ${b}. ¡No hace falta seguir! Ahora busca filas cuya columna <span style="color:var(--c1)">azul</span> sume exactamente <b>${b}</b> y ponlas en la canasta.`);
        return;
      }
      rows.push([l * 2, r * 2]);
      say(`Duplicamos las dos columnas: ${l} + ${l} = <b>${l * 2}</b> y ${r} + ${r} = <b>${r * 2}</b>.`);
      if (l * 4 > b) {
        btnDouble.disabled = true;
        setTimeout(() => {
          status.innerHTML += ` <br>Duplicar otra vez daría ${l * 4}, más que ${b}: paramos aquí. Ahora elige filas cuya columna <span style="color:var(--c1)">azul</span> sume <b>${b}</b>.`;
        }, 50);
      }
      draw();
    }

    function hint() {
      // Representación binaria de b: de la fila más grande a la más pequeña.
      let rest = b;
      for (let i = rows.length - 1; i >= 0; i--) {
        const l = rows[i][0];
        if (l <= rest && !selected.has(i)) {
          say(`Pista: empieza por la fila más grande que quepa en lo que falta. Prueba con la fila <b>${l}</b>.`);
          return;
        }
        if (selected.has(i)) rest -= l;
      }
      if (btnDouble.disabled === false) say("Pista: primero duplica hasta que no puedas más.");
      else say("Revisa la canasta: quizá sobra alguna fila.");
    }

    function toggle(i) {
      selected.has(i) ? selected.delete(i) : selected.add(i);
      draw();
      check();
    }

    function check() {
      const left = [...selected].reduce((s, i) => s + rows[i][0], 0);
      const right = [...selected].reduce((s, i) => s + rows[i][1], 0);
      if (left === b) {
        const parts = [...selected].sort((x, y) => x - y);
        status.innerHTML = `🎉 ¡Lo lograste! ${parts.map((i) => rows[i][0]).join(" + ")} = <b>${b}</b>, así que sumamos sus compañeros: ${parts.map((i) => rows[i][1]).join(" + ")} = <b>${right}</b>.<br>Y efectivamente, <b>${a} × ${b} = ${a * b}</b>.`;
        status.classList.add("win");
        if (narrate) window.AGLS.speak(`¡Lo lograste! ${a} por ${b} es ${right}.`);
        api.complete();
      } else if (left > b) {
        say(`La columna azul suma ${left}, que se pasa de ${b}. Saca alguna fila de la canasta.`, false);
      } else if (selected.size) {
        say(`La columna azul suma ${left}. Faltan <b>${b - left}</b> para llegar a ${b}.`, false);
      }
    }

    function draw() {
      list.replaceChildren();
      basket.replaceChildren();
      rows.forEach(([l, r], i) => {
        const el = h("div", { class: "egy-row" + (selected.has(i) ? " sel" : ""), role: "button", tabindex: 0, "aria-pressed": selected.has(i) ? "true" : "false", "aria-label": `Fila ${l} y ${r}` },
          h("span", { class: "l" }, l), h("span", {}, "→"), h("span", { class: "r" }, r));
        drag(el, i);
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(i); } });
        (selected.has(i) ? basket : list).append(el);
      });
      if (!selected.size) basket.append(h("p", { class: "muted small" }, "(vacía)"));
      const left = [...selected].reduce((s, i) => s + rows[i][0], 0);
      const right = [...selected].reduce((s, i) => s + rows[i][1], 0);
      sumL.innerHTML = selected.size
        ? `<span style="color:var(--c1)">azul: <b>${left}</b> / ${b}</span> · <span style="color:var(--c2)">naranja: <b>${right}</b></span>`
        : "";
    }

    // Arrastrar con puntero (ratón, dedo o lápiz). Un toque sin mover también vale.
    function drag(el, i) {
      el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const start = { x: e.clientX, y: e.clientY };
        let ghost = null;
        el.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const dx = ev.clientX - start.x, dy = ev.clientY - start.y;
          if (!ghost && Math.hypot(dx, dy) > 6) {
            const r = el.getBoundingClientRect();
            ghost = el.cloneNode(true);
            ghost.classList.add("egy-ghost");
            ghost.style.width = r.width + "px";
            document.body.append(ghost);
            el.style.opacity = ".3";
          }
          if (ghost) {
            ghost.style.left = ev.clientX - 30 + "px";
            ghost.style.top = ev.clientY - 18 + "px";
            basket.classList.toggle("hover", inside(basket, ev));
          }
        };
        const up = (ev) => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerup", up);
          el.removeEventListener("pointercancel", up);
          basket.classList.remove("hover");
          if (!ghost) return toggle(i);
          ghost.remove();
          el.style.opacity = "";
          const overBasket = inside(basket, ev);
          if (overBasket !== selected.has(i)) toggle(i);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
      });
    }

    reset();
  }

  function inside(el, ev) {
    const r = el.getBoundingClientRect();
    return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
  }
  function clamp(n) {
    n = Math.round(+n || 1);
    return Math.min(999, Math.max(1, n));
  }

  window.AGLS.registerWidget("egyptian-multiplication", { render });
})();
