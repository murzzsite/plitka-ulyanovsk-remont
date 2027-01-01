const BOT_URL = 'https://t.me/Vadimvolodin_bot';
const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/RW3354LCDE';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · УЛЬЯНОВСК НОВОСТИ"],
    ["max_2/channel", "MAX · Ульяновск Онлайн"],
    ["max_3/channel", "MAX · РЕМОНТ · ДИЗАЙН · ДЕКОР"],
    ["max_4/channel", "MAX · Ремонт по-русски"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  // единая точка адреса бота: меняется только BOT_URL выше
  document.documentElement.dataset.botUrl = BOT_URL;
  $$('[data-bot]').forEach(a => { a.href = document.documentElement.dataset.botUrl; });

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // header + burger
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const o = burger.classList.toggle('is-open'); nav.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', o);
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => { burger.classList.remove('is-open'); nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }));

  /* ---------- hero: плитка от оси, поднимается под курсором ---------- */
  (() => {
    const cv = $('#heroCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, mx = -999, my = -999, tx = -999, ty = -999, vis = true, raf = 0;
    const T = 64, G = 4;
    const size = () => {
      const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
    const draw = (t) => {
      mx += (tx - mx) * .14; my += (ty - my) * .14;
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;
      const c0 = Math.ceil((cx - T / 2) / T) + 1, r0 = Math.ceil(cy / T) + 1;
      for (let i = -c0; i <= c0; i++) for (let j = -r0; j <= r0; j++) {
        // плитка центрирована по вертикальной оси, по горизонтальной ось проходит по шву
        let x = cx - T / 2 + i * T + G / 2, yy = cy + j * T + G / 2, w = T - G, h = T - G;
        if (x + w < 0 || x > W || yy + h < 0 || yy > H) continue;
        const px = x + w / 2, py = yy + h / 2;
        const d = Math.hypot(px - mx, py - my), f = clamp(1 - d / 150);
        const wave = reduce ? 0 : (Math.sin(t / 900 + (i + j) * .7) + 1) * .5;
        const lift = f * 7 + wave * 1.5;
        const mixA = f;
        // цвет: от серо-голубой к кобальту
        const r = Math.round(207 + (36 - 207) * mixA), g = Math.round(218 + (71 - 218) * mixA), b = Math.round(226 + (201 - 226) * mixA);
        ctx.save();
        ctx.shadowColor = 'rgba(27,33,37,' + (.08 + f * .3) + ')'; ctx.shadowBlur = 4 + lift * 2; ctx.shadowOffsetY = 1 + lift;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        const s = 1 + f * .06; const ww = w * s, hh = h * s;
        rr(px - ww / 2, py - hh / 2 - lift, ww, hh, 5); ctx.fill();
        ctx.restore();
        ctx.fillStyle = `rgba(255,255,255,${.32 - f * .2})`;
        ctx.beginPath(); ctx.moveTo(px - ww / 2 + 3, py - hh / 2 - lift + 3); ctx.lineTo(px + ww / 2 - 3, py - hh / 2 - lift + 3); ctx.lineTo(px - ww / 2 + 3, py + hh / 2 - lift - 3); ctx.closePath(); ctx.fill();
      }
      // оси раскладки
      ctx.save(); ctx.strokeStyle = '#D9481F'; ctx.lineWidth = 2; ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke(); ctx.restore();
      if (!reduce && vis) raf = requestAnimationFrame(draw);
    };
    const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
    size(); mx = tx = W * .5; my = ty = H * .4;
    addEventListener('resize', () => { size(); if (reduce) draw(0); });
    const mv = e => { const r = cv.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; };
    cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', mv);
    cv.addEventListener('pointerleave', () => { tx = W * .5; ty = H * .4; });
    if (reduce) draw(0);
    else {
      new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) start(); }).observe(cv);
      start();
    }
  })();

  /* ---------- сцена: план санузла ---------- */
  (() => {
    const scene = $('#scene'); if (!scene) return;
    const lis = $$('#scList li'), N = lis.length;
    const gOut = $('#gOut'), gFill = $('#gFill');
    const tiles = [];
    // плитка 40x40, ось раскладки в центре комнаты (x=300 по середине плитки, y=220 по шву)
    const X0 = 50, X1 = 550, Y0 = 30, Y1 = 410, CX = 300, CY = 220;
    for (let i = -8; i <= 7; i++) for (let j = -6; j <= 5; j++) {
      const x0 = CX - 20 + i * 40, y0 = CY + j * 40;
      const a = Math.max(x0, X0), b = Math.min(x0 + 40, X1), c = Math.max(y0, Y0), d = Math.min(y0 + 40, Y1);
      if (b - a <= 0 || d - c <= 0) continue;
      const cut = (b - a) < 39.9 || (d - c) < 39.9;
      const rank = Math.hypot((a + b) / 2 - CX, (c + d) / 2 - CY);
      const alt = (i + j) & 1;
      const f = mk('rect', { x: a, y: c, width: b - a, height: d - c, fill: alt ? '#CFDAE2' : '#DCE5EB', stroke: '#fff', 'stroke-width': 2 });
      const o = mk('rect', { x: a + .75, y: c + .75, width: b - a - 1.5, height: d - c - 1.5, fill: cut ? 'rgba(217,72,31,.14)' : 'none', stroke: cut ? '#D9481F' : '#1B2125', 'stroke-width': cut ? 1.8 : 1 });
      f.style.opacity = 0; o.style.opacity = 0;
      gFill.appendChild(f); gOut.appendChild(o); tiles.push({ f, o, r: rank });
    }
    const maxR = Math.max(...tiles.map(t => t.r)); tiles.forEach(t => t.r /= maxR);
    // смета
    const est = $('#estRows');
    ['Основание', 'Гидроизоляция', 'Плитка и материалы', 'Раскладка и укладка', 'Электрика и вода до плитки', 'Приёмка'].forEach((t, k) => {
      const yy = 142 + k * 36;
      est.appendChild(mk('rect', { x: 190, y: yy - 14, width: 16, height: 16, rx: 3, fill: '#fff', stroke: '#1B2125', 'stroke-width': 2 }));
      const tx = mk('text', { x: 216, y: yy }); tx.textContent = t; est.appendChild(tx);
      est.appendChild(mk('line', { x1: 216, x2: 410 - (k % 3) * 24, y1: yy + 12, y2: yy + 12, stroke: '#C9C5B8', 'stroke-width': 3, 'stroke-linecap': 'round' }));
    });
    // галочки приёмки
    const chk = $('#chk');
    [[110, 90], [470, 170], [200, 250], [420, 290], [130, 360], [300, 110]].forEach(([x, y2]) => {
      const g = mk('g', { transform: `translate(${x},${y2})` });
      g.appendChild(mk('circle', { r: 14, fill: '#2447C9', stroke: '#fff', 'stroke-width': 2 }));
      g.appendChild(mk('path', { d: 'M-6 0l4 5 8-10', fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      g.style.opacity = 0; chk.appendChild(g);
    });
    const checks = $$('#chk g');
    const L = id => $('#' + id);
    const lEst = L('lEst'), lBase = L('lBase'), lWater = L('lWater'), lWaterT = L('lWaterT'), lPick = L('lPick'), lAxis = L('lAxis'), lAxisT = L('lAxisT'), lComm = L('lComm'), lAccept = L('lAccept'), lDim = L('lDim'), lvl = L('lvl');
    const bar = $('#scBar');
    const dots = $('#scDots');
    lis.forEach((li, i) => {
      const d = document.createElement('button'); d.type = 'button'; d.tabIndex = -1; dots.appendChild(d);
      $('button', li).addEventListener('click', () => go(i));
      d.addEventListener('click', () => go(i));
    });
    let manual = null, active = -1, ticking = false;
    const prog = () => {
      if (manual !== null) return manual;
      const r = scene.getBoundingClientRect(), span = r.height - innerHeight;
      return clamp(-r.top / Math.max(1, span)) * N;
    };
    const render = () => {
      ticking = false;
      const p = prog();
      const a = i => clamp(p - i);
      const idx = clamp(Math.ceil(p - .001) - 1, 0, N - 1);
      if (idx !== active) {
        active = idx;
        lis.forEach((li, i) => li.classList.toggle('is-on', i === idx));
        $$('button', dots).forEach((b, i) => b.classList.toggle('on', i <= idx));
      }
      const set = (el, v) => el.setAttribute('opacity', clamp(v).toFixed(3));
      // 0 смета: размеры + лист, лист уходит на следующем шаге
      set(lDim, a(0) * (1 - clamp(a(1) * 2) * .7));
      set(lEst, a(0) * (1 - clamp(a(1) * 3)));
      // 1 основание, затем гидроизоляция
      set(lBase, clamp(a(1) * 2) * (1 - clamp(a(2) * 2)));
      set(lWater, clamp(a(1) * 2 - 1) * (1 - .8 * clamp(a(2) * 2)) * (1 - clamp(a(5) * 2)));
      set(lWaterT, clamp(a(1) * 2 - 1) * (1 - clamp(a(2) * 3)));
      // 2 выбор плитки
      set(lPick, a(2) * (1 - clamp(a(3) * 3)));
      // 3 раскладка
      set(lAxis, a(3) * (1 - clamp(a(5) * 2)));
      set(lAxisT, a(3) * (1 - clamp(a(4) * 2)));
      const dim = 1 - .72 * a(4), fillT = a(5);
      tiles.forEach(t => {
        const o = clamp(a(3) * 1.7 - t.r * .7), f = clamp(fillT * 1.7 - t.r * .7);
        t.o.style.opacity = (o * dim * (1 - f)).toFixed(3);
        t.f.style.opacity = f.toFixed(3);
      });
      // 4 коммуникации
      set(lComm, a(4) * (1 - clamp(a(5) * 2.2)));
      // 5 приёмка
      set(lAccept, a(5));
      checks.forEach((g, k) => { const v = clamp(a(5) * 3 - 1 - k * .35); g.style.opacity = v.toFixed(3); g.setAttribute('transform', g.getAttribute('transform').replace(/ scale\(.*\)/, '') + ` scale(${(.6 + .4 * v).toFixed(2)})`); });
      lvl.setAttribute('transform', `translate(0,${(-clamp(a(5)) * 0).toFixed(1)}) rotate(${(Math.sin(p * 9) * (1 - a(5)) * 1.5).toFixed(2)} 270 347)`);
      bar.style.width = (clamp(p / N) * 100).toFixed(1) + '%';
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };
    function go(i) {
      if (reduce) { manual = i + 1; render(); return; }
      const top = scene.getBoundingClientRect().top + scrollY, span = scene.offsetHeight - innerHeight;
      scrollTo({ top: top + span * ((i + .98) / N), behavior: 'smooth' });
    }
    if (reduce) { manual = N; }
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
    render();
    window.__scene = { render, set: v => { manual = v; render(); } };
  })();

  /* ---------- ловушки: переворот плитки ---------- */
  $$('#trapGrid .tr button').forEach(b => b.addEventListener('click', () => {
    const li = b.parentElement, on = li.classList.toggle('is-flip'); b.setAttribute('aria-pressed', on);
  }));

  /* ---------- чек-лист ---------- */
  (() => {
    const boxes = $$('#chkList input'), num = $('#chkNum'), res = $('#chkRes'), bars = $$('#chkMeter i');
    const msg = ['Если ответа нет или он расплывчатый, это повод спросить ещё раз.', 'Хорошее начало. Остальные вопросы тоже стоит задать до договора.', 'Уже видно, как мастер отвечает на вопросы. Продолжайте.', 'Половина пройдена. Не пропускайте раскладку и электрику до плитки.', 'Почти все пункты закрыты. Осталось уточнить последние.', 'Один вопрос до полного списка.', 'Все шесть пунктов закрыты. С такой ясностью можно обсуждать работу дальше.'];
    const upd = () => {
      const n = boxes.filter(b => b.checked).length; num.textContent = n;
      bars.forEach((b, i) => b.classList.toggle('on', i < n)); res.textContent = msg[n];
    };
    boxes.forEach(b => b.addEventListener('change', upd));
  })();

  /* ---------- форма ---------- */
  const form = $('#leadForm'), fm = $('#formMsg');
  const say = (t, c) => { fm.textContent = t; fm.className = 'form__msg ' + (c || ''); };
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    {
      const fields = e.currentTarget.elements;
      if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
      const feedback = document.getElementById('formMsg');
      const contactField = fields.contact;
      const value = contactField.value.trim();
      const digits = value.replace(/\D/g, '');
      const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
        && (!/^\+7/.test(value) || digits.length === 11);
      const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
      if (!fields.name.value.trim()) {
        feedback.textContent = 'Укажите, как к вам обращаться.';
        fields.name.focus();
        return;
      }
      if (!phone && !handle) {
        feedback.textContent = 'Укажите ник в Telegram или полный номер телефона.';
        contactField.focus();
        return;
      }
    }
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent;
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = typeof v === 'string' ? v.trim() : v; });
    if (payload._gotcha) return;
    if (!payload.name || !payload.contact) return say('Заполните имя и Telegram для связи.', 'is-err');
    if (!payload.consent) return say('Отметьте согласие на обработку данных.', 'is-err');
    delete payload.consent;
    if (!payload.area) delete payload.area;
    btn.disabled = true; btn.textContent = 'Отправляем...'; say('');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { signal: controller.signal, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(payload)) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const receipt = await r.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
      say('Заявка отправлена. Вадим ответит вам в Telegram.', 'is-ok'); form.reset();
      try { if (window.ym && window.YM_ID) ym(window.YM_ID, 'reachGoal', 'lead'); } catch (e2) {}
    } catch {
      const feedback = document.getElementById('formMsg');
      feedback.textContent = 'Не удалось подтвердить отправку. ';
      const link = document.createElement('a');
      link.href = 'https://t.me/plitkaSEM';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Написать в Telegram';
      link.style.cssText = 'display:flex;align-items:center;width:fit-content;max-width:100%;min-height:44px;text-decoration:underline;text-underline-offset:3px';
      feedback.append(link);
      feedback.className = 'form__msg is-err';
    } finally {
      clearTimeout(timer);
      btn.disabled = false; btn.textContent = orig;
    }
  });
})();
