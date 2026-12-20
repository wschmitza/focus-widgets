/* ==========================================================================
   Liquid Neumorphism – Bewegung
   Kleine Helfer ohne Abhängigkeiten. Einbinden mit <script src="kit/liquid.js">,
   danach steht window.Liquid bereit.

   Liquid.flow(el, opts)   waagerechter Balken mit welliger Kante
   Liquid.tube(el, opts)   senkrechtes Röhrchen mit Wellen-Oberfläche
   Liquid.blob(path, opts) weich atmende Form (SVG-Pfad in viewBox 0 0 200 200)
   Liquid.seg(el, opts)    Segmentschalter mit wandernder Pille
   Liquid.toggle(btn, cb)  Schalter mit role="switch"

   opts für flow/tube: { value: 0..1, onChange(v), active: bool, step: 0.05 }
   Jede Funktion gibt ein Objekt mit set(v) / setActive(bool) zurück.
   Bei prefers-reduced-motion stehen alle Wellen still.
   ========================================================================== */
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const items = new Set();
  let uid = 0;

  function loop(now){ items.forEach(f => f(now / 1000)); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  const clamp = v => Math.max(0, Math.min(1, v));

  function svgFill(el, vertical){
    const id = 'lnG' + (++uid);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">
      <stop offset="0" stop-color="#FF9466"/><stop offset="1" stop-color="#FF5527"/></linearGradient></defs>
      <path fill="url(#${id})"/>` + (vertical ? '<rect x="18%" width="7%" height="100%" rx="3" fill="#fff" opacity=".22"/>' : '');
    el.prepend(svg);
    return svg.querySelector('path');
  }

  function slider(el, vertical, opts = {}){
    let v = clamp(opts.value ?? 0), active = !!opts.active;
    const path = svgFill(el, vertical), step = opts.step ?? .05;
    el.setAttribute('role', 'slider'); el.tabIndex = 0;
    el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 100);
    const set = (nv, user) => { v = clamp(nv); el.setAttribute('aria-valuenow', Math.round(v * 100)); if (user) opts.onChange?.(v); };
    const at = e => { const r = el.getBoundingClientRect();
      set(vertical ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width, true); };
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); at(e); });
    el.addEventListener('pointermove', e => { if (el.hasPointerCapture(e.pointerId)) at(e); });
    el.addEventListener('keydown', e => {
      const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step }[e.key];
      if (d) { set(v + d, true); e.preventDefault(); }
    });
    items.add(t => {
      const w = el.clientWidth, h = el.clientHeight;
      if (vertical){
        const y = h * (1 - v), a = reduce ? 0 : (active ? 5 : 3);
        let d = 'M0 ' + h;
        for (let x = 0; x <= w; x += 3) d += ' L' + x + ' ' + (y + Math.sin(x / w * Math.PI * 2 + t * 2.2) * a).toFixed(1);
        path.setAttribute('d', d + ' L' + w + ' ' + h + 'Z');
      } else {
        const x = v * w;
        if (x < 1) { path.setAttribute('d', ''); return; }
        const a = reduce ? 0 : (active ? 10 : 4), ph = t * (active ? 3 : 1);
        let d = 'M0 0 L' + x.toFixed(1) + ' 0';
        for (let y = 0; y <= h; y += 4){ const k = Math.sin(Math.PI * y / h);
          d += ' L' + (x + Math.sin(y / h * Math.PI * 2.4 + ph) * a * k).toFixed(1) + ' ' + y; }
        path.setAttribute('d', d + ' L0 ' + h + 'Z');
      }
    });
    set(v);
    return { set: nv => set(nv), get: () => v, setActive: b => { active = !!b; } };
  }

  function blobPath(t, cx, cy, r, amp){
    const N = 7, p = [];
    for (let i = 0; i < N; i++){
      const a = i / N * Math.PI * 2, rr = r * (1 + amp * (Math.sin(t * .9 + i * 1.7) * .6 + Math.sin(t * .53 + i * 2.9) * .4));
      p.push([cx + Math.cos(a) * rr * 1.05, cy + Math.sin(a) * rr * .92]);
    }
    const f = n => n.toFixed(1);
    let d = 'M' + p[0].join(' ');
    for (let i = 0; i < N; i++){
      const a = p[(i - 1 + N) % N], b = p[i], c = p[(i + 1) % N], e = p[(i + 2) % N];
      d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
    }
    return d + 'Z';
  }

  function blob(path, opts = {}){
    let active = opts.active ?? true, t = 0;
    const { cx = 104, cy = 96, r = 50, amp = .3 } = opts;
    items.add(() => { if (active && !reduce) t += 1 / 60; path.setAttribute('d', blobPath(t, cx, cy, r, amp)); });
    return { setActive: b => { active = !!b; } };
  }

  function seg(el, opts = {}){
    const pill = el.querySelector('.pill'), btns = [...el.querySelectorAll('button')];
    el.setAttribute('role', 'tablist');
    const pick = b => {
      btns.forEach(x => { x.setAttribute('role', 'tab'); x.setAttribute('aria-selected', x === b); });
      pill.style.width = b.offsetWidth + 'px';
      pill.style.transform = `translateX(${b.offsetLeft - 6}px)`;
    };
    btns.forEach(b => b.addEventListener('click', () => { pick(b); opts.onChange?.(b.dataset.v ?? b.textContent.trim()); }));
    const first = btns.find(b => b.dataset.v === opts.value) || btns[0];
    requestAnimationFrame(() => pick(first));
    addEventListener('resize', () => pick(btns.find(b => b.getAttribute('aria-selected') === 'true') || first));
    return { pick: v => pick(btns.find(b => b.dataset.v === v) || first) };
  }

  function toggle(btn, cb){
    btn.setAttribute('role', 'switch');
    if (!btn.hasAttribute('aria-checked')) btn.setAttribute('aria-checked', 'false');
    if (!btn.querySelector('u')) btn.innerHTML = '<i></i><u></u>';
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-checked') !== 'true';
      btn.setAttribute('aria-checked', on); cb?.(on);
    });
  }

  window.Liquid = {
    flow: (el, o) => slider(el, false, o),
    tube: (el, o) => slider(el, true, o),
    blob, blobPath, seg, toggle
  };
})();
