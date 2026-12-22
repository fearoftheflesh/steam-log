// ==UserScript==
// @name         SpaceHey media log refresh
// @version      2.0.0
// @match        https://spacehey.com/*
// @match        https://www.spacehey.com/*
// @noframes
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(() => {
  'use strict';
  if (document.getElementById('nick-log-tools')) return;
  const base = 'https://steam-log-fearoftheflesh.knightofgaming234598.workers.dev/log.png';
  const panel=document.createElement('div');
  panel.id='nick-log-tools';
  panel.style.cssText='position:fixed!important;bottom:12px!important;right:12px!important;z-index:2147483647!important;display:block!important';
  const root=panel.attachShadow({mode:'open'});
  root.innerHTML='<style>div{background:black;color:#ebd8ff;font:14px/1.4 sans-serif;padding:8px;border:1px solid #a568ee;max-width:260px}button{background:#6726a6;color:white;padding:7px;border:0;cursor:pointer}input{width:95%}p:empty{display:none}p{margin:6px 0}</style><div><button>Refresh media log</button> <button aria-label="Dismiss">×</button><p role="status"></p><input hidden readonly aria-label="Fresh image URL"></div>';
  const [go,close]=root.querySelectorAll('button'), message=root.querySelector('p'), box=root.querySelector('input');
  close.onclick=()=>panel.remove();
  document.body.append(panel);
  function matches(){
    const found=[];
    for(const field of document.querySelectorAll('textarea')){
      if(field.disabled||field.readOnly)continue;
      for(const m of field.value.matchAll(/<img\b[^>]*?\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)){
        const url=m[1]??m[2]??m[3];
        const raw=url.replace(/^https:\/\/external-media\.spacehey\.net\/media\/[^/]+\//i,'');
        if(raw.split(/[?#]/)[0]!==base)continue;
        const start=m.index+m[0].lastIndexOf(url);
        found.push({field,start,end:start+url.length});
      }
    }
    return found;
  }
  go.onclick=()=>{
    const hits=matches(), fresh=base+'?v='+Date.now();
    box.hidden=true;
    if(hits.length!==1){
      message.textContent=hits.length?'Multiple log images found. Replace only the intended image URL manually.':'Open Edit Profile and click Refresh media log there. If no matching image is found, copy this URL into your log image’s src and save.';
      box.value=fresh;box.hidden=false;box.select();return;
    }
    const {field,start,end}=hits[0];
    field.setRangeText(fresh,start,end,'select');
    for(const type of ['input','change'])field.dispatchEvent(new Event(type,{bubbles:true}));
    message.textContent=field.value.includes(fresh)?'Image URL changed. Save your profile to publish it.':'The editor reverted the change. Check the About Me field.';
  };
})();