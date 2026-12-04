/* Shared chapter helpers for I AM: readable text, a controls legend (H, ? or the "? Controls" button),
   and audio that follows the main Music ON/OFF switch. Loaded in the <head> of each chapter. */
(() => {
  'use strict';
  const me = document.currentScript, chapter = (me && me.dataset.chapter) || '';
  const MUTE_KEY = 'iam.music.muted';
  const isMuted = () => { try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; } };

  /* ---- audio follows the main mute switch (every AudioContext a chapter makes is tracked) ---- */
  const contexts = [];
  ['AudioContext', 'webkitAudioContext'].forEach(name => {
    const Native = window[name]; if (!Native) return;
    const Tracked = function (...args) { const c = new Native(...args); contexts.push(c); if (isMuted()) c.suspend().catch(() => {}); return c; };
    Tracked.prototype = Native.prototype; window[name] = Tracked;
  });
  const applyMute = () => contexts.forEach(c => { if (c.state === 'closed') return; (isMuted() ? c.suspend() : c.resume()).catch(() => {}); });
  addEventListener('storage', e => { if (e.key === MUTE_KEY) applyMute(); });
  addEventListener('message', e => { if (e.data && e.data.game === 'i-am' && e.data.type === 'mute') applyMute(); });
  ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => setTimeout(applyMute, 0), true));

  /* ---- controls per chapter (taken from each chapter's own key handlers) ---- */
  const inGame = window.parent !== window;
  const shell = inGame ? [['Chapters (top left)', 'Switch chapter: The Mason, The Jordan River, The Baker, The Fig Tree. Passage journal and Music are in the same bar']] : [];
  const legends = {
    jordan: { keys: [['↑ ↓', 'Walk forward / back'], ['← →', 'Turn'], ['Space', 'Act: examine, place a stone, approach the water'], ['SFX button', 'Sound effects on / off'], ['H or ?', 'Show or hide these controls'], ['Esc', 'Close these controls']],
      touch: [['← ↑ ↓ → buttons', 'Walk and turn'], ['Act', 'Examine, place, approach'], ['? Controls', 'Show these controls']] },
    baker: { keys: [['↑ ↓ or W S', 'Walk forward / back'], ['← → or A D', 'Turn'], ['Drag with mouse', 'Look around'], ['Space', 'Read or interact'], ['E', 'Use'], ['R', 'Replay the last text'], ['H or ?', 'Show or hide these controls'], ['Esc', 'Close these controls']],
      touch: [['Arrow pad', 'Walk and turn'], ['Drag the scene', 'Look around'], ['USE', 'Read or interact'], ['? Controls', 'Show these controls']] },
    stoning: { keys: [['↑ ↓ (or W S)', 'Walk forward / back'], ['← → (or J L)', 'Turn'], ['A D', 'Step sideways'], ['Space (tap)', 'Use what is in reach: pick up a stone, place it, read, continue the text'], ['Space (hold)', 'Tools menu: Pick up / Put down, Walk, Look around, Kaleidoscope, Telescope, Read the scroll'], ['In the tools menu', '↑ ↓ choose · Space confirms'], ['Kaleidoscope', 'K, or hold Space → Kaleidoscope · ← → turn the glass · Space lowers it'], ['Telescope', 'T, or hold Space → Telescope · arrows aim · Space zooms'], ['E', 'Use'], ['Q', 'Set a carried stone down (Jordan, altar)'], ['R', 'Scroll of the Law'], ['Shift', 'Hurry'], ['Esc', 'Back to walking / close this panel'], ['H or ?', 'Show or hide these controls']],
      touch: [['Left stick', 'Walk (push further to go faster)'], ['Drag right side', 'Look and turn'], ['PICK UP / USE', 'Pick up the stone or use what is in reach'], ['PUT DOWN', 'Appears where a stone can be set down'], ['KALEID / SCOPE', 'Kaleidoscope / telescope · TURN ◂ ▸ turns or zooms'], ['SCROLL', 'Scroll of the Law'], ['NEXT', 'Continue the text'], ['1 / 2', 'Choose an answer'], ['? Controls', 'Show these controls']] },
  };
  const legend = legends[chapter];

  /* ---- readable text sizes (phone ≥16px, desktop ≥18px) ---- */
  const css = `
  .iam-help-btn{position:fixed;z-index:10001;left:12px;top:50px;font:600 16px/1 Georgia,serif;padding:10px 14px;min-height:44px;background:rgba(20,16,12,.88);color:#f1e3c2;border:1px solid #b08d57;border-radius:6px;cursor:pointer}
  .iam-help{position:fixed;z-index:10002;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,92vw);max-height:84vh;overflow:auto;background:rgba(14,11,8,.96);color:#f1e3c2;border:1px solid #b08d57;border-radius:8px;padding:18px 22px;font:18px/1.45 Georgia,serif;box-shadow:0 10px 60px #000}
  .iam-help[hidden]{display:none}.iam-help h2{margin:0 0 10px;font-size:22px;letter-spacing:.08em}.iam-help h3{margin:14px 0 6px;font-size:16px;letter-spacing:.14em;color:#d9b97c}
  .iam-help table{border-collapse:collapse;width:100%}.iam-help td{padding:5px 8px;border-top:1px solid rgba(176,141,87,.25);vertical-align:top}.iam-help td:first-child{white-space:nowrap;color:#f4d793;font-weight:600}
  .iam-help .x{float:right;font:16px Georgia,serif;min-height:40px;padding:6px 14px;background:transparent;color:#f1e3c2;border:1px solid #b08d57;border-radius:6px;cursor:pointer}
  .iam-help.docked{left:auto;right:12px;top:12px;transform:none;width:min(440px,92vw);max-height:70vh}
  @media (max-width:620px){.iam-help.docked{left:4vw;right:4vw;width:auto;max-height:46vh}.iam-help{font-size:16px;padding:14px 16px}.iam-help-btn{top:auto;bottom:calc(150px + env(safe-area-inset-bottom))}}
  ` + ({
    jordan: `#chapter{font-size:16px!important}#goal,#hint{font-size:20px!important}#verse{font-size:clamp(18px,2.6vw,24px)!important}#controls{font-size:16px!important}#touch button,#end{font-size:18px!important;min-width:54px;min-height:54px}@media (max-width:620px){#goal,#hint{font-size:17px!important}#controls{display:none}}`,
    baker: `#overlay{width:min(720px,94vw)!important;box-sizing:border-box!important;padding-left:clamp(22px,5vw,48px)!important;padding-right:clamp(22px,5vw,48px)!important;background:linear-gradient(90deg,transparent,#0f0e0cee 7%,#0f0e0cee 93%,transparent)!important}#overlay #line,#overlay #reference,#overlay #tag{overflow-wrap:anywhere;white-space:normal}#chapter{font-size:16px!important}#overlay #tag{font-size:15px!important}#overlay #line{font-size:20px!important}#overlay #reference{font-size:16px!important}#prompt,#objective{font-size:19px!important}.organlabel,#meters .value{font-size:14px!important}button{font-size:16px!important;min-height:44px}#touch button{min-width:54px;min-height:54px}@media (max-width:620px){#overlay #line{font-size:17px!important}#prompt,#objective{font-size:16px!important}}`,
    stoning: `.iam-help-btn{left:auto;right:14px;top:auto;bottom:14px}body.touch .iam-help-btn{right:auto;left:12px;top:calc(8px + env(safe-area-inset-top));bottom:auto}`
  }[chapter] || '');

  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    if (!legend) return;
    const touch = matchMedia('(pointer:coarse)').matches;
    const box = document.createElement('section'); box.className = 'iam-help'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Controls');
    const row = ([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`;
    box.innerHTML = `<button type="button" class="x">Close</button><h2>Controls</h2>` +
      (touch ? `<h3>TOUCH</h3><table>${legend.touch.map(row).join('')}</table><h3>KEYBOARD</h3>` : `<h3>KEYBOARD</h3>`) +
      `<table>${legend.keys.concat(shell).map(row).join('')}</table>` + (touch ? '' : `<h3>TOUCH</h3><table>${legend.touch.map(row).join('')}</table>`);
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'iam-help-btn'; btn.textContent = '? Controls';
    document.body.append(box, btn);
    const focusGame = () => { try { document.activeElement && document.activeElement.blur(); window.focus(); } catch {} };
    const show = on => { box.hidden = !on; if (!on) focusGame(); };
    btn.addEventListener('click', e => { e.stopPropagation(); box.classList.remove('docked'); show(box.hidden); });
    box.querySelector('.x').addEventListener('click', e => { e.stopPropagation(); show(false); });
    addEventListener('keydown', e => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.code === 'KeyH' || e.key === '?' || e.key === 'h') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { box.classList.remove('docked'); show(box.hidden); } return; }
      if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); show(false); return; }
      if (!box.hidden && (e.code === 'Space' || e.key.startsWith('Arrow'))) show(false); // starting to play closes it
    }, true);
    // Clicking or tapping outside the panel closes it and the click still goes through.
    addEventListener('pointerdown', e => { if (!box.hidden && !box.contains(e.target) && e.target !== btn) show(false); }, true);
    // On entry it docks to a corner so it never covers the chapter's own Enter button.
    if (chapter !== 'stoning') { box.classList.add('docked'); show(true); }
    else show(false); // the stoning title screen already lists the controls

    /* ---- always-available next step: Hint button, goal in the panel, idle nudges (gentle, then explicit) ---- */
    const goalEl = ['goal','objective','hint','prompt'].map(id => document.getElementById(id)).find(Boolean);
    const goalText = () => { const g = ['goal','objective','hint','prompt'].map(id => document.getElementById(id)).filter(Boolean).map(n => n.textContent.trim()).find(Boolean); return g || 'Look for the glowing mark or the highlighted button.'; };
    const step = document.createElement('p'); step.style.cssText = 'margin:0 0 6px;color:#f4d793'; box.insertBefore(step, box.querySelector('h2').nextSibling);
    const refreshStep = () => { step.textContent = 'Next step: ' + goalText(); };
    const nudge = document.createElement('div'); nudge.setAttribute('role','status');
    nudge.style.cssText = 'position:fixed;z-index:10000;left:50%;top:18%;transform:translateX(-50%);width:min(560px,90vw);padding:12px 16px;background:rgba(14,11,8,.92);border:1px solid #b08d57;border-radius:8px;color:#f8ecd0;font:19px/1.4 Georgia,serif;text-align:center;display:none';
    document.body.append(nudge);
    const hintBtn = document.createElement('button'); hintBtn.type = 'button'; hintBtn.className = 'iam-help-btn'; hintBtn.textContent = 'Hint'; hintBtn.style.top = '102px'; if (chapter === 'stoning') { hintBtn.style.cssText += matchMedia('(pointer:coarse)').matches ? ';left:12px;right:auto;top:calc(62px + env(safe-area-inset-top));bottom:auto' : ';left:auto;right:14px;top:auto;bottom:66px'; }
    if (matchMedia('(max-width:620px)').matches) { hintBtn.style.top = 'auto'; hintBtn.style.bottom = 'calc(202px + env(safe-area-inset-bottom))'; }
    document.body.append(hintBtn);
    if (chapter === 'baker') { const S=(el,k,v)=>el.style.setProperty(k,v,'important'); S(btn,'top','auto'); S(btn,'bottom','54px'); S(hintBtn,'top','auto'); S(hintBtn,'bottom','54px'); S(hintBtn,'left','112px'); }
    let idleSince = performance.now(), level = 0;
    const say = (lvl) => { level = lvl; nudge.textContent = (lvl > 1 ? 'Here is exactly what to do: ' : 'Next step: ') + goalText() + (lvl > 1 ? '  (Press H or tap "? Controls" for every key.)' : ''); nudge.style.display = 'block'; }; setInterval(() => { if (nudge.style.display === 'block') say(level); }, 700);
    hintBtn.addEventListener('click', e => { e.stopPropagation(); say(Math.max(1, level + 1)); });
    const active = () => { idleSince = performance.now(); if (level) { level = 0; setTimeout(() => { if (!level) nudge.style.display = 'none'; }, 400); } };
    ['keydown','pointerdown','touchstart'].forEach(t => addEventListener(t, e => { if (e.target === hintBtn) return; active(); }, {capture:true, passive:true}));
    setInterval(() => { refreshStep(); if (!box.hidden || document.hidden) return; const idle = performance.now() - idleSince; if (idle > 50000 && level < 2) say(2); else if (idle > 25000 && level < 1) say(1); }, 1000);
    refreshStep();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
