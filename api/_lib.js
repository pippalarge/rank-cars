import {createHash,timingSafeEqual} from 'node:crypto';
import {createClient} from 'redis';
import {CARS} from '../public/cars.js';

const P='cars25:';
// Finds the database. Vercel adds its address when the database is connected, sometimes with a prefix in front of the name.
const E=process.env,find=re=>Object.keys(E).filter(k=>re.test(k)&&E[k]).map(k=>E[k])[0];
let client;
async function direct(url,cmd){
  if(!client?.isOpen){
    client=createClient({url,socket:{connectTimeout:5000,reconnectStrategy:n=>n<3&&200}});
    client.on('error',e=>console.error('redis:',e.message));
    await client.connect();
  }
  return client.sendCommand(cmd.map(String));
}
// Works with Upstash (a web address and a token) and with a standard redis:// address.
export async function redis(...cmd){
  cmd[1]=P+cmd[1];
  const url=find(/(KV_REST_API|REDIS_REST)_URL$/),token=find(/(KV_REST_API|REDIS_REST)_TOKEN$/),tcp=find(/(REDIS|KV)_URL$/);
  if(!(url&&token)){
    if(tcp&&/^rediss?:/.test(tcp))return direct(tcp,cmd);
    console.error('No database settings found. Related names present:',Object.keys(E).filter(k=>/REDIS|KV_|UPSTASH/.test(k)).join(', ')||'none');
    throw new Oops(503,'The database isn’t connected yet. In Vercel, connect it to this project, then redeploy.');
  }
  const r=await fetch(url,{method:'POST',headers:{Authorization:`Bearer ${token}`},body:JSON.stringify(cmd)});
  const j=await r.json();
  if(!r.ok||j.error)throw new Error('redis: '+(j.error||r.status));
  return j.result;
}
export class Oops extends Error{constructor(status,msg){super(msg);this.status=status}}
export const need=(ok,msg,status=400)=>{if(!ok)throw new Oops(status,msg)};

// Wraps each endpoint: checks the method, turns errors into plain messages.
export const route=(method,fn)=>async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  try{
    need(req.method===method,'Wrong method',405);
    const b=method==='POST'?req.body:req.query;
    need(b&&typeof b==='object','Bad request');
    res.status(200).json(await fn(b,req));
  }catch(e){
    if(!(e instanceof Oops))console.error(e);
    res.status(e.status||500).json({error:e instanceof Oops?e.message:'Something went wrong. Please try again.'});
  }
};
const ip=req=>createHash('sha256').update(String(req.headers['x-real-ip']||req.headers['x-forwarded-for']||'')).digest('hex').slice(0,16);
export async function limit(req,what,max,secs){
  const k=`rate:${what}:${ip(req)}`,n=await redis('INCR',k);
  if(n===1)await redis('EXPIRE',k,secs);
  need(n<=max,'Too many tries. Please wait a while.',429);
}
export async function checkKey(key,req){
  const want=process.env.ADMIN_KEY;
  need(want&&want.length>=8,'Set ADMIN_KEY (8 characters or more) in Vercel, then redeploy.',503);
  const h=s=>createHash('sha256').update(String(s)).digest();
  if(timingSafeEqual(h(key),h(want)))return;
  await limit(req,'key',10,900);
  throw new Oops(401,'That passcode isn’t right.');
}
export const text=(v,max)=>String(v??'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g,' ').replace(/\s+/g,' ').trim().slice(0,max);
export const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');

export async function hash(key){
  let a=await redis('HGETALL',key)||[];const o=[];
  if(!Array.isArray(a))a=Object.entries(a).flat();
  for(let i=0;i<a.length;i+=2)o.push({id:a[i],...JSON.parse(a[i+1])});
  return o;
}
export const cars=sugs=>[...CARS.map(({id,n,d})=>({id,n,d})),...sugs.filter(s=>s.ok).sort((a,b)=>a.t-b.t).map(s=>({id:s.id,n:s.n,d:s.d,img:s.img?1:0,v:s.v||0}))];

// Average position per car. Cars a voter flagged as not for them share that voter's bottom places.
// Cars they simply left out share the places in between.
// A car added after someone voted isn't counted against it in that vote.
export function results(list,votes){
  const live=new Set(list.map(c=>c.id)),sum={};
  for(const v of votes){
    const offered=v.c.filter(i=>live.has(i)),order=v.o.filter(i=>live.has(i)),no=(v.x||[]).filter(i=>live.has(i)),N=offered.length,rest=(order.length+1+N-no.length)/2,last=N-(no.length-1)/2;
    if(!order.length&&!no.length)continue;
    for(const id of offered){const p=order.indexOf(id),s=sum[id]??={t:0,n:0,x:0},bad=no.includes(id);s.t+=p>=0?p+1:bad?last:rest;s.n++;if(bad)s.x++}
  }
  return list.map(c=>({id:c.id,avg:sum[c.id]?sum[c.id].t/sum[c.id].n:null,votes:sum[c.id]?.n||0,no:sum[c.id]?.x||0})).sort((a,b)=>(a.avg??1e9)-(b.avg??1e9));
}
// Photos arrive already shrunk to a square JPEG by the browser.
export function photo(p){
  if(!p)return null;
  const m=/^data:image\/jpeg;base64,([A-Za-z0-9+/]+=*)$/.exec(p);
  need(m&&m[1].length<500000&&m[1].startsWith('/9j/'),'That photo couldn’t be used. Try another.');
  return m[1];
}
