// Runs before everything else, in plain old JavaScript so that it works even where the main page can't.
// Always: shows a notice if the page fails to start. With ?debug=1 in the address: shows a live log to copy and send.
(function(){
  var on=/[?&]debug(=1|&|$)/.test(location.search),lines=[],box,pre,t0=Date.now();
  function show(){if(pre){pre.textContent=lines.join('\n');pre.scrollTop=pre.scrollHeight}}
  function log(m){lines.push('+'+((Date.now()-t0)/1000).toFixed(1)+'s '+m);if(lines.length>200)lines.shift();show()}
  function str(e){return e&&e.message?e.name+': '+e.message:String(e)}
  window.dbg=on?log:function(){};
  window.addEventListener('error',function(e){
    if(e.target&&e.target!==window&&(e.target.src||e.target.href))log('FILE FAILED '+(e.target.src||e.target.href));
    else log('ERROR '+(e.message||'unknown')+' ('+String(e.filename||'').split('/').pop()+':'+e.lineno+')');
  },true);
  window.addEventListener('unhandledrejection',function(e){log('ERROR '+str(e.reason))});
  setTimeout(function(){
    if(window.pageReady)return;
    log('Page did not start');
    var p=document.createElement('p');p.setAttribute('role','alert');
    p.style.cssText='margin:0;padding:14px 16px;background:#b80f2a;color:#fff;max-width:none;font-weight:600';
    p.textContent='This page didn’t start properly. Reload it, or open the link in Safari or Chrome with the latest update.';
    document.body.insertBefore(p,document.body.firstChild);
  },8000);
  if(!on)return;
  var store='works';try{localStorage.setItem('dbg','1');localStorage.removeItem('dbg')}catch(e){store='BLOCKED '+str(e)}
  log('Browser '+navigator.userAgent);
  log('Screen '+innerWidth+'x'+innerHeight+', online '+navigator.onLine+', storage '+store+', cookies '+navigator.cookieEnabled);
  log('Local time '+new Date().toString());
  document.addEventListener('DOMContentLoaded',function(){
    box=document.createElement('div');
    box.style.cssText='position:sticky;top:0;z-index:99;background:#111214;color:#fff;font:13px/1.4 monospace;padding:8px 10px;border-bottom:3px solid #ffd21a';
    var bar=document.createElement('div');bar.style.cssText='display:flex;gap:8px;align-items:center;margin-bottom:6px';
    var h=document.createElement('strong');h.textContent='Debug mode';h.style.cssText='flex:1;font-size:15px';
    function btn(t,f){var b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='background:#ffd21a;color:#111;border:0;border-radius:6px;padding:0 12px;font:600 14px sans-serif;min-height:40px';b.onclick=f;bar.appendChild(b);return b}
    bar.appendChild(h);
    pre=document.createElement('pre');pre.style.cssText='margin:0;max-height:26vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text';
    btn('Hide',function(){var s=pre.style.display==='none';pre.style.display=s?'':'none';this.textContent=s?'Hide':'Show'});
    var c=btn('Copy log',function(){
      function sel(){var r=document.createRange();r.selectNodeContents(pre);var s=getSelection();s.removeAllRanges();s.addRange(r);var ok=false;try{ok=document.execCommand('copy')}catch(e){}c.textContent=ok?'Copied':'Press and hold to copy'}
      if(navigator.clipboard)navigator.clipboard.writeText(lines.join('\n')).then(function(){c.textContent='Copied'},sel);else sel();
      setTimeout(function(){c.textContent='Copy log'},2500);
    });
    box.appendChild(bar);box.appendChild(pre);document.body.insertBefore(box,document.body.firstChild);show();
  });
})();
