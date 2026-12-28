import {route,need,limit,text,hash,cars,results,redis} from './_lib.js';
export default route('POST',async(b,req)=>{
  const n=text(b.name,30);
  need(n,'Please add your name.');
  need(/^[a-f0-9-]{36}$/.test(b.voter),'Bad request');
  const list=cars(await hash('sugs')),ids=list.map(c=>c.id);
  const o=Array.isArray(b.order)?[...new Set(b.order)].filter(i=>ids.includes(i)):[];
  const x=Array.isArray(b.no)?[...new Set(b.no)].filter(i=>ids.includes(i)&&!o.includes(i)):[];
  need(o.length>=5,'Pick your top 5 first.');
  await limit(req,'vote',40,3600);
  need(await redis('HEXISTS','votes',b.voter)||await redis('HLEN','votes')<2000,'Voting is full.');
  await redis('HSET','votes',b.voter,JSON.stringify({n,o,x,c:ids,t:Date.now()}));
  const votes=await hash('votes');
  return {cars:list,voters:votes.length,results:results(list,votes)};
});
