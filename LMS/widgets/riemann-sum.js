/* Widget: la integral como suma de muchos rectángulos (suma de Riemann).
 * params: { fn: "x^2" | "sin" | "sqrt" | "parabola", a: 0, b: 2, n: 4, max: 200, mode: "mid" }
 */
(function () {
  const { h, math } = window.AGLS;

  const FNS = {
    "x^2": { f: (x) => x * x, F: (x) => x ** 3 / 3, tex: "x^2", a: 0, b: 2 },
    sin: { f: Math.sin, F: (x) => -Math.cos(x), tex: "\\sin x", a: 0, b: Math.PI },
    sqrt: { f: Math.sqrt, F: (x) => (2 / 3) * x ** 1.5, tex: "\\sqrt{x}", a: 0, b: 4 },
    parabola: { f: (x) => 4 - x * x, F: (x) => 4 * x - x ** 3 / 3, tex: "4 - x^2", a: -2, b: 2 },
  };
  const MODES = { left: "izquierda", mid: "punto medio", right: "derecha" };
  const fmt = (x) => (Math.abs(x) < 1e-9 ? "0" : x.toLocaleString("es", { maximumFractionDigits: 4 }));

  function render(root, params, api) {
    const spec = FNS[params.fn] || FNS["x^2"];
    const a = params.a ?? spec.a, b = params.b ?? spec.b;
    const max = params.max ?? 200;
    let n = params.n ?? 4;
    let mode = MODES[params.mode] ? params.mode : "mid";
    const exact = spec.F(b) - spec.F(a);
    let timer = null;

    const canvas = h("canvas", { role: "img", "aria-label": "Gráfica de la función con rectángulos debajo" });
    const slider = h("input", { type: "range", min: 1, max, value: n, style: "width:100%", "aria-label": "Número de rectángulos" });
    const nLabel = h("strong");
    const readout = h("div", { class: "small", "aria-live": "polite", style: "font-variant-numeric:tabular-nums;margin-top:.4rem" });
    const modeSel = h("select", { "aria-label": "Altura de cada rectángulo" },
      Object.entries(MODES).map(([k, v]) => h("option", { value: k, selected: k === mode }, v)));
    const play = h("button", { type: "button", class: "speak" }, "▶ Animar");

    slider.addEventListener("input", () => { n = +slider.value; draw(); });
    modeSel.addEventListener("change", () => { mode = modeSel.value; draw(); });
    play.addEventListener("click", () => {
      if (timer) return stop();
      play.textContent = "⏸ Pausar";
      n = 1;
      timer = setInterval(() => {
        n = n < 10 ? n + 1 : Math.min(max, Math.ceil(n * 1.25));
        slider.value = n;
        draw();
        if (n >= max) { stop(); api.complete(); }
      }, 450);
    });
    function stop() { clearInterval(timer); timer = null; play.textContent = "▶ Animar"; }

    const explain = window.AGLS.speakButton(() => [
      `Queremos el área bajo la curva entre ${fmt(a)} y ${fmt(b)}.`,
      "No sabemos medir áreas curvas, pero sí rectángulos: base por altura.",
      "Así que partimos el intervalo en n pedacitos iguales, ponemos un rectángulo en cada uno y los sumamos.",
      "Con pocos rectángulos la suma se equivoca. Con más, se equivoca menos.",
      "La integral es el número al que se acerca esa suma cuando los rectángulos se vuelven infinitamente delgados. Eso es lo que significa ir al límite.",
    ], "🔊 Explícamelo");

    root.append(
      h("div", { html: math(`\\sum_{i=1}^{n} f(x_i)\\,\\Delta x \\quad\\underset{n \\to \\infty}{\\longrightarrow}\\quad \\int_{${String(a)}}^{${b === Math.PI ? "\\pi" : String(b)}} ${spec.tex}\\,dx`, true) }),
      canvas,
      h("div", { style: "display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin-top:.4rem" },
        h("span", {}, "Rectángulos: ", nLabel), play, h("label", { class: "small" }, "Altura en el ", modeSel), explain),
      slider,
      readout
    );

    function colors() {
      const s = getComputedStyle(document.documentElement);
      return { text: s.getPropertyValue("--text"), line: s.getPropertyValue("--line"), acc: s.getPropertyValue("--accent"), ok: s.getPropertyValue("--ok") };
    }

    function sum() {
      const dx = (b - a) / n;
      let s = 0;
      for (let i = 0; i < n; i++) s += spec.f(a + dx * (i + (mode === "left" ? 0 : mode === "right" ? 1 : 0.5))) * dx;
      return s;
    }

    function draw() {
      const W = Math.min(root.clientWidth || 600, 760), H = Math.round(W * 0.55), dpr = window.devicePixelRatio || 1;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      const c = colors();
      const pad = 30;
      let ymin = 0, ymax = 0;
      for (let i = 0; i <= 200; i++) { const y = spec.f(a + ((b - a) * i) / 200); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); }
      ymax *= 1.1;
      const X = (x) => pad + ((x - a) / (b - a)) * (W - 2 * pad);
      const Y = (y) => H - pad - ((y - ymin) / (ymax - ymin || 1)) * (H - 2 * pad);

      // Rectángulos
      const dx = (b - a) / n;
      ctx.fillStyle = c.acc; ctx.globalAlpha = 0.28; ctx.strokeStyle = c.acc;
      for (let i = 0; i < n; i++) {
        const x0 = a + dx * i;
        const y = spec.f(x0 + dx * (mode === "left" ? 0 : mode === "right" ? 1 : 0.5));
        ctx.fillRect(X(x0), Math.min(Y(y), Y(0)), X(x0 + dx) - X(x0), Math.abs(Y(y) - Y(0)));
        if (n <= 60) { ctx.globalAlpha = 0.7; ctx.strokeRect(X(x0), Math.min(Y(y), Y(0)), X(x0 + dx) - X(x0), Math.abs(Y(y) - Y(0))); ctx.globalAlpha = 0.28; }
      }
      ctx.globalAlpha = 1;
      // Ejes
      ctx.strokeStyle = c.line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad, Y(0)); ctx.lineTo(W - pad, Y(0)); ctx.stroke();
      // Curva
      ctx.strokeStyle = c.ok; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 300; i++) { const x = a + ((b - a) * i) / 300; i ? ctx.lineTo(X(x), Y(spec.f(x))) : ctx.moveTo(X(x), Y(spec.f(x))); }
      ctx.stroke();
      ctx.fillStyle = c.text; ctx.font = "13px system-ui";
      ctx.fillText(b === Math.PI ? "π" : fmt(b), X(b) - 8, Y(0) + 18);
      ctx.fillText(fmt(a), X(a) - 4, Y(0) + 18);

      const s = sum();
      nLabel.textContent = n;
      readout.innerHTML = `Suma de los ${n} rectángulos: <b>${fmt(s)}</b> · Área exacta (la integral): <b>${fmt(exact)}</b> · Error: <b>${fmt(Math.abs(s - exact))}</b>`;
      if (n >= 100 && !timer) api.complete();
    }

    draw();
    window.addEventListener("resize", draw);
  }

  window.AGLS.registerWidget("riemann-sum", { render });
})();
