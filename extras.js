/* LIYbrary app extras, shared by Sound Garden and Geography Bee (keep the copies identical).
   Added after the Google Play closed-test feedback, Dec 2026:
   - First-launch walkthrough, replayable from the "For grown-ups" card, with Tips & tricks
   - Android Back on the home screen asks "Exit the app?" (Android app only; can be switched off)
   - Rate on Google Play (Android app only) and Send feedback, behind a grown-up check
   - Move progress to another device: save / load a backup file
   The page sets window.LIY_EXTRAS before loading this file:
     { pkg, feedback, prefixes:[localStorage key prefixes], steps:[{sel,title,text}], tips:[...],
       isHome(), mount(sectionEl), back() -> true if it handled Back itself (e.g. left a game) } */
(() => {
  const C = window.LIY_EXTRAS; if (!C) return;
  const STORE = 'https://play.google.com/store/apps/details?id=' + C.pkg;
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const set = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} };
  const inPlayApp = get('liy-play-app') === '1'; // remembered by support.js
  const TOURED = 'liy-toured-' + C.pkg; // one per app: the LIYbrary apps share a web origin
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const css = document.createElement('style');
  css.textContent = `
.lx-card{background:#fff;color:#26344a;border-radius:22px;padding:18px 20px;margin:18px 0;box-shadow:0 6px 16px #34415a14;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.lx-card h2{margin:0 0 8px;font-size:1.2rem}.lx-card h3{margin:14px 0 6px;font-size:1rem}
.lx-card p{margin:0 0 10px;color:#5d6475}.lx-card ul{margin:6px 0 0;padding-left:20px}.lx-card li{margin:4px 0}
.lx-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.lx-btn{border:0;border-radius:99px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;background:#eef0f6;color:#26344a;text-decoration:none;display:inline-block}
.lx-btn.go{background:#3654bd;color:#fff}
.lx-card label{display:flex;gap:8px;align-items:center;cursor:pointer}
.lx-dlg{border:0;border-radius:22px;padding:22px;max-width:360px;width:calc(100% - 32px);color:#26344a;background:#fff;box-shadow:0 18px 50px #0003;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center}
.lx-dlg::backdrop{background:#17112e80}.lx-dlg h3{margin:0 0 6px;font-size:1.25rem}.lx-dlg p{margin:0 0 14px;color:#5d6475}
.lx-dlg input{width:100%;font:inherit;font-size:1.3rem;padding:8px;border:2px solid #cad2e5;border-radius:12px;text-align:center}
.lx-dlg .lx-row{justify-content:center;margin-top:10px}
.lx-tour{position:fixed;inset:0;z-index:9998;pointer-events:none}
.lx-hole{position:fixed;border-radius:18px;box-shadow:0 0 0 9999px #0009;outline:3px solid #ffb703;transition:all .25s ease}
.lx-tip{position:fixed;left:50%;translate:-50% 0;width:min(380px,calc(100% - 24px));background:#fff;color:#26344a;border-radius:18px;padding:16px;box-shadow:0 12px 40px #0006;pointer-events:auto;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.lx-tip h3{margin:0 0 6px;font-size:1.15rem}.lx-tip p{margin:0 0 12px}.lx-tip .lx-row{justify-content:space-between}
.lx-n{color:#5d6475;font-size:.85rem}
.lx-btn[hidden]{display:none}
.lx-dlg :focus-visible,.lx-tip :focus-visible,.lx-card :focus-visible{outline:3px solid #ffb703;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.lx-hole{transition:none}}`;
  document.head.append(css);

  /* ---------- walkthrough ---------- */
  let tourEl = null;
  function tour() {
    endTour();
    tourEl = document.createElement('div');
    tourEl.className = 'lx-tour';
    tourEl.innerHTML = '<div class="lx-hole"></div><div class="lx-tip" role="dialog" aria-modal="true" aria-labelledby="lx-tt"><h3 id="lx-tt"></h3><p></p><div class="lx-row"><button type="button" class="lx-btn" data-skip>Skip</button><span class="lx-n"></span><span class="lx-row"><button type="button" class="lx-btn" data-back>Back</button><button type="button" class="lx-btn go" data-next>Next</button></span></div></div>';
    document.body.append(tourEl);
    let i = 0;
    const steps = C.steps, hole = tourEl.querySelector('.lx-hole'), tip = tourEl.querySelector('.lx-tip');
    const show = () => {
      const s = steps[i], el = s.sel && document.querySelector(s.sel);
      tip.querySelector('h3').textContent = s.title;
      tip.querySelector('p').textContent = s.text;
      tip.querySelector('.lx-n').textContent = `${i + 1} of ${steps.length}`;
      tip.querySelector('[data-back]').hidden = i === 0;
      tip.querySelector('[data-next]').textContent = i === steps.length - 1 ? 'Got it' : 'Next';
      if (el && el.getClientRects().length) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        const r = el.getBoundingClientRect(), p = 6;
        Object.assign(hole.style, { left: r.left - p + 'px', top: Math.max(r.top - p, 0) + 'px', width: r.width + 2 * p + 'px', height: Math.min(r.height + 2 * p, innerHeight) + 'px' });
        const below = r.top + r.height / 2 < innerHeight / 2;
        tip.style.top = below ? Math.min(r.bottom + 16, innerHeight - 230) + 'px' : '';
        tip.style.bottom = below ? '' : Math.min(innerHeight - r.top + 16, innerHeight - 230) + 'px';
      } else {
        Object.assign(hole.style, { left: '50%', top: '50%', width: '0', height: '0' });
        tip.style.top = '30%'; tip.style.bottom = '';
      }
      tip.querySelector('[data-next]').focus();
    };
    tip.onclick = e => {
      if (e.target.closest('[data-skip]')) return endTour();
      if (e.target.closest('[data-back]')) { i--; return show() }
      if (e.target.closest('[data-next]')) { if (++i >= steps.length) { endTour(); scrollTo(0, 0); return } show() }
    };
    tourEl.addEventListener('keydown', e => { if (e.key === 'Escape') endTour() });
    addEventListener('resize', show);
    tourEl._off = () => removeEventListener('resize', show);
    show();
  }
  function endTour() { set(TOURED, '1'); if (tourEl) { tourEl._off(); tourEl.remove(); tourEl = null } }

  /* ---------- grown-up check (outside links in a kids' app) ---------- */
  const dlg = document.createElement('dialog');
  dlg.className = 'lx-dlg';
  document.body.append(dlg);
  function grownUp(url) {
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
    dlg.innerHTML = `<form method="dialog"><h3>For grown-ups</h3><p>This opens a page outside the app. Please solve:</p><p style="font-size:1.5rem;font-weight:800;color:#26344a">${a} × ${b} = ?</p>
      <input inputmode="numeric" autocomplete="off" aria-label="Answer"><p class="lx-err" role="alert" style="min-height:1.3em;margin:6px 0 0;color:#c4532f;font-weight:700"></p>
      <div class="lx-row"><button class="lx-btn" value="cancel" formnovalidate>Cancel</button><button class="lx-btn go" value="go">Continue</button></div></form>`;
    dlg.querySelector('.go').onclick = e => {
      e.preventDefault();
      if (+dlg.querySelector('input').value.trim() === a * b) { dlg.close(); window.open(url, '_blank', 'noopener') }
      else dlg.querySelector('.lx-err').textContent = 'That’s not quite right.';
    };
    dlg.showModal();
  }

  /* ---------- "For grown-ups" card ---------- */
  const card = document.createElement('section');
  card.className = 'lx-card';
  card.id = 'lx-card';
  card.innerHTML = `
    <h2>For grown-ups</h2>
    <div class="lx-row"><button type="button" class="lx-btn go" data-tour>Take the tour</button>
      ${inPlayApp ? '<button type="button" class="lx-btn" data-rate>⭐ Rate on Google Play</button>' : ''}
      <button type="button" class="lx-btn" data-feedback>💬 Send feedback</button></div>
    <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Tips &amp; tricks</summary><ul>${C.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>
    ${inPlayApp ? '<label style="margin-top:10px"><input type="checkbox" data-exit> Ask before closing the app with the Back button</label>' : ''}
    <h3>Move progress to another device</h3>
    <p>Progress stays on this device. Save a backup file, then load it in the app on the other device.</p>
    <div class="lx-row"><button type="button" class="lx-btn" data-save>Save a backup</button><button type="button" class="lx-btn" data-load>Load a backup</button><input type="file" accept=".json,application/json" hidden><span role="status" data-msg></span></div>`;
  C.mount(card);
  const q = s => card.querySelector(s);
  q('[data-tour]').onclick = tour;
  q('[data-feedback]').onclick = () => grownUp(C.feedback);
  if (q('[data-rate]')) q('[data-rate]').onclick = () => grownUp(STORE);
  if (q('[data-exit]')) { q('[data-exit]').checked = get('liy-exit-confirm') !== '0'; q('[data-exit]').onchange = e => set('liy-exit-confirm', e.target.checked ? '1' : '0') }
  const mine = k => C.prefixes.some(p => k.startsWith(p));
  q('[data-save]').onclick = () => {
    const data = {};
    for (let k = 0; k < localStorage.length; k++) { const key = localStorage.key(k); if (mine(key)) data[key] = localStorage.getItem(key) }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: C.pkg, saved: new Date().toISOString(), data }, null, 1)], { type: 'application/json' }));
    a.download = C.pkg.split('.').pop() + '-progress-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    q('[data-msg]').textContent = 'Backup saved to your downloads.';
  };
  q('[data-load]').onclick = () => q('input[type=file]').click();
  q('input[type=file]').onchange = async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.app !== C.pkg || typeof j.data !== 'object') throw 0;
      if (!confirm('Replace the progress on this device with the backup from ' + String(j.saved || '').slice(0, 10) + '?')) return;
      Object.entries(j.data).forEach(([k, v]) => { if (mine(k) && typeof v === 'string') set(k, v) });
      location.reload();
    } catch (_) { q('[data-msg]').textContent = 'That file is not a backup from this app.' }
  };

  /* ---------- Back on the home screen asks before exiting (Android app only) ---------- */
  if (inPlayApp) {
    const ex = document.createElement('dialog');
    ex.className = 'lx-dlg';
    ex.innerHTML = '<form method="dialog"><h3>Exit the app?</h3><p>Your progress is saved on this device.</p><div class="lx-row"><button class="lx-btn" value="exit">Exit</button><button class="lx-btn go" value="stay" autofocus>Stay</button></div></form>';
    document.body.append(ex);
    let leaving = false;
    const guard = () => { if (!leaving && C.isHome() && !(history.state && history.state.lxGuard)) history.pushState({ lxGuard: 1 }, '') };
    addEventListener('popstate', e => {
      if (leaving || (e.state && e.state.lxGuard)) return;
      if (!C.isHome()) { if (C.back && C.back()) history.pushState({ lxGuard: 1 }, ''); return }
      if (get('liy-exit-confirm') === '0') return;
      if (tourEl) endTour();
      ex.returnValue = '';
      ex.showModal();
    });
    ex.addEventListener('close', () => {
      if (ex.returnValue === 'exit') { leaving = true; history.back() } // leaves the first page: Android closes the app
      else guard();
    });
    addEventListener('hashchange', () => { leaving = false; setTimeout(guard, 0) });
    C.onHome && C.onHome(guard);
    guard();
  }

  window.LIY_TOUR = tour;
  if (get(TOURED) !== '1' && C.isHome()) setTimeout(tour, 500);
})();
