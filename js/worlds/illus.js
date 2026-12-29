/* ==========================================================================
   ILLUSTRATIVE — "Think it. Sketch it. Build it."
   Section map (one signature per section, so effects never overlap):
     Entry ....... PAINT SPLASH (W4, Illustrative version): yellow, coral and
                   teal paint splat over the universe, then the paper shows
     Hero ........ SKETCH TO COLOUR (S20): the drawing pencils itself in, then
                   fills with colour as you scroll
     Headings .... TYPEWRITER (T3): every section title types itself with a
                   caret and un-types when you scroll back past it
     Services .... sticky notes slap onto the page
     Offers ...... DRAW ON THE PAGE (E6): a doodle pad, just for fun
     About ....... SKETCHBOOK PAGES (L9): a spiral sketchbook that opens, with
                   tape, doodles and margin notes
     Pointer ..... PAINT TRAIL (C7): a fading brush stroke follows the mouse
     Sound ....... CLICK AND HOVER SOUNDS (N2): pencil scratch, pen click and a
                   camera shutter (on/off switch bottom-left)
   ========================================================================== */
DevoMotion.world('illus', api => {
  const { view, gsap, q, inOut, tl, afterDialog, finePointer, reduce, loop, own } = api;
  const offs = [];
  const INK = '#243b4a', CORAL = '#e76f51', TEAL = '#2a9d8f', SUN = '#ffd166', PAPER = '#fdf6e3';
  const CLICKABLE = 'a,button,select,summary,[role=button],[onclick],.project,label';

  /* ---------- SOUND (N2): made in the browser, no audio files ---------- */
  const sound = (() => {
    let ac = null, on = true, unlocked = false, noiseBuf = null;
    try { on = localStorage.getItem('devo-illus-sound') !== 'off'; } catch (_) {}
    const ctx = () => {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    };
    const noise = a => {
      if (noiseBuf) return noiseBuf;
      noiseBuf = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return noiseBuf;
    };
    const burst = (a, t, dur, type, freq, q, vol, sweepTo) => {
      const src = a.createBufferSource(); src.buffer = noise(a); src.playbackRate.value = 0.8 + Math.random() * 0.4;
      const f = a.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
      if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
      const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(a.destination); src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.02);
    };
    const ok = () => on && unlocked && !reduce && ctx();
    return {
      get on() { return on; },
      set(v) { on = v; try { localStorage.setItem('devo-illus-sound', v ? 'on' : 'off'); } catch (_) {} },
      unlock() { if (!unlocked) { unlocked = true; ctx(); } },
      scratch(vol = 0.05) { const a = ok(); if (a) burst(a, a.currentTime, 0.12, 'bandpass', 2600 + Math.random() * 1600, 1.1, vol); },
      click() {
        const a = ok(); if (!a) return; const t = a.currentTime;
        const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle';
        o.frequency.setValueAtTime(1300, t); o.frequency.exponentialRampToValueAtTime(420, t + 0.05);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.1);
      },
      shutter() { const a = ok(); if (!a) return; const t = a.currentTime; burst(a, t, 0.05, 'highpass', 1800, 0.7, 0.14); burst(a, t + 0.09, 0.07, 'highpass', 1400, 0.7, 0.12); },
      swoosh() { const a = ok(); if (a) burst(a, a.currentTime, 0.45, 'lowpass', 500, 0.9, 0.06, 2600); },
    };
  })();
  const btn = own(document.createElement('button'), view);
  btn.className = 'm-sound'; btn.type = 'button'; btn.dataset.v3decorated = '1';
  const paintBtn = () => { btn.textContent = sound.on ? '♪ Sound on' : '♪ Sound off'; btn.setAttribute('aria-pressed', String(sound.on)); btn.classList.toggle('m-off', !sound.on); };
  paintBtn();
  btn.addEventListener('click', () => { sound.unlock(); sound.set(!sound.on); paintBtn(); sound.click(); });
  let lastHover = null, lastHoverT = 0;
  const onOver = e => {
    const el = e.target.closest && e.target.closest(CLICKABLE);
    if (!el || el === lastHover || el === btn) { if (!el) lastHover = null; return; }
    lastHover = el; const now = performance.now(); if (now - lastHoverT < 90) return; lastHoverT = now;
    sound.scratch(0.035);
  };
  const onDownSnd = () => sound.unlock();
  const onClickSnd = e => {
    if (e.target.closest('.m-sound')) return;
    if (e.target.closest('.picker .project')) sound.shutter();
    else if (e.target.closest(CLICKABLE)) sound.click();
  };
  view.addEventListener('pointerover', onOver); view.addEventListener('pointerdown', onDownSnd, true); view.addEventListener('keydown', onDownSnd, true); view.addEventListener('click', onClickSnd);
  offs.push(() => { view.removeEventListener('pointerover', onOver); view.removeEventListener('pointerdown', onDownSnd, true); view.removeEventListener('keydown', onDownSnd, true); view.removeEventListener('click', onClickSnd); });

  /* ---------- ENTRY: paint splash (W4, Illustrative version) ---------- */
  // Three splats of paint land on top of each other; the last one is paper colour,
  // so when the world appears underneath, the change is seamless.
  const splat = seed => {
    let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const n = 28, pts = [];
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 82 + rnd() * 18 + (i % 3 === 0 ? rnd() * 34 : 0); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = `M${mid(pts[n - 1], pts[0]).map(v => v.toFixed(1)).join(' ')}`;
    pts.forEach((p, i) => { const m = mid(p, pts[(i + 1) % n]); d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; });
    let drops = '';
    for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2, r = 128 + rnd() * 40; drops += `<circle cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="${(4 + rnd() * 9).toFixed(1)}"/>`; }
    return `<path d="${d}Z"/>${drops}`;
  };
  (() => {
    const cx = parseFloat(view.style.getPropertyValue('--cx')) || innerWidth / 2;
    const cy = parseFloat(view.style.getPropertyValue('--cy')) || innerHeight / 2;
    const cover = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
    const ov = own(document.createElement('div')); ov.className = 'm-splash'; ov.setAttribute('aria-hidden', 'true');
    const cols = [SUN, CORAL, TEAL, PAPER];
    ov.innerHTML = `<svg width="100%" height="100%"><g transform="translate(${cx} ${cy})">${cols.map((c, i) => `<g class="m-splat" fill="${c}">${splat(17 + i * 31)}</g>`).join('')}</g></svg>`;
    const splats = ov.querySelectorAll('.m-splat');
    view.style.visibility = 'hidden';
    const t = gsap.timeline({ onComplete: () => ov.remove() });
    splats.forEach((g, i) => t.fromTo(g, { scale: 0.02, rotation: gsap.utils.random(-40, 40), svgOrigin: '0 0' }, { scale: (cover / 78) * (i === 3 ? 1.1 : 1), rotation: '+=' + gsap.utils.random(-20, 20), duration: 0.62, ease: 'power3.in' }, i * 0.16));
    t.add(() => { view.style.visibility = ''; }).to(ov, { opacity: 0, duration: 0.5, ease: 'power1.out' }, '+=0.05');
    offs.push(() => { view.style.visibility = ''; });
  })();

  /* ---------- HERO: sketch to colour (S20) ---------- */
  const hero = view.querySelector('.whero');
  if (hero) {
    const k = hero.querySelector('.kicker'), h = hero.querySelector('h1'), lead = hero.querySelector('.lead');
    const obj = hero.querySelector('.hero-object'), art = obj && obj.querySelector('svg'), root = art && art.querySelector(':scope > g');
    const intro = afterDialog(gsap.timeline({ delay: 0.9 }));
    if (k) intro.from(k, { opacity: 0, y: 10, duration: 0.6, ease: 'power2.out' }, 0);
    // the h1 is an inline highlight, so reveal it word by word, like it's being written
    if (h) intro.from(api.splitWords(h, 'light'), { opacity: 0, y: 12, rotation: -4, duration: 0.5, stagger: 0.12, ease: 'back.out(2)' }, 0.1);
    if (lead) intro.from(lead, { opacity: 0, y: 14, duration: 0.8, ease: 'power2.out' }, 0.9);
    if (art && root) {
      // pencil stage: paper-coloured fills and grey pencil lines
      const filled = [...art.querySelectorAll('[fill]')].filter(el => el !== root && el.getAttribute('fill') !== 'none');
      filled.forEach(el => { el.dataset.mFill = el.getAttribute('fill'); });
      gsap.set(filled, { fill: PAPER });
      gsap.set(root, { stroke: '#a3abb4' });
      const lines = [...art.querySelectorAll('path')].filter(p => !p.closest('.draw') && !p.classList.contains('draw'));
      lines.forEach(p => { const L = p.getTotalLength ? p.getTotalLength() : 0; p.dataset.mLen = L; gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
      intro.to(lines, { strokeDashoffset: 0, duration: 0.7, stagger: 0.035, ease: 'power1.inOut', onComplete() { gsap.set(lines, { clearProps: 'strokeDasharray,strokeDashoffset' }); } }, 0.2);
      const hint = document.createElement('span'); hint.className = 'm-colour-hint'; hint.textContent = 'scroll to colour me in ↓'; obj.appendChild(hint);
      intro.from(hint, { opacity: 0, y: 8, duration: 0.6 }, 1.8);
      // colour stage: scrubbed by scroll, each piece washes in one after another
      const wash = gsap.timeline({ scrollTrigger: { trigger: hero, scroller: view, start: 'top top', end: '+=35%', scrub: 0.6 } });
      wash.to(root, { stroke: INK, duration: 1, ease: 'none' }, 0).to(hint, { opacity: 0, duration: 0.3 }, 0);
      filled.forEach((el, i) => wash.to(el, { fill: el.dataset.mFill, duration: 0.8, ease: 'none' }, 0.1 + i * 0.12));
    }
  }

  /* ---------- HEADINGS: typewriter (T3) ---------- */
  q('.wsection h2').forEach(h2 => {
    const label = h2.textContent.trim(); h2.setAttribute('aria-label', label);
    const chars = [];
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...c.textContent].forEach(ch => { const s = document.createElement('span'); s.className = 'm-ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = ch; frag.appendChild(s); chars.push(s); });
        c.replaceWith(frag);
      } else walk(c);
    });
    walk(h2);
    if (!chars.length) return;
    const caret = document.createElement('span'); caret.className = 'm-caret'; caret.setAttribute('aria-hidden', 'true');
    let shown = -1;
    const render = n => {
      if (n === shown) return; shown = n;
      chars.forEach((c, i) => { c.style.visibility = i < n ? '' : 'hidden'; });
      (n ? chars[n - 1] : chars[0]).after(caret);
      if (!n) chars[0].before(caret);
      h2.classList.toggle('m-typed', n === chars.length);
    };
    render(0);
    const st = { n: 0 };
    const t = tl().to(st, { n: chars.length, duration: Math.min(1.8, chars.length * 0.055), ease: 'none', onUpdate: () => render(Math.round(st.n)) });
    inOut(h2, t, 'top 88%', 'bottom 6%');
  });
  q('.wsection > .kicker, .wsection .labhead .kicker, .contactgrid .kicker').forEach(el => inOut(el, tl().from(el, { opacity: 0, rotation: -3, duration: 0.5, ease: 'back.out(2)' })));
  q('.wsection .wsub, .labnote, .formnote').forEach(p => inOut(p, tl().from(p, { opacity: 0, y: 12, duration: 0.7, ease: 'power2.out' })));

  /* ---------- cards: sticky notes slap on ---------- */
  // These cards keep their own hand-drawn tilt and hover, so the animation uses
  // separate scale/translate properties (CSS variables) and leaves "transform" alone.
  const slap = (sel, start = 'top 84%') => {
    const els = gsap.utils.toArray(q(sel)); if (!els.length) return;
    els.forEach(el => { el.classList.add('m-pop'); el.dataset.mTamed = '1'; });
    inOut(els[0].parentElement, tl().fromTo(els, { opacity: 0, '--pop-s': 1.35, '--pop-y': '-40px' }, { opacity: 1, '--pop-s': 1, '--pop-y': '0px', duration: 0.5, stagger: 0.09, ease: 'back.out(1.8)' }), start);
  };
  slap('.servicegrid .service'); slap('.picker .project'); slap('.team .tm');
  q('.devices, .contact-card.enquiry, .offer-soon').forEach(el => inOut(el, tl().from(el, { opacity: 0, y: 30, duration: 0.8, ease: 'power2.out' })));

  /* ---------- OFFERS: doodle pad (E6) ---------- */
  const offers = view.querySelector('#offers');
  if (offers) {
    const pad = document.createElement('div'); pad.className = 'm-pad'; pad.setAttribute('data-lenis-prevent', '');
    const COLS = [[INK, 'Ink'], [CORAL, 'Coral'], [TEAL, 'Teal'], [SUN, 'Highlighter']];
    pad.innerHTML = `<div class="m-pad-top"><span class="m-pad-title">While you wait, doodle something</span>
      <div class="m-pad-tools">${COLS.map(([c, n], i) => `<button type="button" data-c="${c}" aria-label="${n} pen" aria-pressed="${i === 0}" style="--c:${c}" data-v3decorated="1"></button>`).join('')}<button type="button" class="m-pad-save" aria-label="Download doodle as PNG" data-v3decorated="1">Save PNG</button><button type="button" class="m-pad-clear" aria-label="Clear doodle pad" data-v3decorated="1">Clear</button></div></div>
      <div class="m-pad-sheet"><canvas aria-label="Doodle pad" role="img"></canvas><span class="m-pad-empty" aria-hidden="true">draw here</span></div>`;
    offers.appendChild(pad);
    const cv = pad.querySelector('canvas'), c2 = cv.getContext('2d'), empty = pad.querySelector('.m-pad-empty');
    const dpr = Math.min(2, devicePixelRatio || 1);
    let col = INK, drawing = false, last = null, lastSnd = 0;
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
      const keep = cv.width ? c2.getImageData(0, 0, cv.width, cv.height) : null;
      cv.width = w * dpr; cv.height = h * dpr; c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (keep) c2.putImageData(keep, 0, 0);
    };
    size(); addEventListener('resize', size); offs.push(() => removeEventListener('resize', size));
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => {
      drawing = true; last = at(e); cv.setPointerCapture(e.pointerId); empty.classList.add('m-gone'); sound.unlock();
      c2.fillStyle = col; c2.globalAlpha = col === SUN ? 0.55 : 1; c2.beginPath(); c2.arc(last[0], last[1], col === SUN ? 6 : 2, 0, 7); c2.fill();
    });
    cv.addEventListener('pointermove', e => {
      if (!drawing) return; const p = at(e);
      c2.strokeStyle = col; c2.globalAlpha = col === SUN ? 0.5 : 1; c2.lineWidth = col === SUN ? 14 : 3.5; c2.lineCap = c2.lineJoin = 'round';
      c2.beginPath(); c2.moveTo(last[0], last[1]); c2.lineTo(p[0], p[1]); c2.stroke(); last = p;
      const now = performance.now(); if (now - lastSnd > 110) { lastSnd = now; sound.scratch(0.03); }
    });
    const end = () => { drawing = false; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    pad.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
      col = b.dataset.c; pad.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    }));
    pad.querySelector('.m-pad-save').addEventListener('click', () => {
      const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
      const g2 = out.getContext('2d'); g2.fillStyle = '#fffdf6'; g2.fillRect(0, 0, out.width, out.height); g2.drawImage(cv, 0, 0);
      const a = document.createElement('a'); a.download = 'devocrat-doodle.png'; a.href = out.toDataURL('image/png'); a.click();
    });
    pad.querySelector('.m-pad-clear').addEventListener('click', () => {
      if (reduce) { c2.clearRect(0, 0, cv.width, cv.height); empty.classList.remove('m-gone'); return; }
      gsap.to(cv, { opacity: 0, duration: 0.25, onComplete() { c2.clearRect(0, 0, cv.width, cv.height); empty.classList.remove('m-gone'); gsap.to(cv, { opacity: 1, duration: 0.2 }); } });
    });
    inOut(pad, tl().from(pad, { opacity: 0, y: 30, rotation: -1.5, duration: 0.7, ease: 'back.out(1.6)' }), 'top 88%');
  }

  /* ---------- ABOUT: sketchbook pages (L9) ---------- */
  const book = view.querySelector('#about .aboutgrid');
  if (book && book.children.length >= 2) {
    book.classList.add('m-book');
    const [left, right] = book.children;
    left.classList.add('m-page', 'm-page-l'); right.classList.add('m-page', 'm-page-r');
    left.insertAdjacentHTML('beforeend', `<span class="m-note m-note-a" aria-hidden="true">← that's us!</span>
      <svg class="m-doodle m-doodle-star" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 6l6 16 17 1-13 11 4 17-14-9-14 9 4-17L7 23l17-1z"/></svg>`);
    right.insertAdjacentHTML('beforeend', `<span class="m-note m-note-b" aria-hidden="true">we mean it ✓</span>
      <svg class="m-doodle m-doodle-arrow" viewBox="0 0 120 70" aria-hidden="true"><path d="M8 58C30 20 70 8 104 20"/><path d="M92 10l13 10-15 8"/></svg>`);
    const cards = [...right.querySelectorAll('.service')];
    cards.forEach(el => { el.classList.add('m-pop'); el.dataset.mTamed = '1'; });
    const doodles = [...book.querySelectorAll('.m-doodle path')];
    doodles.forEach(p => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L }); p.dataset.mLen = L; });
    const t = tl()
      .add(() => sound.swoosh())
      .from(left, { opacity: 0, x: 30, duration: 0.6, ease: 'power2.out' }, 0)
      .from(right, { rotationY: -100, transformPerspective: 1800, transformOrigin: '0% 50%', opacity: 0, duration: 1.1, ease: 'power3.out' }, 0.1)
      .fromTo(cards, { opacity: 0, '--pop-s': 1.3, '--pop-y': '-30px' }, { opacity: 1, '--pop-s': 1, '--pop-y': '0px', duration: 0.45, stagger: 0.12, ease: 'back.out(1.8)' }, 0.8)
      .fromTo(book.querySelectorAll('.m-note'), { clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% -5% -20% 0)', duration: 0.7, stagger: 0.3, ease: 'power1.inOut' }, 1.0)
      .fromTo(doodles, { strokeDashoffset: (i, el) => el.dataset.mLen }, { strokeDashoffset: 0, duration: 0.6, stagger: 0.15, ease: 'power1.inOut' }, 1.2);
    inOut(book, t, 'top 78%', 'bottom 12%');
  }

  /* ---------- ICONS: hand-drawn doodles ----------
     The prototype cards and About cards use emoji and font symbols elsewhere; here each one is redrawn as a single
     loose pen line (one stroke per edge, a little uneven, never quite symmetrical), in the page's own ink colour. */
  const DOODLES = {
    guard: 'M24 6.5c5 2.6 9.8 3.4 15.2 3.1.6 11.8-3.2 22.7-15.4 30.6C12 32.6 8.4 21.9 8.9 9.8c5.4.4 10.3-.6 15.1-3.3zM17.5 24.2l4.6 4.3 8.9-10.1',
    interior: 'M8.6 23.4L24.3 9.1l15.4 13.8M12.4 20.3l.5 18.6 22.6-.4-.3-18.9M21 38.6v-9.3c2.4-.6 4.4-.3 6.1.4l.3 8.7',
    pica: 'M7.8 22.6c10.9-.8 21.8-.6 32.6.3l-.9 14.2c-10.6.7-21 .6-31.2-.2zM15.6 22.4l1-11.8c5.2.4 10.4.3 15.5-.3l.6 12M12.5 27.4h.1M17.8 27.6h.1M23.2 27.3h.1M28.7 27.7h.1M34 27.4h.1M15.4 32.6l17.5.3',
    sahakarya: 'M9.6 11.2l5.8-.3.3 5.9-6 .2zM20.8 13.6l17.4.5M10.7 22.9l2.3 2.6 4.4-5.4M21.3 24.1l14.9-.3M9.9 33.1l5.7.3-.2 5.6-5.8-.4zM20.6 35.7l12.2.2',
    apparel: 'M17.8 8.6c1.9 3.3 10.6 3.6 12.6-.2l9.3 5.3-3.4 7.4-4.6-2.1.6 20.8c-6.8 1-12.9.9-17.6-.1l.3-20.6-4.8 2.3-3.3-7.7z',
    hospital: 'M10.5 40.2l.4-26.8 26.9-.5.6 27.1M7.4 40.6l33.6-.3M24.2 17.9v9.4M19.6 22.8l9.5-.2M21.1 40.3l.2-7.1 6.3-.2.4 7.1',
    salonpro: 'M13.4 32.1c3.3-.4 5.8 1.8 5.5 4.8-.3 3-3.4 4.8-6.4 4.1-2.9-.7-4.2-3.3-3.2-5.8.8-2 2.3-2.9 4.1-3.1zM35.1 31.6c2.7.5 4.3 3.2 3.4 5.8-.9 2.5-3.9 3.6-6.3 2.6-2.5-1-3.4-3.6-2.3-5.9.9-1.9 3-2.8 5.2-2.5zM17.7 33.1L33.9 8.4M30.6 32.2L14.2 9.1',
    restaurant: 'M26.9 13.6c7.1.2 12.4 5.4 12.2 11.9-.2 6.7-5.9 11.6-12.8 11.3-6.6-.3-11.6-5.6-11.3-11.9.3-6.4 5.3-11.5 11.9-11.3zM22.8 22.1c1.6-2.3 5.1-3 7.6-1.4M8.3 9.6l.4 9.1c.2 1.8 1.1 2.7 2.6 2.8M12.9 9.4l-.2 9.3M10.9 21.4l-.4 18.1',
    crmcrat: 'M17.6 13.2c2.6-.1 4.4 2 4.2 4.6-.2 2.5-2.3 4.2-4.6 4-2.4-.2-3.9-2.4-3.6-4.7.3-2.2 1.9-3.8 4-3.9zM9.4 35.8c.4-6.8 3.8-10.2 8.6-10.1 4.6.1 7.6 3.6 7.9 10.4M31.3 15.4c2.2.1 3.7 1.9 3.5 4.1-.2 2.1-2 3.6-4 3.4-2-.2-3.3-2.1-3-4.1.3-2 1.7-3.5 3.5-3.4zM27.7 27.9c4.6-1.7 9.9.5 10.9 7.6',
    pencil: 'M12.1 36.5l2.4-7.9L32.6 10.2c1.6-1.6 4.1-1.4 5.4.1 1.4 1.5 1.3 3.6-.2 5.1L19.8 33.6zM29.5 13.6l5.3 5.1M14.4 28.9l5.1 4.9',
    book: 'M24.4 13.6c-4.8-3.1-10.3-3.9-16.1-3.2l.5 24.4c5.6-.5 10.9.4 15.6 3.4 4.7-3 10-3.8 15.7-3.5l-.6-24.1c-5.6-.5-10.8.3-15.1 3zM24.4 13.6l-.1 24.6',
    star: 'M24.6 7.8l4.9 10.6 11.4 1.2-8.7 7.4 2.8 11.4-10.1-6-9.6 6.4 2.4-11.6-8.9-7.1 11.6-1.5z',
  };
  const TILT = [-3, 2, -1, 4, -2, 1, 3, -4, 2, -2, 3, -1];   // each one sits a little differently, like stickers placed by hand
  const doodle = (k, i) => `<svg class="m-dico" viewBox="0 0 48 48" aria-hidden="true" style="rotate:${TILT[i % TILT.length]}deg"><path d="${DOODLES[k]}"/></svg>`;
  const swapped = [];
  const swap = (el, k, i) => { if (!el || !DOODLES[k]) return; swapped.push([el, el.innerHTML]); el.innerHTML = doodle(k, i); };
  q('.picker .project').forEach((p, i) => swap(p.querySelector('.pico'), p.dataset.app, i));
  q('.highlights .service > i').forEach((el, i) => swap(el, ['pencil', 'book', 'star'][i], i + 9));
  offs.push(() => swapped.forEach(([el, html]) => { el.innerHTML = html; }));

  /* ---------- POINTER: paint trail (C7) ----------
     Watercolour version: the brush lays down wet pigment that bleeds a little into the paper, pools darker at its drying edges,
     shows the paper grain, and fades away — like a wash on cold-press paper. Every frame the old paint is spread and faded on the
     graphics chip, new paint is dabbed along the pointer's path, and the result is shown with edge darkening (three.js, already
     loaded by the site). The flat canvas stroke below stays as the fallback. */
  let wAlive = true; offs.push(() => { wAlive = false; });
  const water3D = () => import('three').then(THREE => {
    if (!wAlive) return;
    const cv = own(document.createElement('canvas'), view); cv.className = 'm-trail'; cv.setAttribute('aria-hidden', 'true');
    const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(1); renderer.autoClear = false;
    const S = 0.5;   // paint is simulated at half resolution: watercolour is soft anyway
    let W = 1, H = 1;
    const rt = () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
    let A = rt(), B = rt();
    const quad = new THREE.PlaneGeometry(2, 2), ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const VQ = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const NOISE = 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
    // 1) spread + fade: each texel takes a little from its neighbours (bleed along the paper fibres) and loses some strength
    const spreadM = new THREE.ShaderMaterial({ uniforms: { tPrev: { value: null }, uPx: { value: new THREE.Vector2() }, uT: { value: 0 } }, vertexShader: VQ, depthTest: false, depthWrite: false,
      fragmentShader: `precision highp float;varying vec2 vUv;uniform sampler2D tPrev;uniform vec2 uPx;uniform float uT;${NOISE}
        void main(){vec2 fib=vec2(n(vUv*90.+uT*.2),n(vUv*90.-uT*.2+5.))-.5;            // paper fibres nudge the bleed
          vec2 o=uPx*1.2;vec4 c=texture2D(tPrev,vUv+fib*uPx*1.5)*.6;
          c+=(texture2D(tPrev,vUv+vec2(o.x,0.))+texture2D(tPrev,vUv-vec2(o.x,0.))+texture2D(tPrev,vUv+vec2(0.,o.y))+texture2D(tPrev,vUv-vec2(0.,o.y)))*.1;
          gl_FragColor=c*.962;}` });
    // 2) new paint: soft, slightly ragged dabs of pigment (premultiplied colour), laid over what is already there
    const dabM = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec3 color;attribute float size;varying vec3 vC;varying float vS;void main(){vC=color;vS=position.z;gl_PointSize=size;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp float;varying vec3 vC;varying float vS;${NOISE}
        void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;r+=(n(gl_FragCoord.xy*.06)-.5)*.5;   // ragged edge set by the paper, so neighbouring dabs agree
          float a=smoothstep(1.,.45,r)*.16;gl_FragColor=vec4(vC*a,a);}` });
    // 3) show it: colour un-mixed from its strength, darker where the wash is drying (its edge), the paper's grain showing through
    const showM = new THREE.ShaderMaterial({ uniforms: { tPaint: { value: null }, uPx: { value: new THREE.Vector2() } }, vertexShader: VQ, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
      fragmentShader: `precision highp float;varying vec2 vUv;uniform sampler2D tPaint;uniform vec2 uPx;${NOISE}
        void main(){vec4 c=texture2D(tPaint,vUv);float a=c.a;if(a<.004)discard;vec3 col=c.rgb/a;
          float blur=0.;for(int i=0;i<8;i++){float an=float(i)*.785;blur+=texture2D(tPaint,vUv+vec2(cos(an),sin(an))*uPx*3.).a;}blur/=8.;
          float rim=clamp((a-blur)*6.,0.,1.)+clamp((blur-a)*2.,0.,.4);                      // pigment gathers at the drying edge
          float grain=.9+.1*n(gl_FragCoord.xy*.35);
          float aa=clamp(a*2.2,0.,.75)*grain;col*=1.-rim*.35;
          gl_FragColor=vec4(col*aa,aa);}` });
    const qScene = new THREE.Scene(), qMesh = new THREE.Mesh(quad, spreadM); qScene.add(qMesh);
    const MAXD = 600, dPos = new Float32Array(MAXD * 3), dCol = new Float32Array(MAXD * 3), dSize = new Float32Array(MAXD);
    const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3)); dGeo.setAttribute('size', new THREE.BufferAttribute(dSize, 1));
    const dScene = new THREE.Scene(), dots = new THREE.Points(dGeo, dabM); dots.frustumCulled = false; dScene.add(dots);
    const dCam = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1);
    const size = () => { W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; renderer.setSize(W, H, false);
      const w = Math.max(1, Math.round(W * S)), h = Math.max(1, Math.round(H * S)); A.setSize(w, h); B.setSize(w, h);
      spreadM.uniforms.uPx.value.set(1 / w, 1 / h); showM.uniforms.uPx.value.set(1 / w, 1 / h);
      dCam.right = W; dCam.bottom = H; dCam.top = 0; dCam.left = 0; dCam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    const PALW = [CORAL, SUN, TEAL], tmpC = new THREE.Color();
    let travelled = 0, lp = null, nd = 0, idleAt = 0;
    const colourAt = d => { const f = (d / 420) % PALW.length, i = Math.floor(f); return gsap.utils.interpolate(PALW[i], PALW[(i + 1) % PALW.length], f - i); };
    const dab = (x, y, w, col) => { if (nd >= MAXD) return; tmpC.set(col); dPos.set([x, y, Math.random() * 50], nd * 3); dCol.set([tmpC.r, tmpC.g, tmpC.b], nd * 3); dSize[nd] = w * 2.2 * S; nd++; };   // size in paint pixels (half the screen's)
    const onMove = e => {
      if (e.pointerType !== 'mouse') return;
      if (e.target.closest && e.target.closest('.m-pad, input, textarea, select')) { lp = null; return; }
      const p = { x: e.clientX, y: e.clientY, t: performance.now() };
      if (lp) {
        const d = Math.hypot(p.x - lp.x, p.y - lp.y); if (d < 2) return;
        const speed = d / Math.max(8, p.t - lp.t) * 16, w = Math.max(4, Math.min(18, 19 - speed * 0.35));   // slow strokes are fuller, quick ones thinner
        for (let s = 3; s <= d; s += 3) { const k = s / d; dab(lp.x + (p.x - lp.x) * k, lp.y + (p.y - lp.y) * k, w, colourAt(travelled + s)); }
        travelled += d;
      }
      lp = p; idleAt = performance.now() + 2200;
    };
    view.addEventListener('pointermove', onMove, { passive: true });
    let t0 = performance.now();
    const stop = loop(() => {
      if (performance.now() > idleAt && !nd) return;   // dry paper: nothing to do
      spreadM.uniforms.tPrev.value = A.texture; spreadM.uniforms.uT.value = (performance.now() - t0) / 1000; qMesh.material = spreadM;
      renderer.setRenderTarget(B); renderer.render(qScene, ortho);
      if (nd) { dGeo.setDrawRange(0, nd); ['position', 'color', 'size'].forEach(k => { dGeo.attributes[k].needsUpdate = true; }); renderer.render(dScene, dCam); nd = 0; }
      [A, B] = [B, A];
      renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 0); renderer.clear();
      showM.uniforms.tPaint.value = A.texture; qMesh.material = showM; renderer.render(qScene, ortho);
    });
    offs.push(() => { stop(); removeEventListener('resize', size); view.removeEventListener('pointermove', onMove); [A, B].forEach(r => r.dispose()); [spreadM, dabM, showM].forEach(m => m.dispose()); quad.dispose(); dGeo.dispose(); renderer.dispose(); });
  });
  if (finePointer && !reduce) water3D().catch(() => { view.querySelector('canvas.m-trail')?.remove(); if (wAlive) trail2D(); });
  function trail2D() {
    const cv = own(document.createElement('canvas'), view); cv.className = 'm-trail'; cv.setAttribute('aria-hidden', 'true');
    const c2 = cv.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1);
    let W = 0, H = 0;
    const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; c2.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size); offs.push(() => removeEventListener('resize', size));
    const LIFE = 700, PAL = [CORAL, SUN, TEAL];
    const pts = []; let travelled = 0, lp = null;
    const colourAt = d => { const f = (d / 420) % PAL.length, i = Math.floor(f); return gsap.utils.interpolate(PAL[i], PAL[(i + 1) % PAL.length], f - i); };
    const onMove = e => {
      if (e.pointerType !== 'mouse') return;
      if (e.target.closest && e.target.closest('.m-pad, input, textarea, select')) { lp = null; return; }
      const p = { x: e.clientX, y: e.clientY, t: performance.now() };
      if (lp) {
        const d = Math.hypot(p.x - lp.x, p.y - lp.y); if (d < 3) return;
        travelled += d; const speed = d / Math.max(8, p.t - lp.t) * 16;
        p.w = Math.max(3, Math.min(16, 17 - speed * 0.35));
      } else p.w = 8;
      p.c = colourAt(travelled); pts.push(p); lp = p; if (pts.length > 90) pts.shift();
    };
    view.addEventListener('pointermove', onMove, { passive: true });
    offs.push(() => view.removeEventListener('pointermove', onMove));
    offs.push(loop(() => {
      const now = performance.now();
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      c2.clearRect(0, 0, W, H);
      if (pts.length < 3) return;
      c2.lineCap = c2.lineJoin = 'round';
      for (let i = 1; i < pts.length - 1; i++) {
        const a = pts[i - 1], b = pts[i], c = pts[i + 1], life = 1 - (now - b.t) / LIFE;
        c2.globalAlpha = Math.max(0, life) * 0.55; c2.strokeStyle = b.c; c2.lineWidth = b.w * (0.35 + 0.65 * life);
        c2.beginPath(); c2.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); c2.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2); c2.stroke();
      }
      c2.globalAlpha = 1;
    }));
  }

  /* ---------- ICONS: the service and Offers icons as wobbly pen doodles (one line per edge); they draw themselves like a pen, and wiggle on hover ---------- */
  offs.push(api.icons({
    web: '<path d="M7.6 10.8c11-.9 22.4-.7 33.6.3l-.7 26.9c-11.2.8-22.3.7-33.3-.3zM7.9 17.2c11.1.4 22.2.3 33.2-.2M12.4 24.4l13.8-.4M12.8 30.6l19.6.3M11.3 13.9h.1M14.8 14.1h.1"/>',
    app: '<path d="M7.2 9.6c11.4-.6 22.8-.4 34.1.4l-.6 29.2c-11.3.5-22.5.4-33.6-.3zM7.5 15.6c11.2.3 22.3.2 33.4-.3M14.3 33.1l-.2-6.2M21.1 33.4l.3-11.6M28.2 33l-.1-8.3M35 33.3l-.4-14.1"/>',
    mobile: '<path d="M16.4 5.6c5.3-.6 10.4-.5 15.4.2 1.2 10.6 1.1 21.4-.2 32.1-.2 2.4-1.4 4.3-4.2 4.6-3.6.4-6.9.3-10-.2-1.9-.3-2.8-1.6-3-4.1-.6-10.9-.4-21.7 2-32.6zM21.2 9.9l5.8-.3M23.9 36.9h.2"/>',
    custom: '<path d="M17.4 14.6l-9.1 9.8 9.6 8.5M30.9 15.3l9.3 8.7-9.8 9.4M27.4 10.6l-6.6 26.9"/>',
    offer: '<path d="M8.6 22.1l-.4-12.6 13.6-.9 18 17.2-15 14.6zM15.9 15.4c1.6-.2 2.7.9 2.6 2.4-.2 1.4-1.4 2.3-2.8 2.1-1.4-.2-2.2-1.4-1.9-2.6.2-1.1 1.1-1.8 2.1-1.9z"/>',
  }, { width: 2.3,
    hover: s => gsap.fromTo(s, { rotation: -7 }, { rotation: 0, duration: 0.7, ease: 'elastic.out(1,0.3)', transformOrigin: '50% 60%' }) }));

  return () => offs.forEach(f => f());
}, { customEnter: true });
