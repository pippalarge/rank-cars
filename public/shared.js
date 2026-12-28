export const $=i=>document.getElementById(i);
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const src=c=>c.id.startsWith('s-')?(c.img?`/api/photo?id=${encodeURIComponent(c.id)}&v=${Number(c.v)||0}`:''):`/sq/${encodeURIComponent(c.id)}.jpg`;
export const pic=c=>src(c)?`<img src="${src(c)}" alt="" width="800" height="800" loading="lazy">`:`<span class="none">${esc(c.n)}</span>`;
export async function api(path,body){
  let r;try{r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}catch{throw new Error('Couldn’t connect. Check your signal and try again.')}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'Something went wrong. Please try again.'),{status:r.status});return j;
}
export function board(el,d){
  const by=Object.fromEntries(d.cars.map(c=>[c.id,c])),t=d.results.filter(x=>x.avg!==null),N=d.cars.length;let pos=0;
  el.innerHTML=t.map((x,i)=>{if(!i||x.avg-t[i-1].avg>1e-9)pos=i+1;return `<li><span class="plate">${pos}</span><b>${esc(by[x.id].n)}${x.no?`<small>${Number(x.no)} not keen</small>`:''}</b><em>${x.avg.toFixed(1)}</em><span class="t"><i style="width:${Math.max(2,(N+1-x.avg)/N*100)}%"></i></span></li>`}).join('');
}
// Fits the whole photo into a square, with a blurred copy filling any gap.
export async function square(file){
  const im=new Image(),u=URL.createObjectURL(file);
  try{im.src=u;await im.decode()}catch{throw new Error('That file isn’t a photo this browser can open. Try a JPEG.')}finally{URL.revokeObjectURL(u)}
  const S=800,w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas'),x=c.getContext('2d'),q=Math.min(w,h);
  const s=document.createElement('canvas');s.width=s.height=12;s.getContext('2d').drawImage(im,(w-q)/2,(h-q)/2,q,q,0,0,12,12);
  c.width=c.height=S;x.imageSmoothingQuality='high';x.drawImage(s,0,0,S,S);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,0,S,S);
  const k=S/Math.max(w,h);x.drawImage(im,(S-w*k)/2,(S-h*k)/2,w*k,h*k);
  return c.toDataURL('image/jpeg',.82);
}
