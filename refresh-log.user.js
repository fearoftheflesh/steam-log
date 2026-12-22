// ==UserScript==
// @name         SpaceHey media log refresh
// @version      1.0
// @match        https://spacehey.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(() => {
  const base = 'https://steam-log-fearoftheflesh.knightofgaming234598.workers.dev/log.png';
  function locate(value) {
    const matches = [...value.matchAll(/<img\b[^>]*?\ssrc\s*=\s*(["'])([^"']+)\1/gi)]
      .filter(m => m[2].split('?')[0] === base);
    if (matches.length !== 1) return null;
    const m = matches[0];
    return [m.index + m[0].length - 1 - m[2].length, m.index + m[0].length - 1];
  }
  for (const field of document.querySelectorAll('form textarea')) {
    if (!locate(field.value)) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Refresh media log URL';
    button.style.cssText = 'background:#6726a6;color:white;padding:6px 10px;margin:5px;border:0;cursor:pointer';
    field.after(button);
    button.onclick = () => {
      const range = locate(field.value);
      if (!range) {button.textContent='Check the media log image URL'; return;}
      field.setRangeText(base+'?v='+Date.now(), ...range, 'preserve');
      field.dispatchEvent(new Event('input',{bubbles:true}));
      button.textContent='URL changed — save your profile';
    };
  }
})();