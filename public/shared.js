export const $=i=>document.getElementById(i);
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const src=c=>c.id.startsWith('s-')?(c.img?`/api/photo?id=${encodeURIComponent(c.id)}&v=${Number(c.v)||0}`:''):`/sq/${encodeURIComponent(c.id)}.jpg`;
export const pic=c=>src(c)?`<img src="${src(c)}" alt="" width="800" height="800" loading="lazy">`:`<span class="none">${esc(c.n)}</span>`;
const dbg=window.dbg||(()=>{});
// Stand-ins for features that slightly older phones don't have.
export const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
export const uuid=()=>crypto.randomUUID?crypto.randomUUID():([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
export async function api(path,body){
  const t=Date.now(),stop=new AbortController(),timer=setTimeout(()=>stop.abort(),20000);
  const fail=(msg,status)=>Object.assign(new Error(msg),{status});
  let r,raw;
  dbg(`Sending ${body?'POST':'GET'} /api/${path}`);
  try{
    r=await fetch('/api/'+path,{signal:stop.signal,...(body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
    raw=await r.text();
  }catch(e){
    dbg(`FAILED /api/${path} after ${Date.now()-t}ms: ${e.name}: ${e.message}`);
    throw fail(stop.signal.aborted?'That took too long. Check your signal and try again.':'Couldn’t connect. Check your signal and try again.');
  }finally{clearTimeout(timer)}
  let j=null;try{j=JSON.parse(raw)}catch{}
  dbg(`Reply ${r.status} from /api/${path} in ${Date.now()-t}ms${r.ok&&j?'':': '+raw.slice(0,300)}`);
  if(!r.ok||!j)throw fail(j?.error||`Something went wrong (error ${r.status}). Please try again.`,r.status);
  return j;
}
export function board(el,d){
  const by=Object.fromEntries(d.cars.map(c=>[c.id,c])),t=d.results.filter(x=>x.avg!==null),N=d.cars.length,same=(a,b)=>a&&b&&Math.abs(a.avg-b.avg)<1e-9;
  // The manage page also has each person's vote, so it can show who put each car where.
  const who={},nth=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
  for(const v of d.votes||[])v.o.filter(i=>has(by,i)).forEach((id,i)=>(who[id]??=[]).push([i+1,v.n]));
  const voted=id=>who[id]?`<p class="who">${who[id].sort((a,b)=>a[0]-b[0]).map(([p,n])=>`<span><strong>${nth(p)}</strong> ${esc(n)}</span>`).join('')}</p>`:'';
  const rows=[];let pos=0;
  t.forEach((x,i)=>{
    if(!same(x,t[i-1]))pos=i+1;
    const p=(same(x,t[i-1])||same(x,t[i+1])?'=':'')+pos,last=rows[rows.length-1],n=esc(by[x.id].n);
    // Cars nobody has picked are always tied, so they share one row.
    if(!x.picks&&last?.none&&last.p===p)last.names.push(n);else rows.push({p,none:!x.picks,names:[n],who:voted(x.id),w:Math.max(2,(N+1-x.avg)/N*100)});
  });
  el.innerHTML=rows.map(r=>r.none?`<li class="rest"><span class="plate">${r.p}</span><div><b>Not picked by anyone yet</b><p>${r.names.join(', ')}</p></div></li>`:`<li><span class="plate">${r.p}</span><div><b>${r.names[0]}</b><span class="t"><i style="width:${r.w}%"></i></span>${r.who}</div></li>`).join('');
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
