import {randomUUID} from 'node:crypto';
import {route,need,limit,text,norm,hash,redis,photo} from './_lib.js';
import {CARS} from '../public/cars.js';
export default route('POST',async(b,req)=>{
  const n=text(b.car,50),d=text(b.detail,60),by=text(b.name,30),img=photo(b.photo);
  need(norm(n).length>1,'Which car would you like to suggest?');
  const old=await hash('sugs');
  need(!CARS.some(c=>norm(c.n)===norm(n))&&!old.some(s=>s.ok&&norm(s.n)===norm(n)),'That one’s already in the list.');
  need(!old.some(s=>norm(s.n)===norm(n)),'Someone has already suggested that one.');
  await limit(req,'suggest',10,3600);
  need(old.length<300,'The suggestion box is full.');
  const id='s-'+randomUUID();
  if(img)await redis('SET','img:'+id,img);
  await redis('HSET','sugs',id,JSON.stringify({n,d,by,ok:0,img:img?1:0,v:0,t:Date.now()}));
  return {ok:1};
});
