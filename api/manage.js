import {route,need,checkKey,text,norm,hash,cars,results,redis,photo} from './_lib.js';
export default route('POST',async(b,req)=>{
  await checkKey(b.key,req);
  const sug=async()=>{const r=typeof b.id==='string'&&await redis('HGET','sugs',b.id);need(r,'That suggestion has gone.',404);return JSON.parse(r)};
  if(b.action==='save'){
    const s=await sug(),n=text(b.n,50),img=photo(b.photo);
    need(norm(n),'The car needs a name.');
    const others=cars((await hash('sugs')).filter(x=>x.id!==b.id));
    need(!b.ok||!others.some(c=>norm(c.n)===norm(n)),'A car with that name is already in the list.');
    if(img){await redis('SET','img:'+b.id,img);s.img=1;s.v++}
    await redis('HSET','sugs',b.id,JSON.stringify({...s,n,d:text(b.d,60),ok:b.ok?1:0}));
  }else if(b.action==='drop'){await sug();await redis('HDEL','sugs',b.id);await redis('DEL','img:'+b.id)}
  else if(b.action==='unvote'){need(typeof b.id==='string','Bad request');await redis('HDEL','votes',b.id)}
  else need(b.action==='list','Bad request');
  const sugs=await hash('sugs'),votes=await hash('votes'),list=cars(sugs);
  return {cars:list,sugs:sugs.sort((x,y)=>x.ok-y.ok||y.t-x.t),votes:votes.sort((x,y)=>y.t-x.t).map(({id,n,o,x,t})=>({id,n,o,x:x||[],t})),results:results(list,votes)};
});
