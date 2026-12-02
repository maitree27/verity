(function () {
  const D = window.VERITY;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav + reveal */
  const nav = $("#nav");
  addEventListener("scroll", () => nav.classList.toggle("solid", scrollY > 30), { passive: true });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
  $$(".reveal").forEach(el => io.observe(el));
  setTimeout(() => $$(".reveal").forEach(el => el.classList.add("in")), 2500);

  function countUp(el) {
    const to = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    if (reduce) { el.textContent = pre + to + suf; return; }
    const t0 = performance.now(), dur = 1400;
    (function f(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + Math.round(to * e) + suf;
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }
  $$("[data-count]").forEach(countUp);

  /* batch check */
  const form = $("#batchForm"), input = $("#batchInput"), field = $("#batchField"), msg = $("#batchMsg");
  const empty = $("#reportEmpty"), scanning = $("#scanning"), nf = $("#notFound"), report = $("#report");
  let busy = false;

  function show(which) {
    empty.hidden = which !== "empty"; scanning.hidden = which !== "scan";
    nf.hidden = which !== "nf"; report.hidden = which !== "report";
  }
  function normalise(v) { return v.trim().toUpperCase().replace(/[\s_]+/g, "-"); }
  function lookup(raw) {
    const code = normalise(raw);
    if (!code) { field.classList.remove("err"); void field.offsetWidth; field.classList.add("err"); msg.textContent = "Enter the batch code printed under the lid."; input.focus(); return; }
    field.classList.remove("err"); msg.textContent = "";
    if (busy) return; busy = true;
    input.value = code;
    $("#reportShell").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    show("scan");
    const steps = ["Reaching lab records…", "Reading 20 test results…", "Running amino-acid spike check…"];
    let i = 0; $("#scanText").textContent = steps[0];
    const tick = setInterval(() => { i = Math.min(i + 1, 2); $("#scanText").textContent = steps[i]; }, 520);
    const bar = $(".scanbar i"); bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "";
    setTimeout(() => {
      clearInterval(tick); busy = false;
      const b = D.batches[code];
      if (!b) { show("nf"); return; }
      render(code, b); show("report");
      requestAnimationFrame(() => requestAnimationFrame(animateReport));
    }, reduce ? 50 : 1600);
  }
  form.addEventListener("submit", e => { e.preventDefault(); lookup(input.value); });
  input.addEventListener("input", () => { field.classList.remove("err"); msg.textContent = ""; });
  document.addEventListener("click", e => {
    const c = e.target.closest("[data-code]");
    if (c) { input.value = c.dataset.code; lookup(c.dataset.code); }
  });

  function rnd(seed, n) { return Math.abs(Math.sin(seed * 9301 + n * 49297) * 233280) % 1; }

  function render(code, b) {
    const total = D.groups.reduce((a, g) => a + g.tests.length, 0);
    const sc = (b.protein * 0.01);
    const groups = D.groups.map(g => {
      const rows = g.tests.map((t, idx) => {
        let res = t[1];
        if (g.id === "PR") {
          if (idx === 0) res = b.protein.toFixed(1) + " g";
          if (idx === 1) res = (b.protein - 0.4).toFixed(1) + " g";
          if (idx === 2) res = (b.protein - 1.1).toFixed(1) + " g";
          if (idx === 3) res = b.spike.toFixed(1) + " %";
        }
        if (g.id === "CP" && idx === 1 && b.type === "isolate") res = "0.3 g";
        if (g.id === "CP" && idx === 0 && b.type === "isolate") res = "0.4 g";
        return `<li><span>${t[0]}</span><span class="t-res">${res}</span><span class="t-lim">${t[2]}</span></li>`;
      }).join("");
      return `<details class="grp" ${g.id === "PR" ? "open" : ""}><summary><span class="g-ic">${g.id}</span>${g.name}<span class="g-ok">${g.tests.length}/${g.tests.length}</span><span class="chev"></span></summary><ul class="tests">${rows}</ul></details>`;
    }).join("");

    const mult = b.type === "isolate" ? 1 : 0.98;
    const aa = D.amino.map(([n, v, lo, hi], i) => {
      const val = +(v * (0.97 + rnd(b.seed, i) * 0.06) * mult).toFixed(1);
      const max = 14;
      return `<div class="aa-row"><span>${n}</span><div class="tr"><i class="band" style="left:${lo / max * 100}%;width:${(hi - lo) / max * 100}%"></i><i class="fill" data-w="${val / max * 100}"></i></div><b>${val}</b></div>`;
    }).join("");

    const perScoop = (30 * b.protein / 100).toFixed(1);
    report.innerHTML = `
      <div class="r-top">
        <div>
          <p class="r-code">BATCH ${code}</p>
          <h3 class="r-title">Whey ${b.type}<em>${b.flavour}</em></h3>
          <div class="r-meta"><span>Made ${b.made}</span><span>Best before ${b.exp}</span><span>${b.tubKg} kg tub</span></div>
        </div>
        <div class="seal">
          <div class="ring"><svg viewBox="0 0 128 128" width="128" height="128"><circle class="bg" cx="64" cy="64" r="56"/><circle class="fg" cx="64" cy="64" r="56"/></svg><b>${total}/${total}</b></div>
          <p><strong>All tests passed</strong><br>Spike check clear</p>
        </div>
      </div>
      <div class="r-kpis">
        <div class="kpi"><small>Protein / 100 g</small><b data-n="${b.protein}" data-d="1">0<i>g</i></b></div>
        <div class="kpi"><small>Protein / 30 g scoop</small><b data-n="${perScoop}" data-d="1">0<i>g</i></b></div>
        <div class="kpi"><small>Sweetener</small><b data-n="${b.sweet}" data-d="1">0<i>%</i></b></div>
        <div class="kpi"><small>Energy / scoop</small><b data-n="${b.kcal}" data-d="0">0<i>kcal</i></b></div>
      </div>
      <div class="r-body">
        <div class="r-col"><h4>20 lab tests</h4><p>Six groups, each checked against a published limit. Open any group to read the numbers.</p>${groups}</div>
        <div class="r-col">
          <h4>Amino-acid profile</h4><p>Grams per 100 g of protein. Shaded band is the natural range for whey.</p>
          <div class="aa">${aa}</div>
          <div class="legend"><span><i style="background:rgba(31,156,116,.25);border:1px dashed rgba(31,156,116,.6)"></i>Natural range</span><span><i style="background:#1f9c74"></i>This batch</span></div>
          <div class="spike">
            <div class="spike-h"><span>Amino spike check</span><span class="badge">CLEAR</span></div>
            <div class="gauge"><i data-left="${Math.max(2, b.spike / 10 * 100)}"></i></div>
            <div class="scale"><span>0%</span><span>limit 5%</span><span>10%</span></div>
            <p>Spiking adds cheap amino acids like glycine so protein tests read higher than the real whey. This batch carries ${b.spike.toFixed(1)}% non-protein nitrogen, far under the 5% limit.</p>
          </div>
        </div>
      </div>
      <div class="r-foot"><span class="sample">Sample data</span><span>Third-party certification: concept, not yet issued.</span></div>`;
  }

  function animateReport() {
    const ring = $(".seal .fg", report); if (ring) ring.style.strokeDashoffset = 0;
    $$(".fill", report).forEach(f => f.style.width = f.dataset.w + "%");
    $$(".gauge i", report).forEach(g => g.style.left = `calc(${g.dataset.left}% - 2px)`);
    $$(".kpi b", report).forEach(el => {
      const n = +el.dataset.n, d = +el.dataset.d, unit = el.querySelector("i").outerHTML;
      const t0 = performance.now();
      (function f(t) {
        const k = reduce ? 1 : Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - k, 3);
        el.innerHTML = (n * e).toFixed(d) + unit;
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    });
  }

  /* price calculator */
  let type = "isolate", serv = 25;
  const bars = $("#bars"), servEl = $("#serv");
  const costPer = (kg, p, s) => kg * s / (1000 * p / 100);
  function calc() {
    const m = D.mine[type], mine = costPer(m.kg, m.p, serv);
    $("#vType").textContent = type;
    $("#vPrice").textContent = inr(mine);
    $("#vServ").textContent = serv;
    $("#vKg").textContent = inr(m.kg) + " / kg";
    $("#vPct").textContent = m.p + "% protein";
    $("#vSave").textContent = Math.round((1 - m.kg / m.mkt) * 100) + "% under market";
    $("#servOut").textContent = serv + " g";
    servEl.style.setProperty("--p", (serv - 10) / 50 * 100 + "%");
    const rows = D.brands.map(b => b.me ? { n: "Man Matters", t: type === "isolate" ? "Isolate" : "Concentrate", kg: m.kg, p: m.p, me: true } : b)
      .map(b => ({ ...b, c: costPer(b.kg, b.p, serv) })).sort((a, b) => a.c - b.c);
    const max = Math.max(...rows.map(r => r.c));
    bars.innerHTML = rows.map(r => `<div class="brow ${r.me ? "me" : ""}"><div class="nm">${r.n}<small>${r.t} · ${inr(r.kg)}/kg · ${r.p}%</small></div><div class="tr"><div class="fill" data-w="${r.c / max * 100}"></div></div><div class="pr">${inr(r.c)}</div></div>`).join("");
    requestAnimationFrame(() => requestAnimationFrame(() => $$(".fill", bars).forEach(f => f.style.width = f.dataset.w + "%")));
  }
  $$(".seg-btn[data-type]").forEach(b => b.addEventListener("click", () => {
    type = b.dataset.type;
    $$(".seg-btn[data-type]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    calc();
  }));
  servEl.addEventListener("input", () => { serv = +servEl.value; calc(); });
  calc();

  /* flavour range */
  let rtype = "concentrate", chosen = null;
  const grid = $("#flavours"), low = $("#lowSweet");
  function renderRange() {
    let list = D.flavours[rtype].slice();
    if (low.checked) list.sort((a, b) => a[4] - b[4]);
    const price = D.mine[rtype].kg;
    grid.innerHTML = list.map((f, i) => `
      <article class="fcard" style="animation-delay:${i * 50}ms">
        <div class="fswatch" style="background:linear-gradient(135deg,${f[2]},${f[3]})"><span class="ftag">${rtype}</span></div>
        <div class="fbody"><h4>${f[0]}</h4><p>${f[1]}</p>
          <div class="fstats"><div class="sw"><small>Sweetener</small><b>${f[4] === 0 ? "0%" : f[4].toFixed(1) + "%"}</b></div><div><small>Per scoop</small><b>${f[5]} kcal</b></div></div>
          <button class="fbtn" data-flavour="${f[0]}" type="button">Try this as a sachet</button>
        </div></article>`).join("");
  }
  $$(".seg-btn[data-range]").forEach(b => b.addEventListener("click", () => {
    rtype = b.dataset.range;
    $$(".seg-btn[data-range]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
    renderRange();
  }));
  low.addEventListener("change", renderRange);
  renderRange();
  grid.addEventListener("click", e => {
    const b = e.target.closest("[data-flavour]"); if (!b) return;
    pick(b.dataset.flavour); $("#trial").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  });

  /* trial form */
  const all = [...D.flavours.concentrate, ...D.flavours.isolate];
  const flList = []; const seen = new Set();
  all.forEach(f => { if (!seen.has(f[0])) { seen.add(f[0]); flList.push(f); } });
  const flPick = $("#flPick");
  flPick.innerHTML = flList.map(f => `<button type="button" data-f="${f[0]}"><i style="background:linear-gradient(135deg,${f[2]},${f[3]})"></i>${f[0]}</button>`).join("");
  function pick(name) { chosen = name; $$("button", flPick).forEach(b => b.classList.toggle("on", b.dataset.f === name)); }
  flPick.addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (b) pick(b.dataset.f); });
  pick("Cold Brew Coffee");

  const tf = $("#trialForm"), ok = $("#success");
  const rules = {
    tName: v => v.trim().length >= 2 || "Enter your full name",
    tPhone: v => /^[6-9]\d{9}$/.test(v.replace(/\s/g, "")) || "Enter a 10-digit mobile number",
    tAddr: v => v.trim().length >= 10 || "Enter your full address",
    tCity: v => v.trim().length >= 2 || "Enter your city",
    tPin: v => /^[1-9]\d{5}$/.test(v) || "Enter a 6-digit pincode"
  };
  function check(id) {
    const el = document.getElementById(id), r = rules[id](el.value), w = el.closest(".field");
    w.classList.toggle("bad", r !== true); $("small", w).textContent = r === true ? "" : r; return r === true;
  }
  Object.keys(rules).forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener("blur", () => { if (el.value) check(id); });
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("bad")) check(id); });
  });
  $("#tPhone").addEventListener("input", e => { const d = e.target.value.replace(/\D/g, "").slice(0, 10); e.target.value = d.length > 5 ? d.slice(0, 5) + " " + d.slice(5) : d; });
  $("#tPin").addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6); });
  tf.addEventListener("submit", e => {
    e.preventDefault();
    const okAll = Object.keys(rules).map(check).every(Boolean);
    if (!okAll) { const bad = $(".field.bad input,.field.bad textarea", tf); if (bad) bad.focus(); return; }
    const id = "VR-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    const name = $("#tName").value.trim();
    $("#sMsg").textContent = `Thanks, ${name.split(" ")[0]}. Your sachet is packed and on its way. Expect it in 3 to 5 days.`;
    $("#sReceipt").innerHTML = [["Order", id], ["Flavour", chosen], ["Sachet", "30 g · free"], ["Ship to", $("#tCity").value.trim() + " " + $("#tPin").value], ["Phone", "+91 " + $("#tPhone").value]].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join("");
    tf.hidden = true; ok.hidden = false;
  });
  $("#sAgain").addEventListener("click", () => { tf.reset(); pick("Cold Brew Coffee"); tf.hidden = false; ok.hidden = true; });
})();
