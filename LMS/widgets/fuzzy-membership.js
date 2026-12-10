/* Widget: pertenencia difusa frente a pertenencia clásica.
 * params: {
 *   variable: "Temperatura", unit: "°C", min: 0, max: 40, x: 24,
 *   sets: [ { name: "templada", points: [10, 16, 22, 28] },   // trapecio a ≤ b ≤ c ≤ d
 *           { name: "calurosa", points: [22, 30, 40, 40] } ]
 * }
 * Con dos conjuntos aparecen los operadores: y (mínimo), o (máximo), no (1 − μ).
 */
(function () {
  const { h, math } = window.AGLS;
  const COLORS = ["#2f5bd3", "#c2410c"];
  const fmt = (v) => v.toLocaleString("es", { maximumFractionDigits: 2 });

  function trap([a, b, c, d], x) {
    if (x < a || x > d) return 0;
    if (x >= b && x <= c) return 1;
    if (x < b) return b === a ? 1 : (x - a) / (b - a);
    return d === c ? 1 : (d - x) / (d - c);
  }
  // Versión clásica (sí/no): pertenece si está entre los puntos medios de las rampas.
  function crisp([a, b, c, d], x) {
    return x >= (a + b) / 2 && x <= (c + d) / 2 ? 1 : 0;
  }

  function render(root, params, api) {
    const unit = params.unit ?? "";
    const min = params.min ?? 0, max = params.max ?? 40;
    const sets = (params.sets || [{ name: "templada", points: [10, 16, 22, 28] }, { name: "calurosa", points: [22, 30, 40, 40] }]).slice(0, 2);
    let x = params.x ?? (min + max) / 2;
    let fuzzy = true;
    let op = "none";
    const seen = new Set();

    const canvas = h("canvas", { role: "img", "aria-label": "Gráfica de pertenencia" });
    const slider = h("input", { type: "range", min, max, step: (max - min) / 400, value: x, style: "width:100%", "aria-label": params.variable || "Valor" });
    const readout = h("div", { "aria-live": "polite", style: "font-variant-numeric:tabular-nums" });
    const modeBtn = h("button", { type: "button", class: "speak" });
    const ops = sets.length === 2
      ? h("div", { style: "display:flex;gap:.4rem;flex-wrap:wrap;align-items:center" },
          h("span", { class: "small muted" }, "Combinar:"),
          [["none", "nada"], ["and", `${sets[0].name} Y ${sets[1].name}`], ["or", `${sets[0].name} O ${sets[1].name}`], ["not", `NO ${sets[0].name}`]].map(([k, label]) => {
            const b = h("button", { type: "button", class: "speak", "data-op": k }, label);
            b.addEventListener("click", () => { op = k; seen.add(k); draw(); if (seen.size >= 4) api.complete(); });
            return b;
          }))
      : null;
    const formula = h("div", { class: "small" });

    slider.addEventListener("input", () => { x = +slider.value; draw(); });
    modeBtn.addEventListener("click", () => { fuzzy = !fuzzy; seen.add(fuzzy ? "fuzzy" : "crisp"); draw(); });

    root.append(
      h("div", { style: "display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;margin-bottom:.4rem" }, modeBtn,
        window.AGLS.speakButton(() => [readout.textContent], "🔊 Leer valores")),
      canvas, slider, readout, ops, formula
    );

    function mu(i, v) { return (fuzzy ? trap : crisp)(sets[i].points, v); }
    function opVal(v) {
      if (op === "and") return Math.min(mu(0, v), mu(1, v));
      if (op === "or") return Math.max(mu(0, v), mu(1, v));
      if (op === "not") return 1 - mu(0, v);
      return null;
    }

    function draw() {
      const W = Math.min(root.clientWidth || 600, 760), H = Math.round(W * 0.45), dpr = window.devicePixelRatio || 1;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      const st = getComputedStyle(document.documentElement);
      const text = st.getPropertyValue("--text"), line = st.getPropertyValue("--line"), ok = st.getPropertyValue("--ok");
      const pad = 34;
      const X = (v) => pad + ((v - min) / (max - min)) * (W - 2 * pad);
      const Y = (m) => H - pad - m * (H - 2 * pad - 10);

      ctx.strokeStyle = line; ctx.fillStyle = text; ctx.font = "12px system-ui"; ctx.lineWidth = 1;
      [0, 0.5, 1].forEach((m) => { ctx.beginPath(); ctx.moveTo(pad, Y(m)); ctx.lineTo(W - pad, Y(m)); ctx.stroke(); ctx.fillText(String(m), 6, Y(m) + 4); });
      for (let k = 0; k <= 4; k++) { const v = min + ((max - min) * k) / 4; ctx.fillText(fmt(v) + unit, X(v) - 10, H - 10); }

      // Resultado de la operación, sombreado
      if (op !== "none") {
        ctx.fillStyle = ok; ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(X(min), Y(0));
        for (let i = 0; i <= 400; i++) { const v = min + ((max - min) * i) / 400; ctx.lineTo(X(v), Y(opVal(v))); }
        ctx.lineTo(X(max), Y(0)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      }
      // Conjuntos
      sets.forEach((s, i) => {
        ctx.strokeStyle = COLORS[i]; ctx.lineWidth = 3; ctx.beginPath();
        for (let k = 0; k <= 800; k++) { const v = min + ((max - min) * k) / 800; k ? ctx.lineTo(X(v), Y(mu(i, v))) : ctx.moveTo(X(v), Y(mu(i, v))); }
        ctx.stroke();
        ctx.fillStyle = COLORS[i]; ctx.font = "bold 13px system-ui";
        const [a, b, c] = s.points; ctx.fillText(s.name, X((b + c) / 2) - 20, Y(1) - 6 - i * 0);
      });
      // Cursor
      ctx.strokeStyle = text; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(1.05)); ctx.stroke(); ctx.setLineDash([]);
      sets.forEach((s, i) => { ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(X(x), Y(mu(i, x)), 5, 0, 7); ctx.fill(); });

      modeBtn.textContent = fuzzy ? "Ver versión clásica (sí / no)" : "Ver versión difusa (un poco)";
      const vals = sets.map((s, i) => `<span style="color:${COLORS[i]}">«${s.name}»: <b>${fmt(mu(i, x))}</b></span>`).join(" · ");
      let extra = "";
      if (op !== "none") {
        const names = { and: `${sets[0].name} Y ${sets[1].name}`, or: `${sets[0].name} O ${sets[1].name}`, not: `NO ${sets[0].name}` };
        extra = ` · <span style="color:${ok}">«${names[op]}»: <b>${fmt(opVal(x))}</b></span>`;
      }
      readout.innerHTML = `${params.variable || "Valor"} = <b>${fmt(x)}${unit}</b> → pertenece a ${vals}${extra}${fuzzy ? "" : " <span class=\"muted small\">(versión clásica: solo 0 o 1)</span>"}`;
      formula.innerHTML = {
        none: "",
        and: math("\\mu_{A \\cap B}(x) = \\min\\big(\\mu_A(x),\\, \\mu_B(x)\\big)", true),
        or: math("\\mu_{A \\cup B}(x) = \\max\\big(\\mu_A(x),\\, \\mu_B(x)\\big)", true),
        not: math("\\mu_{\\neg A}(x) = 1 - \\mu_A(x)", true),
      }[op];
      if (ops) ops.querySelectorAll("button").forEach((b) => (b.style.outline = b.dataset.op === op ? "2px solid var(--ok)" : ""));
    }

    draw();
    window.addEventListener("resize", draw);
  }

  window.AGLS.registerWidget("fuzzy-membership", { render });
})();
